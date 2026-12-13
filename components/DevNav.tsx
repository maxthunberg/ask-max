'use client';

import { usePathname } from 'next/navigation';
import { Palette, ArrowLeft } from 'lucide-react';
import { STUDIO_PATH, useInPreview } from '@/design-system/tools/paths';

// Shortcut between the site and the design system, in the bottom right
// corner on desktop, live too. The color tester button sits above it.
export function DevNav() {
  const pathname = usePathname();
  const onDesignSystem = pathname?.startsWith('/design-system');
  const inPreview = useInPreview();
  // Not inside the color tester's examples, nor over its controls
  if (inPreview || pathname === STUDIO_PATH) return null;
  return (
    <a
      href={onDesignSystem ? '/' : '/design-system'}
      className="fixed bottom-4 right-4 z-(--z-dev) hidden items-center lg:flex gap-2 rounded-full border border-border bg-dialog/90 px-3 py-2 text-xs font-semibold text-foreground shadow-popover backdrop-blur transition-colors hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {onDesignSystem ? <ArrowLeft className="h-4 w-4" aria-hidden="true" /> : <Palette className="h-4 w-4" aria-hidden="true" />}
      {onDesignSystem ? 'Back to site' : 'Design system'}
    </a>
  );
}
