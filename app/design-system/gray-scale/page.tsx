import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GrayScaleStudio } from '@/design-system/tools/gray-scale-editor';
import { designSystemVisible } from '../visible';

// The gray scale editor full screen, over an example website in dark and
// light mode
export const metadata: Metadata = {
  title: 'Ask Max – Gray scale',
  robots: { index: false, follow: false },
};

export default function GrayScaleRoute() {
  if (!designSystemVisible) notFound();
  return <GrayScaleStudio />;
}
