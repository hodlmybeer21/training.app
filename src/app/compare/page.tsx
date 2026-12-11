import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';

const SITE = 'https://training.goodbotai.tech';

export const metadata: Metadata = {
  title: { absolute: 'AI Sales Roleplay Software: 2026 Comparison | TrainField AI' },
  description:
    'An honest comparison of AI sales roleplay software in 2026. Where horizontal tools fit, where they break on field and distribution teams, and what a vertical tool built for beer distribution actually looks like.',
  alternates: { canonical: '/compare' },
  keywords: [
    'ai sales roleplay software',
    'ai sales role-play tools',
    'best ai roleplay for sales teams',
    'ai sales training comparison',
    'sales roleplay tools for distributors',
    'ai roleplay for field sales',
  ],
  openGraph: {
    title: { absolute: 'AI Sales Roleplay Software: 2026 Comparison | TrainField AI' },
    description:
      'Where horizontal roleplay tools fit, where they break on field and distribution teams, and what a vertical tool built for beer distribution looks like.',
    url: `${SITE}/compare`,
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Sales Roleplay Software: 2026 Comparison',
    description:
      'An honest comparison of AI sales roleplay software — including what it costs and who it actually fits.',
  },
};

type Row = {
  name: string;
  kind: 'Horizontal' | 'Vertical' | 'Ours';
  best: string;
  price: string;
  note: string;
};

const TOOLS: Row[] = [
  {
    name: 'PitchMonster',
    kind: 'Horizontal',
    best: 'Building scenarios from your own sales data',
    price: 'From ~$100/mo team plans',
    note: 'Builds scenarios from a call recording, docs or a URL. Strong coaching against your own playbook. Built for mid-market and enterprise revenue teams.',
  },
  {
    name: 'Hyperbound',
    kind: 'Horizontal',
    best: 'Cold-call practice',
    price: 'Free tier, then paid',
    note: 'Large catalogue of prebuilt roleplays, 25+ languages, real-call scoring in its Perform product. Strong on outbound.',
  },
  {
    name: 'Second Nature',
    kind: 'Horizontal',
    best: 'Roleplay inside an existing LMS',
    price: 'Enterprise',
    note: 'Embeds via SCORM or LTI, 30+ languages, adds a live-deal coaching module. Built to slot into a learning platform you already own.',
  },
  {
    name: 'Zenarate',
    kind: 'Horizontal',
    best: 'Contact centres',
    price: 'Enterprise',
    note: 'Simulations that mirror the agent screen. Excellent for call-centre volume, aimed at a very different job.',
  },
  {
    name: 'SalePlay',
    kind: 'Horizontal',
    best: 'Realistic buyer pushback',
    price: 'Paid',
    note: 'AI buyers that interrupt and challenge assumptions. Close in spirit to what TrainField does, but generic personas rather than yours.',
  },
  {
    name: 'TrainField AI',
    kind: 'Ours',
    best: 'Distribution and field sales teams',
    price: '$19 / $79 / $199 per month',
    note: 'Built around one vertical first. 39 hand-written buyer personas that know what a cold-space negotiation is, plus compliance guardrails for tied-house rules and fair housing. A manager can build their own.',
  },
];

const HORIZONTAL_TRAITS = [
  {
    label: 'Generic personas',
    detail:
      'A generic buyer does not know what a c-store cooler door is. It cannot tell you that your delivery window is too narrow, because it has never heard of one. That is fine for a SaaS pitch. It is not fine for a beer route.',
  },
  {
    label: 'Sales methodology, not your trade',
    detail:
      'Horizontal tools score against a methodology — SPIN, Challenger, BANT. You get good coaching on structure and weak coaching on substance, because they do not know what a good beer pitch sounds like.',
  },
  {
    label: 'Priced for enterprise',
    detail:
      'The realistic options run from around $100 a month for a team to several hundred for a full rollout. A distributor with eight reps and no training budget is priced out of the category entirely.',
  },
  {
    label: 'Setup weight',
    detail:
      'Scenarios built from your own calls and playbook are the strongest option and also the heaviest. Rolling that out across a route takes a project, not a rollout.',
  },
];

const VERTICAL_TRAITS = [
  {
    label: 'Buyers who know your trade',
    detail:
      'The grocery buyer wants velocity data. The c-store manager has four cooler doors. The bar owner has three taps open and a competitor knocking. Those objections come from the model of the job, not from a generic prompt.',
  },
  {
    label: 'Compliance guardrails built in',
    detail:
      'The beer coach is set up to steer clear of tied-house trouble — no coaching toward free goods for placement, no advice about paying for an account\'s advertising. The real estate coach stays fair-housing safe. The insurance coach never suggests promising coverage or a claim outcome.',
  },
  {
    label: 'Priced for the buyer who actually exists',
    detail:
      '$19 a month for a rep. $79 for a manager with up to 5 seats. $199 for up to 15. No sales call, no pilot, no procurement process.',
  },
  {
    label: 'Custom personas built by your manager',
    detail:
      'On team plans, a manager can build a buyer around their own accounts — a specific chain, a specific bar. That is the thing horizontal tools charge five figures to help you do.',
  },
];

const FAQ = [
  {
    q: 'Is TrainField AI a general sales roleplay tool?',
    a: 'No. It started as a beer distribution tool and it is still built that way first. We now also carry real estate, insurance, retail and manager scenarios, but the deepest scenario library is beer distribution, and that is deliberate. A horizontal tool covers everything shallowly; we cover one vertical properly and then add the next.',
  },
  {
    q: 'Why is it so much cheaper than the enterprise tools?',
    a: 'Those tools carry implementation, support and analytics infrastructure for large enterprises. We sell a self-serve product to a specific kind of team. There is no sales call and no procurement process in the way, which is exactly the point.',
  },
  {
    q: 'Can I still use it if I am not in distribution?',
    a: 'Yes. There are scenario libraries for real estate agents, insurance agents, retail store teams, and managers and people leaders. Each has its own coaching rules and its own scoring criteria.',
  },
  {
    q: 'Which one should I pick?',
    a: 'If you need scenarios built from your own call recordings, scored against your own sales methodology, or embedded in an existing LMS, buy the horizontal tool — they do that well. If you want your reps to practise a trade they actually work in, without a procurement project, TrainField is the better fit and it costs less.',
  },
  {
    q: 'Do you have a free trial?',
    a: 'The free demo needs no account and no card. You get a full roleplay and a scored debrief. Paid plans start at $19 a month and are billed through Stripe, cancel any time.',
  },
];

function StructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function ComparePage() {
  return (
    <div className="page-wrap">
      <StructuredData />
      <SiteHeader />
      <main className="page-main">
        <section className="page-hero">
          <div className="section-label">Comparison</div>
          <h1>
            AI sales roleplay <em>software</em>
          </h1>
          <p>
            There are now a dozen credible AI roleplay tools. Most of them are horizontal:
            they work for any team and know nothing about yours. This page compares them
            honestly — including where we fit and where we do not.
          </p>
          <div className="hero-cta-row">
            <a className="btn-primary" href="/#demo">
              Try the free demo
            </a>
            <a className="btn-ghost" href="/pricing">
              See pricing
            </a>
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">The shortlist</div>
            <h2>What each one is actually good at</h2>
          </div>
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Best for</th>
                  <th>Price</th>
                  <th>The honest note</th>
                </tr>
              </thead>
              <tbody>
                {TOOLS.map((t) => (
                  <tr key={t.name} className={t.kind === 'Ours' ? 'ours' : ''}>
                    <td>
                      <span className="ct-name">{t.name}</span>
                      {t.kind === 'Ours' ? <span className="ct-badge">This one</span> : null}
                    </td>
                    <td>{t.best}</td>
                    <td className="ct-price">{t.price}</td>
                    <td className="ct-note">{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">The honest part</div>
            <h2>What horizontal tools do well</h2>
          </div>
          <div className="lp-cards">
            {HORIZONTAL_TRAITS.map((t) => (
              <div className="lp-card" key={t.label}>
                <h3>{t.label}</h3>
                <p>{t.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">The other side</div>
            <h2>What a vertical tool does well</h2>
          </div>
          <div className="lp-cards">
            {VERTICAL_TRAITS.map((t) => (
              <div className="lp-card accent" key={t.label}>
                <h3>{t.label}</h3>
                <p>{t.detail}</p>
              </div>
            ))}
          </div>
          <p className="lp-sub">
            We are not pretending horizontal tools are bad. They are excellent at what they
            do. We are saying that if your team sells a specific trade, the trade matters
            more than the methodology.
          </p>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Which one</div>
            <h2>If you are not sure</h2>
          </div>
          <div className="lp-block">
            <p>
              <strong>Buy the horizontal tool</strong> if you need scenarios built from
              your own call recordings, scoring against a formal sales methodology your
              company has already written, or roleplay embedded in an LMS you already own.
              They do those things well and we do not try to.
            </p>
            <p style={{ marginTop: 14 }}>
              <strong>Use TrainField</strong> if you want your reps to practise the
              conversations of their actual trade, with guardrails for the compliance rules
              of that trade, without a procurement project, at a price a distribution
              manager can approve on a credit card.
            </p>
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Common questions</div>
            <h2>Questions we get asked</h2>
          </div>
          <div className="faq">
            {FAQ.map((f) => (
              <div className="faq-item" key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-cta">
          <h2>See the difference in one call</h2>
          <p>
            Run a real roleplay against a buyer who knows your trade. No account, no card,
            and you get the full scored debrief at the end.
          </p>
          <div className="hero-cta-row center">
            <a className="btn-primary" href="/#demo">
              Start the free demo
            </a>
            <a className="btn-ghost" href="/beer-distribution">
              See beer scenarios
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
