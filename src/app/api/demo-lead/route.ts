import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { clientIp, rateLimitAll } from '@/lib/server/rate-limit';

const MINUTE = 60_000;

/**
 * Demo lead capture.
 *
 * A visitor finishes the free demo, sees their score, and leaves an email so
 * we can send the debrief and the weekly practice tip. This is the only
 * contactable path out of the free demo, so it stays to one field and no
 * account.
 *
 * The lead is written with the service-role client into demo_leads. The table
 * has RLS on with no policies, so a client can never read the list.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254) return null;
  if (!EMAIL_RE.test(email)) return null;
  return email;
}

function cleanText(raw: unknown, max: number): string | null {
  if (typeof raw !== 'string') return null;
  const t = raw.trim().slice(0, max);
  return t.length ? t : null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const email = cleanEmail((body as Record<string, unknown>).email);
    if (!email) {
      // Do not say which emails are already on the list.
      return NextResponse.json({ ok: true });
    }

    // Rate limit per IP so one visitor cannot flood the list.
    const rl = rateLimitAll(`demo-lead:${clientIp(req.headers)}`, [
      { limit: 5, windowMs: 10 * MINUTE },
      { limit: 20, windowMs: 24 * 60 * MINUTE },
    ]);
    if (!rl.ok) {
      return NextResponse.json({ ok: true });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      console.error('demo-leads: Supabase env vars missing');
      return NextResponse.json({ ok: true });
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const sourcePath = cleanText((body as Record<string, unknown>).sourcePath, 200);
    const scenarioId = cleanText((body as Record<string, unknown>).scenarioId, 80);
    const rawScore = (body as Record<string, unknown>).overallScore;
    const overallScore =
      typeof rawScore === 'number' && Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore)))
        : null;

    const { error } = await supabase.from('demo_leads').upsert(
      {
        email,
        kind: 'demo',
        source_path: sourcePath,
        scenario_id: scenarioId,
        overall_score: overallScore,
      },
      { onConflict: 'email,kind' },
    );

    if (error) {
      // Log it, but do not fail the request for the visitor: they already
      // have their score on screen and should not see an error for it.
      console.error('demo-leads insert failed:', error.message);
    }

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    console.error('demo-leads route error', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: true });
  }
}
