'use client';

import { usePathname } from 'next/navigation';
import { Palette, ArrowLeft } from 'lucide-react';

// Shortcut between the site and the design system. Only rendered by
// `next dev` (see app/layout.tsx), never in the production build.
export function DevNav() {
  const onDesignSystem = usePathname()?.startsWith('/design-system');
  return (
    <a
      href={onDesignSystem ? '/' : '/design-system'}
      data-dev-only
      className="fixed bottom-4 right-4 z-(--z-dev) flex items-center gap-2 rounded-full border border-border bg-dialog/90 px-3 py-2 text-xs font-semibold text-foreground shadow-popover backdrop-blur transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {onDesignSystem ? <ArrowLeft className="h-4 w-4" aria-hidden="true" /> : <Palette className="h-4 w-4" aria-hidden="true" />}
      {onDesignSystem ? 'Back to site' : 'Design system'}
    </a>
  );
}
