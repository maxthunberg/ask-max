import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Showcase } from './Showcase';

// Internal reference page: not linked from the site and kept out of search.
// Only in development, unless a build sets NEXT_PUBLIC_SHOW_DESIGN_SYSTEM=true
// (read at build time).
const visible = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_SHOW_DESIGN_SYSTEM === 'true';

export const metadata: Metadata = {
  title: 'Ask Max – Design system',
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  if (!visible) notFound();
  return <Showcase />;
}
