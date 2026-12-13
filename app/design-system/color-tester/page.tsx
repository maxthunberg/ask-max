import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ColorTester } from '@/design-system/tools/color-tester-studio';
import { designSystemVisible } from '../visible';

// The color tester full screen: gray scale, primary and support colors over
// an example website in dark and light mode
export const metadata: Metadata = {
  title: 'Ask Max – Color tester',
  robots: { index: false, follow: false },
};

export default function ColorTesterRoute() {
  if (!designSystemVisible) notFound();
  return <ColorTester />;
}
