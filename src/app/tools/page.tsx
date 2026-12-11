import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import Calculator from '@/components/Calculator';

const SITE = 'https://training.goodbotai.tech';

export const metadata: Metadata = {
  title: { absolute: 'Free Beer Sales Tools: Placement Calculator & Objection Cheat Sheet | TrainField AI' },
  description:
    'Free tools for beer distribution reps: a tap placement profitability calculator, a price-per-pint calculator, and a cheat sheet for the objections you actually get. Practice the calls with an AI buyer afterwards.',
  alternates: { canonical: '/tools' },
  keywords: [
    'beer sales tools',
    'tap placement calculator',
    'price per pint calculator',
    'beer distributor calculator',
    'cold space placement',
    'beer sales objection handling',
    'tap line economics',
    'free sales tools for beer reps',
  ],
  openGraph: {
    title: 'Free Beer Sales Tools for Distributor Reps | TrainField AI',
    description:
      'A tap placement calculator, a price-per-pint calculator, and an objection cheat sheet. Free, no account.',
    url: `${SITE}/tools`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Beer Sales Tools for Distributor Reps',
    description:
      'A tap placement calculator, a price-per-pint calculator, and an objection cheat sheet. Free, no account.',
  },
};

const OBJECTIONS = [
  {
    objection: '“Three dollars a case is too thin.”',
    what_it_means: 'Not a rejection. The buyer is telling you the math does not work for their volume. They have not done it yet.',
    what_to_do:
      'Do not defend the margin. Ask what margin does work for their volume at their current pour, then build the pour around that number. “What margin does work for you on that pour?” — then stay quiet.',
    drill: 'Grocery Chain Buyer — the cold-space conversation',
  },
  {
    objection: '“I already have three taps.”',
    what_it_means: 'A statement, not a no. They have taps; they have not said a fourth one is impossible.',
    what_to_do:
      'Ask which one is underperforming and for how long. A buyer with three taps and no velocity data is a buyer with an opening they have not spotted. “Which of the three is slowest right now?”',
    drill: 'NH Bar/Restaurant Owner — the exclusivity question',
  },
  {
    objection: '“Your competitor is already in here.”',
    what_it_means: 'Usually a negotiation opener. Competitors are rarely in every account, and rarely for long.',
    what_to_do:
      'Do not attack the competitor. Find out what is not working about the current setup: velocity, freshness, a supplier who does not restock reliably. “What do you wish they handled better?”',
    drill: 'Win-Back: Lost Account — the recovery call',
  },
  {
    objection: '“Your delivery window does not work for us.”',
    what_it_means: 'Almost always negotiable, and a real operational constraint if it is true.',
    what_to_do:
      'Get the constraint before the objection. “What would work?” Then offer one alternative window, not three — a rep who offers options sounds unsure. “I can hit Thursday instead. Does that work?”',
    drill: 'C-Store Account Manager — the delivery window',
  },
  {
    objection: '“Send me an email with the details.”',
    what_it_means: 'Often a soft no, or a deferral to a buyer who will never see it.',
    what_to_do:
      'Send it, but earn the next step before you leave. “I will send it today. Who else should I send it to?” Or make it concrete: “I will email it this afternoon — can I call you Thursday at nine?”',
    drill: 'Route Sales Rep — the existing-book pitch',
  },
  {
    objection: '“I like your beer, but I have no room.”',
    what_it_means: 'No room is usually a velocity argument in disguise, not a space argument.',
    what_to_do:
      'Trade volume for space. Offer a pour-to-pint that fits their cooler, or a seasonal slot that rotates. “If it moved 12 cases a month, would it earn its own space or come out of something else?”',
    drill: 'Craft Brewery Taproom Owner — the self-distributor',
  },
];

export default function ToolsPage() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: 'Free Beer Sales Tools for Distributor Reps',
        url: `${SITE}/tools`,
        description:
          'Free calculators and an objection cheat sheet for beer distribution sales reps.',
      },
      {
        '@type': 'HowTo',
        name: 'How to work a beer buyer objection',
        description:
          'What a beer buyer objection actually means and what to say back, from a working distribution rep.',
        step: OBJECTIONS.map((o, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: o.objection,
          text: `${o.what_it_means} ${o.what_to_do}`,
          url: `${SITE}/tools#objection-${i + 1}`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Are these beer sales calculators really free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. The calculators and the cheat sheet run entirely in your browser. No account, no email, nothing sent anywhere.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the price per pint formula for a tap pour?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Cost per pint is the cost of the keg divided by the ounces in it, times 12 for a 12 ounce pint. A 50 dollar half barrel holds 15.5 gallons, which is 1,984 ounces, so it costs about 2.5 cents per ounce, or roughly 30 cents per 12 ounce pint.',
            },
          },
          {
            '@type': 'Question',
            name: 'How many cases should I expect from one tap?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'A single tap at a busy bar often moves 20 to 40 cases a month. At 30 cases a month, a 3 dollar margin is 90 dollars a month per tap, which is why the margin conversation is really a volume conversation. A half barrel is 15.5 gallons, which is 124 sixteen ounce pours.',
            },
          },
        ],
      },
    ],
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
          <div className="section-label">Free tools</div>
          <h1>
            Beer sales tools that <em>do the math for you</em>
          </h1>
          <p>
            Two calculators and the objection cheat sheet I wish every new rep had on
            their first day. Everything runs in your browser — no account, no email,
            nothing sent anywhere.
          </p>
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Calculator</div>
            <h2>What one tap is actually worth</h2>
          </div>
          <p className="lp-sub" style={{ marginBottom: 24 }}>
            The question a buyer asks is never "how much margin per case." It is
            "what does this tap bring me every month." This is the number they
            are really deciding on.
          </p>
          <Calculator kind="tap" />
        </section>

        <section className="lp-section">
          <div className="lp-heading">
            <div className="section-label">Calculator</div>
            <h2>Price per pint, per ounce, per glass</h2>
          </div>
          <p className="lp-sub" style={{ marginBottom: 24 }}>
            Buy the keg, pour the glass. This turns a keg price and a pour size into
            the number a bar owner is actually thinking about.
          </p>
          <Calculator kind="pint" />
        </section>

        <section className="lp-section" id="objections">
          <div className="lp-heading">
            <div className="section-label">Cheat sheet</div>
            <h2>The six objections you will actually get</h2>
          </div>
          <p className="lp-sub" style={{ marginBottom: 24 }}>
            What each objection really means, and the sentence that answers it.
            Written the way it gets said on a real call.
          </p>
          <div className="objection-list">
            {OBJECTIONS.map((o, i) => (
              <div className="objection" key={o.objection} id={`objection-${i + 1}`}>
                <div className="objection-head">{o.objection}</div>
                <div className="objection-row">
                  <span className="objection-label">What it means</span>
                  <p>{o.what_it_means}</p>
                </div>
                <div className="objection-row">
                  <span className="objection-label">What to say</span>
                  <p>{o.what_to_do}</p>
                </div>
                <a
                  className="objection-drill"
                  href="/#demo"
                  aria-label={`Practise the ${o.drill} scenario`}
                >
                  Practise it → {o.drill}
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-cta">
          <h2>Now practise the call</h2>
          <p>
            Reading about objection handling is not the same as hearing a buyer say
            no to you. Run the scenario with an AI buyer who pushes back, and get
            scored on what you said.
          </p>
          <div className="hero-cta-row center">
            <a className="btn-primary" href="/#demo">
              Start the free demo
            </a>
            <a className="btn-ghost" href="/beer-distribution">
              See all beer scenarios
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
