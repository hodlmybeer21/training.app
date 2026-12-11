import type { Metadata } from 'next';
import IndustryPageBody, { industryMetadata } from '@/components/IndustryPage';

export const metadata: Metadata = industryMetadata('insurance');

export default function Page() {
  return <IndustryPageBody slug="insurance" />;
}
