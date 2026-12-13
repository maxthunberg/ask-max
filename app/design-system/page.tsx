import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Showcase } from './Showcase';
import { designSystemVisible } from './visible';

// Internal reference page, see visible.ts

export const metadata: Metadata = {
  title: 'Ask Max – Design system',
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  if (!designSystemVisible) notFound();
  return <Showcase />;
}
