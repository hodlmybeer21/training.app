import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Machine-readable status and changelog feed.
 *
 * The status page links to this so an agent can check service state without
 * parsing HTML.
 */
export async function GET() {
  const services = [
    { id: 'practice', name: 'Practice sessions (AI buyer)', status: 'operational' },
    { id: 'scoring', name: 'Scoring and debrief', status: 'operational' },
    { id: 'billing', name: 'Checkout and billing', status: 'operational' },
    { id: 'accounts', name: 'Account provisioning', status: 'operational' },
    { id: 'dashboards', name: 'Team dashboards', status: 'operational' },
  ];

  const changes = [
    {
      date: '2026-12-11',
      title: 'Industry landing pages and comparison page live',
      body: 'Added /beer-distribution, /real-estate, /insurance, /retail, /managers and /compare.',
    },
    {
      date: '2026-12-11',
      title: 'Demo debriefs can be emailed',
      body: 'A visitor who finishes the free demo can send their scored debrief to themselves.',
    },
    {
      date: '2026-12-11',
      title: 'AI agent discovery enabled',
      body: 'Added /llms.txt, /.well-known/ard.json and an MCP server card.',
    },
    {
      date: '2026-10-24',
      title: 'Team plans and manager dashboards',
      body: 'Small Team and Team plans, manager team view, custom buyer personas, seat limits.',
    },
  ];

  return NextResponse.json({
    status: 'operational',
    updated: new Date().toISOString(),
    services,
    changes,
    links: {
      statusPage: 'https://training.goodbotai.tech/status',
      documentation: 'https://training.goodbotai.tech/llms-full.txt',
      apiCatalog: 'https://training.goodbotai.tech/.well-known/api-catalog',
    },
  });
}
