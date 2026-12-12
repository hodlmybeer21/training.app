import { paths, demoUrl, pricingUrl } from '@/lib/practice-paths';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import { INDUSTRIES, type Industry } from '@/lib/industries';

const BASE = 'https://training.goodbotai.tech';

export function industryMetadata(slug: string): Metadata {
  const industry = INDUSTRIES.find((i) => i.slug === slug);
  if (!industry) return {};
  return {
    title: { absolute: `${industry.name} — AI Roleplay Practice | TrainField AI` },
    description: industry.subhead,
    alternates: { canonical: industry.path },
    keywords: industry.keywords,
    openGraph: {
      title: `${industry.name} — TrainField AI`,
      description: industry.subhead,
      url: `${BASE}${industry.path}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${industry.name} — TrainField AI`,
      description: industry.subhead,
    },
  };
}

/**
 * SoftwareApplication + FAQPage schema. The FAQ block renders on the page as
 * real visible text, so the structured data matches content a visitor can see.
 */
function StructuredData({ industry }: { industry: Industry }) {
  const faq = faqFor(industry);

  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `TrainField AI — ${industry.name}`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: `${BASE}${industry.path}`,
        description: industry.subhead,
        offers: {
          '@type': 'AggregateOffer',
          lowPrice: '0',
          highPrice: '199',
          priceCurrency: 'USD',
          offerCount: '4',
          offers: [
            { '@type': 'Offer', name: 'Free Demo', price: '0', priceCurrency: 'USD' },
            { '@type': 'Offer', name: 'Solo', price: '19', priceCurrency: 'USD' },
            { '@type': 'Offer', name: 'Small Team', price: '79', priceCurrency: 'USD' },
            { '@type': 'Offer', name: 'Team', price: '199', priceCurrency: 'USD' },
          ],
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

function faqFor(industry: Industry): { q: string; a: string }[] {
  return [
    {
      q: `What does ${industry.short} roleplay practice cover?`,
      a: `TrainField gives you an AI ${industry.audience} to talk to. You pick a scenario, speak or type your replies, and the character pushes back the way a real one does. At the end you get a 0-100 score on ${industry.skills.join(', ').toLowerCase()}, plus tips and a recommended next drill.`,
    },
    {
      q: 'Do I need an account to try it?',
      a: 'No. The free demo runs straight from the home page with no signup. Demo calls are scored but not saved. A plan is only needed if you want every call scored and saved, or if you want to coach a team.',
    },
    {
      q: 'How long does a practice session take?',
      a: 'Most calls run five to fifteen minutes. You can practise as many times as you want — the point is that repetition on a live account is something you only get one shot at.',
    },
    {
      q: 'Does it work on a phone?',
      a: 'Yes. Voice input works best in Chrome or Edge on a laptop or phone with a microphone. In other browsers you can type your replies instead.',
    },
  ];
}

export default function IndustryPageBody({ slug }: { slug: string }) {
  const industry = INDUSTRIES.find((i) => i.slug === slug);
  if (!industry) notFound();

  const faq = faqFor(industry);
  const headlineWords = industry.headline.split(' ');
  const lead = headlineWords.slice(0, -1).join(' ');
  const accent = headlineWords.slice(-1).join(' ');

  return (
    <div className="page-wrap">
      <StructuredData industry={industry} />
      <SiteHeader />
      <main className="page-main">
        <section className="page-hero">
          <div className="section-label">
            {industry.emoji} {industry.short}
          </div>
          <h1>
            {lead} <em>{accent}</em>
          </h1>
          <p>{industry.subhead}</p>
          <div className="hero-cta-row">
            <a className="btn-primary" href={demoUrl(industry.slug)}>
              {paths[industry.slug].title} · Free demo
            </a>
            <a className="btn-ghost" href={pricingUrl(industry.slug)}>
              See plans
            </a>
          </div>
          <p className="cta-note">Your goal: {paths[industry.slug].goal} No signup required.</p>
        </section>

        <section className="lp-section">
          <div className="lp-block">
            <h2>The problem</h2>
            <p>{industry.problem}</p>
          </div>
          <div className="lp-block">
            <h2>What TrainField does</h2>
            <p>{industry.solution}</p>
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Scenarios</div>
            <h2>Who you&rsquo;ll practise with</h2>
          </div>
          <div className="lp-cards">
            {industry.scenarios.map((s) => (
              <div className="lp-card" key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Scoring</div>
            <h2>What you get scored on</h2>
          </div>
          <ul className="lp-skills">
            {industry.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="lp-sub">
            Every session ends with a 0&ndash;100 overall score, the tips worth acting on,
            and the next drill to run.
          </p>
        </section>

        {industry.compliance ? (
          <section className="lp-section">
            <div className="lp-compliance">
              <div className="section-label">Guardrails</div>
              <p>{industry.compliance}</p>
            </div>
          </section>
        ) : null}

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Common questions</div>
            <h2>Questions we get asked</h2>
          </div>
          <div className="faq">
            {faq.map((f) => (
              <div className="faq-item" key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-cta">
          <h2>Try it before you decide</h2>
          <p>
            Run a real {industry.short} roleplay now. No account, no card, no email. You
            get the full scored debrief at the end.
          </p>
          <div className="hero-cta-row center">
            <a className="btn-primary" href={demoUrl(industry.slug)}>
              Start the free demo
            </a>
            <a className="btn-ghost" href={pricingUrl(industry.slug)}>
              See plans from $19/mo
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}