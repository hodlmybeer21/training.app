/**
 * Site-level structured data.
 *
 * The industry landing pages carry their own SoftwareApplication + FAQPage
 * blocks. The home page needs the same treatment so a search engine or an AI
 * assistant can read what this service actually is, what it costs, and which
 * things it does — without scraping the whole page.
 */

const SITE = 'https://training.goodbotai.tech';

export default function HomeStructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'TrainField AI',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: SITE,
        description:
          'AI roleplay practice for sales reps. Talk to a realistic AI buyer, client or employee who pushes back on price, trade terms and timing, then get a scored debrief on what to fix before the real call. Built for beer distribution reps first, also real estate, insurance, retail and managers.',
        featureList: [
          'Voice roleplay with AI buyers who push back on price and trade terms',
          '0-100 scored debrief across five skills',
          '39 scenarios across five industries',
          'Deal stage and difficulty levels',
          'Compliance guardrails for tied-house, fair housing, insurance and HR',
          'Manager dashboards, team progress tracking and custom buyer personas',
        ],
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
        publisher: {
          '@type': 'Organization',
          name: 'GoodBot AI',
          url: 'https://goodbotai.tech',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: SITE,
        name: 'TrainField AI',
        description:
          'AI roleplay practice for sales reps and managers, built for beer distribution first.',
        publisher: { '@id': 'https://goodbotai.tech/#organization' },
        inLanguage: 'en-US',
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is TrainField AI?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'An AI roleplay practice room for sales reps and managers. You talk to a realistic AI buyer, client or employee who pushes back, then get a 0-100 scored debrief on discovery, objection handling, value articulation, pacing and closing. Built for beer distribution reps first, also covering real estate, insurance, retail and manager conversations.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is there a free trial?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. The free demo needs no account and no card. You get a full roleplay and a scored debrief. Demo calls are scored but not saved. Paid plans start at $19 a month and are billed through Stripe.',
            },
          },
          {
            '@type': 'Question',
            name: 'Who is it for?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Beer and beverage distribution field reps and their managers, and also real estate agents, insurance agents, retail store teams, and managers and people leaders. Each industry gets its own scenarios, scoring criteria and compliance guardrails.',
            },
          },
          {
            '@type': 'Question',
            name: 'Do I need to talk out loud?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Voice works best because a real sales call happens out loud. You can type your replies in any browser instead. Voice input works best in Chrome or Edge on a laptop or phone with a microphone.',
            },
          },
        ],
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
