import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SamplePage } from '@/design-system/tools/sample-page';
import { designSystemVisible } from '../visible';

// A made-up website in lorem ipsum, for trying colors on an ordinary page.
// The gray scale studio shows it in dark and light mode.
export const metadata: Metadata = {
  title: 'Ask Max – Example page',
  robots: { index: false, follow: false },
};

export default function SamplePageRoute() {
  if (!designSystemVisible) notFound();
  return <SamplePage />;
}
