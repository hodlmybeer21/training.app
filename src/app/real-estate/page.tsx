import type { Metadata } from 'next';
import IndustryPageBody, { industryMetadata } from '@/components/IndustryPage';

export const metadata: Metadata = industryMetadata('real-estate');

export default function Page() {
  return <IndustryPageBody slug="real-estate" />;
}
