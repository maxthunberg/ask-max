import type { Metadata } from 'next';
import { SamplePage } from '@/design-system/tools/sample-page';

// A made-up website in lorem ipsum, for trying colors on an ordinary page.
// The color tester shows it in dark and light mode, live too. Out of search.
export const metadata: Metadata = {
  title: 'Ask Max – Example page',
  robots: { index: false, follow: false },
};

export default function SamplePageRoute() {
  return <SamplePage />;
}
