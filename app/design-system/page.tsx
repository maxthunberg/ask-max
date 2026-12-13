import type { Metadata } from 'next';
import { Showcase } from './Showcase';

// The design system, public on the site but not linked from its navigation
// (the color tester panel links here) and kept out of search

export const metadata: Metadata = {
  title: 'Ask Max – Design system',
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return <Showcase />;
}
