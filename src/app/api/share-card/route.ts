import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { clientIp, rateLimitAll } from '@/lib/server/rate-limit';
import { createHash, randomBytes } from 'crypto';

const MINUTE = 60_000;

/**
 * Shareable demo score cards.
 *
 * The free demo ends at a score and then nothing. The visitor has no reason
 * to show anyone, so the practice never leaves the building. A score card
 * fixes that: the visitor gets a public URL with their score on it, branded
 * with the product, that they can post anywhere.
 *
 * Two rules keep this safe:
 *
 * 1. **No transcript, no free-text feedback.** Only the aggregate score and
 *    the skill breakdown are stored. The strengths and opportunities strings
 *    are coaching feedback written from the rep's own words, which can
 *    contain account details, and a public card is not the place for that.
 * 2. **A random unguessable id**, so cards cannot be enumerated, and the
 *    card can be deleted on request.
 *
 * The card is public and anonymous by design. That is the whole point: the
 * visitor can share it without an account.
 */

function cleanText(raw: unknown, max: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, max);
}

function clampScore(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return null;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    const b = body as Record<string, unknown>;

    const scenarioName = cleanText(b.scenarioName, 120);
    const overallScore = clampScore(b.overallScore);
    if (!scenarioName || overallScore === null) {
      return NextResponse.json({ error: 'Missing scenario or score' }, { status: 400 });
    }

    const rl = rateLimitAll(`share-card:${clientIp(req.headers)}`, [
      { limit: 5, windowMs: 10 * MINUTE },
      { limit: 25, windowMs: 24 * 60 * MINUTE },
    ]);
    if (!rl.ok) {
      return NextResponse.json({ error: 'Too many score cards. Try again later.' }, { status: 429 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Not available right now' }, { status: 500 });
    }

    // A random id, not a guessable one. 12 bytes of entropy.
    const id = randomBytes(12).toString('base64url');

    // Only the aggregate numbers are stored. No transcript, no coaching text.
    const row = {
      id,
      scenario_name: scenarioName,
      overall_score: overallScore,
      discovery: clampScore(b.discovery),
      objection_handling: clampScore(b.objectionHandling),
      value_articulation: clampScore(b.valueArticulation),
      confidence_pacing: clampScore(b.confidencePacing),
      closing_technique: clampScore(b.closingTechnique),
      industry: cleanText(b.industry, 40) || null,
      created_at: new Date().toISOString(),
    };

    const supabase = createClient(supabaseUrl, serviceKey);
    const { error } = await supabase.from('share_cards').upsert(row, { onConflict: 'id' });

    if (error) {
      console.error('share-card insert failed:', error.message);
      // Fail quietly: the visitor still has their score on screen, and a
      // missing share card must never turn a good demo into an error.
      return NextResponse.json({ ok: true, url: null });
    }

    return NextResponse.json({ ok: true, url: `/score/${id}` });
  } catch (e: unknown) {
    console.error('share-card route error', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: true, url: null });
  }
}

/**
 * Delete a card. Anyone holding the id can remove it, which is what makes
 * "no account needed to share" safe to offer.
 */
export async function DELETE(req: NextRequest) {
  try {
    const id = cleanText(new URL(req.url).searchParams.get('id'), 64);
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Not available right now' }, { status: 500 });
    }
    const supabase = createClient(supabaseUrl, serviceKey);
    const { error } = await supabase.from('share_cards').delete().eq('id', id);
    if (error) {
      console.error('share-card delete failed:', error.message);
      return NextResponse.json({ error: 'Could not delete' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    console.error('share-card delete error', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
