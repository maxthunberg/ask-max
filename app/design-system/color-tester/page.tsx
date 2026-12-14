import type { Metadata } from 'next';
import { ColorTester } from '@/design-system/tools/color-tester-studio';

// The color tester full screen: gray scale, primary, support and other colors over
// an example website in dark and light mode. Opened from the color tester
// button on the site. Out of search.
export const metadata: Metadata = {
  title: 'Ask Max – Color tester',
  robots: { index: false, follow: false },
};

export default function ColorTesterRoute() {
  return <ColorTester />;
}
