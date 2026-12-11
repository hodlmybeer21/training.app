import type { Metadata } from 'next';
import IndustryPageBody, { industryMetadata } from '@/components/IndustryPage';

export const metadata: Metadata = industryMetadata('beer-distribution');

export default function Page() {
  return <IndustryPageBody slug="beer-distribution" />;
}
