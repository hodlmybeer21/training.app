'use client';

import { useState } from 'react';

type Props = {
  scenarioName: string;
  overallScore: number;
  discovery?: number | null;
  objectionHandling?: number | null;
  valueArticulation?: number | null;
  confidencePacing?: number | null;
  closingTechnique?: number | null;
  industry?: string | null;
};

/**
 * Turns a finished demo call into something the visitor can show other people.
 *
 * The free demo used to end at a score and nowhere else. A rep who scores 72
 * on a cold-space negotiation tells their manager about it — but only if
 * there is anything to show. This makes the score into a public, branded card
 * with a link.
 *
 * Only aggregate scores are sent. The transcript and the coaching text stay
 * on the visitor's screen.
 */
export default function ShareScoreCard({
  scenarioName,
  overallScore,
  discovery,
  objectionHandling,
  valueArticulation,
  confidencePacing,
  closingTechnique,
  industry,
}: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'failed'>('idle');
  const [copied, setCopied] = useState(false);

  async function createCard() {
    if (state === 'saving') return;
    setState('saving');
    try {
      const res = await fetch('/api/share-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioName,
          overallScore,
          discovery,
          objectionHandling,
          valueArticulation,
          confidencePacing,
          closingTechnique,
          industry,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) throw new Error('share card failed');
      setUrl(`${window.location.origin}${data.url}`);
      setState('done');
    } catch {
      setState('failed');
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  const shareText = `I scored ${overallScore}/100 practising ${scenarioName} with TrainField AI.`;

  if (state === 'done' && url) {
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`;
    const liUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    return (
      <div className="share-card share-done">
        <div className="share-title">Your score card is ready</div>
        <p className="share-sub">
          A public link to this result. Only the score and the skill breakdown are
          shared — no transcript, no coaching text.
        </p>
        <div className="share-row">
          <a className="share-btn" href={xUrl} target="_blank" rel="noopener noreferrer">
            Post it
          </a>
          <a className="share-btn" href={liUrl} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <button className="share-btn" type="button" onClick={() => copy(`${shareText} ${url}`)}>
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
        <div className="share-url">{url}</div>
      </div>
    );
  }

  return (
    <div className="share-card">
      <div className="share-title">Share your score</div>
      <p className="share-sub">
        Get a public card for this result so you can show your manager or post it.
        Only the score is shared.
      </p>
      <div className="share-row">
        <button className="share-btn primary" type="button" onClick={createCard} disabled={state === 'saving'}>
          {state === 'saving' ? 'Making it…' : 'Make my score card'}
        </button>
      </div>
      {state === 'failed' ? (
        <p className="share-note">Could not make the card just now. Your score is still yours.</p>
      ) : null}
    </div>
  );
}
