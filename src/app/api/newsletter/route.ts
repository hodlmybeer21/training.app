import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { clientIp, rateLimitAll } from '@/lib/server/rate-limit';

const MINUTE = 60_000;

/**
 * Sends the weekly practice tip to everyone who captured their demo debrief.
 *
 * Run by a cron, not by a visitor. It is guarded by a shared secret so it
 * cannot be triggered by anyone who finds the URL.
 *
 * Two jobs in one endpoint:
 *   POST /api/newsletter  { }              -> send the tip to every lead
 *   POST /api/newsletter  { "dryRun": true } -> list who would get it, send nothing
 *
 * Deliberately plain text. The debrief and the tip are about a specific
 * conversation the reader had, and plain text reads like advice from a
 * colleague rather than a marketing campaign.
 */

function cleanText(raw: unknown, max: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, max);
}

function tipFor(lead: { scenario_id?: string | null; overall_score?: number | null }): string {
  const score = typeof lead.overall_score === 'number' ? lead.overall_score : null;
  if (score !== null && score < 50) {
    return `Your last practice call scored ${score}/100. The thing that most often moves that number is not the product knowledge - it is the first question. A buyer with twelve feet of cold space and a hundred distributors pitching them does not want the pitch yet. They want to know what is not working on their shelf right now. Ask that, then ask what their current pour speed is, and only then talk about your beer. That order alone will beat your score next time.\n\nThis week's drill: pick the "Grocery Chain Buyer" and make your first sentence a question about their current IPA velocity. Score it. See what changes.`;
  }
  if (score !== null && score >= 80) {
    return `Your last practice call scored ${score}/100 - that is genuinely good. At this level the remaining points are not in the pitch, they are in the close. You are earning the next step but not defining it. The highest-value close is a specific date with a specific outcome: "If I get you the velocity data by Thursday, what would you want to look at Friday?" A buyer who says yes to a date has given you a placement conversation, not a brush-off.\n\nThis week's drill: run "Grocery Chain Buyer" and make sure your close contains a date and an outcome before you say goodbye.`;
  }
  return `Your last practice call scored ${score ?? '-'}/100. Here is the thing most reps get wrong on a cold call: they treat the buyer's first objection as a wall. It is a question. "Three dollars a case is thin" is not a rejection, it is a buyer telling you the margin does not work for their volume. The move is not to defend the margin - it is to find out what margin does work for their volume, and then build the pour around it.\n\nThis week's drill: run one call and, the first time the buyer pushes on price, respond with a question instead of a fact. Score it. That one habit is worth more than any product detail you can memorise.`;
}

export async function POST(req: NextRequest) {
  try {
    // The cron authenticates with a shared secret. Without it, nobody.
    const expected = process.env.NEWSLETTER_SECRET;
    const provided = req.headers.get('x-newsletter-secret') || '';
    if (!expected || provided !== expected) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const dryRun = Boolean((body as Record<string, unknown>)?.dryRun);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const agentMailKey = process.env.AGENTMAIL_API_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // Everyone captured, most recent first.
    const { data: leads, error } = await supabase
      .from('demo_leads')
      .select('id, email, scenario_id, overall_score, source_path, created_at')
      .order('created_at', { ascending: false })
      .limit(500);

    if (error) {
      return NextResponse.json({ error: `Could not read leads: ${error.message}` }, { status: 500 });
    }

    const list = leads || [];
    if (dryRun) {
      return NextResponse.json({
        count: list.length,
        leads: list.map((l) => ({
          email: l.email,
          scenario: l.scenario_id,
          score: l.overall_score,
          source: l.source_path,
          created: l.created_at,
        })),
      });
    }

    if (!agentMailKey) {
      return NextResponse.json({ error: 'AgentMail is not configured' }, { status: 500 });
    }

    let sent = 0;
    const failed: { email: string; reason: string }[] = [];

    for (const lead of list) {
      const email = cleanText(lead.email, 254);
      if (!email) continue;

      const tip = tipFor(lead);
      const subject = 'One thing to try on your next call';

      try {
        const res = await fetch('https://api.agentmail.to/v0/inboxes/goodbot@agentmail.to/messages/send', {
          method: 'POST',
          headers: { Authorization: `Bearer ${agentMailKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: [email],
            subject,
            text: `${tip}\n\n— TrainField AI\nhttps://training.goodbotai.tech`,
            from: 'goodbot@agentmail.to',
          }),
        });
        if (res.ok) {
          sent += 1;
        } else {
          failed.push({ email, reason: `agentmail status ${res.status}` });
        }
      } catch (e: unknown) {
        failed.push({ email, reason: e instanceof Error ? e.message : 'unknown error' });
      }

      // Small delay so a big list does not look like an attack.
      await new Promise((r) => setTimeout(r, 120));
    }

    return NextResponse.json({ sent, failed, total: list.length });
  } catch (e: unknown) {
    console.error('newsletter route error', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
