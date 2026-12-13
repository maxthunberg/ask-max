import type { Metadata } from 'next';
import { ColorTester } from '@/design-system/tools/color-tester-studio';

// The color tester full screen: gray scale, primary and support colors over
// an example website in dark and light mode. Live too, unlike the rest of
// /design-system: the color tester button on the site opens it. Out of search.
export const metadata: Metadata = {
  title: 'Ask Max – Color tester',
  robots: { index: false, follow: false },
};

export default function ColorTesterRoute() {
  return <ColorTester />;
}
