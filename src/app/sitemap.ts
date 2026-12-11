import type { MetadataRoute } from 'next';
import { INDUSTRIES } from '@/lib/industries';

const SITE = 'https://training.goodbotai.tech';

export default function sitemap(): MetadataRoute.Sitemap {
  const core = ['', '/pricing', '/about', '/tools', '/status', '/privacy', '/terms', '/login'].map((path) => ({
    url: `${SITE}${path}`,
    changeFrequency: 'monthly' as const,
    priority: path === '' ? 1 : 0.6,
  }));

  // The industry landing pages are the organic-search surface. They change
  // rarely and are a higher intent than the generic pages, so they get a
  // higher priority than /pricing.
  const industries = INDUSTRIES.map((i) => ({
    url: `${SITE}${i.path}`,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  return [...industries, ...core];
}
