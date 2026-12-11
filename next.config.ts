import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Agentic Resource Discovery. Crawlers and Lighthouse look for this
        // header to find the ARD manifest without having to guess the path.
        // The manifest itself is at /.well-known/ard.json.
        source: '/:path*',
        headers: [
          {
            key: 'Link',
            value:
              '<https://training.goodbotai.tech/.well-known/ard.json>; rel="ard", ' +
              '<https://training.goodbotai.tech/llms.txt>; rel="llms-txt"',
          },
        ],
      },
      {
        // The ARD manifest and the MCP server card are public by design —
        // that is how agents find them. Send CORS so crawlers on another
        // origin can read them.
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
