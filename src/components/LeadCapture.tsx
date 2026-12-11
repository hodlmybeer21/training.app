'use client';

import { useState } from 'react';

type Props = {
  /** Which page the visitor was on. */
  sourcePath?: string;
  /** The scenario they just practised. */
  scenarioId?: string;
  /** Their overall score from the demo debrief. */
  overallScore?: number | null;
  /** The score headline, so the copy can name it. */
  scoreLabel?: string;
};

/**
 * Email capture at the end of the free demo.
 *
 * The visitor already has their score on screen. The ask is small and the
 * promise is specific: the debrief in writing, plus one practice tip a week.
 * No account, no password, no sales sequence.
 *
 * Failure is deliberately silent. If the request fails, the visitor keeps
 * their debrief and never sees an error — a broken lead form must not cost us
 * a good demo experience.
 */
export default function LeadCapture({ sourcePath, scenarioId, overallScore, scoreLabel }: Props) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'failed'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || state === 'sending') return;
    setState('sending');
    try {
      const res = await fetch('/api/demo-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          sourcePath: sourcePath ?? (typeof window !== 'undefined' ? window.location.pathname : undefined),
          scenarioId,
          overallScore: typeof overallScore === 'number' ? overallScore : null,
        }),
      });
      if (!res.ok) throw new Error('lead capture failed');
      setState('done');
    } catch {
      // Silent failure: the demo result is the value, not the signup.
      setState('failed');
    }
  }

  if (state === 'done') {
    return (
      <div className="lead-capture lead-done">
        <div className="lead-done-title">Your debrief is on its way.</div>
        <p>
          Check {email.trim()} for your scored breakdown. One practice tip lands every
          Tuesday — one conversation, one thing to try on your next call.
        </p>
      </div>
    );
  }

  return (
    <form className="lead-capture" onSubmit={submit}>
      <div className="lead-title">
        {scoreLabel ? <>Get the full {scoreLabel} breakdown by email</> : <>Get your debrief by email</>}
      </div>
      <p className="lead-sub">
        Written feedback, the next drill, and one practice tip a week. No account, no
        password. Unsubscribe in one click.
      </p>
      <div className="lead-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          aria-label="Email address"
          className="lead-input"
        />
        <button type="submit" className="btn-primary lead-btn" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : 'Send it'}
        </button>
      </div>
      {state === 'failed' ? (
        <p className="lead-note">We could not send that just now — your score is still yours.</p>
      ) : (
        <p className="lead-note">We will never sell your address. One email a week, unsubscribe anytime.</p>
      )}
    </form>
  );
}
