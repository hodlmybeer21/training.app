import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Agentic Resource Discovery, plus the plain-text service summary.
        //
        // The llms.txt link uses a root-relative path: crawlers that check
        // for a relative /llms.txt in the Link header were not matching the
        // absolute form. The ARD link stays absolute because it points at a
        // well-known path.
        source: '/:path*',
        headers: [
          {
            key: 'Link',
            value:
              '</llms.txt>; rel="service-doc", ' +
              '</.well-known/llms-full.txt>; rel="describedby", ' +
              '</.well-known/openapi.json>; rel="service-desc", ' +
              '</.well-known/api-catalog>; rel="api-catalog", ' +
              '<https://training.goodbotai.tech/.well-known/ard.json>; rel="ard", ' +
              '</.well-known/mcp/server-card.json>; rel="mcp-server-card"',
          },
        ],
      },
      {
        // The ARD manifest and the API catalog are public by design — that is
        // how agents find them. CORS so a crawler on another origin can read
        // them.
        source: '/.well-known/:path*',
        headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }],
      },
      {
        source: '/llms.txt',
        headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }],
      },
      {
        source: '/llms-full.txt',
        headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }],
      },
    ];
  },
};

export default nextConfig;
