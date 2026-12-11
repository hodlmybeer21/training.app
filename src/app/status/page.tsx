import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';

const SITE = 'https://training.goodbotai.tech';

export const metadata: Metadata = {
  title: 'Service Status',
  description:
    'Current operational status and recent changes for TrainField AI — practice sessions, scoring, checkout and account provisioning.',
  alternates: { canonical: '/status' },
};

const SERVICES = [
  { name: 'Practice sessions (AI buyer)', detail: 'Replies and voice input' },
  { name: 'Scoring and debrief', detail: '0-100 breakdown and coaching tips' },
  { name: 'Checkout and billing', detail: 'Stripe subscriptions' },
  { name: 'Account provisioning', detail: 'Signup, set-password and sign-in' },
  { name: 'Team dashboards', detail: 'Manager views and progress tracking' },
];

const CHANGES = [
  {
    date: '2026-12-11',
    title: 'Industry landing pages and comparison page live',
    body: 'Added /beer-distribution, /real-estate, /insurance, /retail and /managers, plus /compare. The site now has pages for the searches that actually reach this product.',
  },
  {
    date: '2026-12-11',
    title: 'Demo debriefs can be emailed',
    body: 'A visitor who finishes the free demo can send their scored debrief to themselves. No account needed.',
  },
  {
    date: '2026-12-11',
    title: 'AI agent discovery enabled',
    body: 'Added /llms.txt, an ARD manifest and an MCP server card so AI agents and registries can find and call the practice API.',
  },
  {
    date: '2026-10-24',
    title: 'Team plans and manager dashboards',
    body: 'Small Team and Team plans, manager view of team sessions, custom buyer personas per account, and the seat limits.',
  },
  {
    date: '2026-10-24',
    title: 'Sample incentive programs',
    body: 'Beer-only sample programs (POD, volume, case stack, draft, seasonal) appear in practice and on the dashboard.',
  },
];

export default function StatusPage() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Service Status',
    url: `${SITE}/status`,
    description: 'Current operational status and recent changes for TrainField AI.',
  };

  return (
    <div className="page-wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      />
      <SiteHeader />
      <main className="page-main">
        <section className="page-hero">
          <div className="section-label">Status</div>
          <h1>
            Everything is <em>operational</em>
          </h1>
          <p>
            All parts of the service are running. If something breaks, this page says
            so here first.
          </p>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Current status</div>
            <h2>Services</h2>
          </div>
          <ul className="status-list">
            {SERVICES.map((s) => (
              <li key={s.name}>
                <span className="status-dot" aria-hidden="true" />
                <span className="status-name">{s.name}</span>
                <span className="status-detail">{s.detail}</span>
                <span className="status-state">Operational</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Changelog</div>
            <h2>Recent changes</h2>
          </div>
          <div className="changelog">
            {CHANGES.map((c) => (
              <div className="changelog-item" key={`${c.date}-${c.title}`}>
                <div className="changelog-date">{c.date}</div>
                <div className="changelog-title">{c.title}</div>
                <p className="changelog-body">{c.body}</p>
              </div>
            ))}
          </div>
          <p className="lp-sub">
            A machine-readable version of this feed is at{' '}
            <a href="/status.json" style={{ color: 'var(--amber)' }}>
              /status.json
            </a>
            .
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
