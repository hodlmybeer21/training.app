import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';

const SITE = 'https://training.goodbotai.tech';

type Card = {
  id: string;
  scenario_name: string;
  overall_score: number;
  discovery: number | null;
  objection_handling: number | null;
  value_articulation: number | null;
  confidence_pacing: number | null;
  closing_technique: number | null;
  industry: string | null;
  created_at: string;
};

async function loadCard(id: string): Promise<Card | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return null;
  const supabase = createClient(supabaseUrl, serviceKey);
  const { data } = await supabase
    .from('share_cards')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  return (data as Card) ?? null;
}

function band(score: number): { label: string; color: string; note: string } {
  if (score >= 85) {
    return {
      label: 'Ready for the real call',
      color: '#9DC44B',
      note: 'That is a strong score. Most reps land in the 50s and 60s on their first attempt.',
    };
  }
  if (score >= 70) {
    return {
      label: 'Solid, with one thing to sharpen',
      color: '#FAC765',
      note: 'Above the average first attempt. One habit away from a placement you can bank on.',
    };
  }
  if (score >= 50) {
    return {
      label: 'Getting there',
      color: '#D4860A',
      note: 'A normal first score. The fix is usually one change to how the call opens.',
    };
  }
  return {
    label: 'Good place to start',
    color: '#ef4444',
    note: 'Everyone starts here. The drill below is the fastest way to move this number.',
  };
}

const SKILLS: { key: keyof Card; label: string }[] = [
  { key: 'discovery', label: 'Discovery' },
  { key: 'objection_handling', label: 'Objection handling' },
  { key: 'value_articulation', label: 'Value articulation' },
  { key: 'confidence_pacing', label: 'Confidence & pacing' },
  { key: 'closing_technique', label: 'Closing technique' },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const card = await loadCard(id);
  if (!card) {
    return { title: 'Score card not found', robots: { index: false, follow: false } };
  }
  const title = `${card.overall_score}/100 — ${card.scenario_name} | TrainField AI`;
  const description = `Scored ${card.overall_score}/100 practising ${card.scenario_name} with TrainField AI. Practise a hard sales conversation with an AI buyer that pushes back, and get a scored debrief.`;
  return {
    // The layout applies a "%s · TrainField AI" template. Using an absolute
    // title here keeps it from being appended twice.
    title: { absolute: title },
    description,
    alternates: { canonical: `/score/${id}` },
    openGraph: {
      title,
      description,
      url: `${SITE}/score/${id}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function ScoreCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const card = await loadCard(id);
  if (!card) notFound();

  const b = band(card.overall_score);
  const shareText = `I scored ${card.overall_score}/100 practising ${card.scenario_name} with TrainField AI.`;

  return (
    <div className="page-wrap">
      <SiteHeader />
      <main className="page-main">
        <section className="score-wrap">
          <div className="score-eyebrow">TrainField AI practice result</div>
          <div className="score-scenario">{card.scenario_name}</div>

          <div className="score-ring" style={{ borderColor: b.color }}>
            <div className="score-num" style={{ color: b.color }}>
              {card.overall_score}
            </div>
            <div className="score-den">out of 100</div>
          </div>

          <div className="score-band" style={{ color: b.color }}>
            {b.label}
          </div>
          <p className="score-note">{b.note}</p>

          <div className="score-skills">
            {SKILLS.map(({ key, label }) => {
              const v = card[key];
              if (typeof v !== 'number') return null;
              return (
                <div className="score-skill" key={label}>
                  <div className="score-skill-top">
                    <span>{label}</span>
                    <span className="score-skill-val">{v}</span>
                  </div>
                  <div className="score-skill-track">
                    <div
                      className="score-skill-fill"
                      style={{ width: `${v}%`, background: b.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="score-cta">
            <a className="btn-primary" href="/#demo">
              Practise your own call — free
            </a>
            <a className="btn-ghost" href="/beer-distribution">
              See the scenarios
            </a>
          </div>

          <div className="score-share">
            <div className="score-share-label">Share this result</div>
            <div className="score-share-row">
              <a
                className="score-share-btn"
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(`${SITE}/score/${card.id}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Post it
              </a>
              <a
                className="score-share-btn"
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${SITE}/score/${card.id}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              <button
                className="score-share-btn"
                onClick={undefined}
                data-copy={shareText}
                type="button"
              >
                Copy text
              </button>
            </div>
            <p className="score-share-note">
              Only the score and the skill breakdown are shared. No transcript, no
              coaching text, no email.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
