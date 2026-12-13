'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { ArrowRight, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/design-system/ui/button';
import { STUDIO_PATH, useInPreview } from '@/design-system/tools/paths';
import { applyGrayScale, loadGrayScale } from '@/design-system/tools/gray-scale';
import { applyColorOverrides, loadColorOverrides, textEnds } from '@/design-system/tools/color-tester';
import { getTheme } from '@/design-system/theme';
import { cn } from '@/design-system/lib/utils';

// The controls load when the panel first opens, so the site doesn't carry them
const ColorTesterEditor = dynamic(
  () => import('@/design-system/tools/color-tester-studio').then((m) => m.ColorTesterEditor),
  { ssr: false, loading: () => <p className="text-xs text-muted-foreground">Loading…</p> },
);

// The color tester (gray scale, primary and support colors) in a floating
// panel, opened from a button in the bottom right corner. On the live site
// too, for the fun of it: desktop only, and what a visitor changes stays in
// their browser. While closed it still puts back the colors you were trying,
// so they follow you between pages until Reset. Not in the full screen color
// tester, which has its own controls, and not in its example pages. Not on
// /design-system either, which has the same controls in its page.
export function ColorTesterPanel({ aboveDevNav = false }: { aboveDevNav?: boolean }) {
  const [open, setOpen] = useState(false);
  const inPreview = useInPreview();
  const pathname = usePathname();
  const ownControls = pathname === STUDIO_PATH || pathname?.startsWith('/design-system');

  useEffect(() => {
    if (inPreview) return;
    const saved = loadGrayScale();
    if (saved) applyGrayScale(document, saved);
    const colors = loadColorOverrides();
    if (colors) applyColorOverrides(document, colors, getTheme(), textEnds(saved ?? undefined));
  }, [inPreview]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (inPreview || ownControls) return null;

  // Desktop only; in development above the design system link
  const corner = cn('fixed right-4 z-(--z-dev) hidden lg:flex', aboveDevNav ? 'bottom-16' : 'bottom-4');

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          corner,
          'items-center gap-2 rounded-full border border-border bg-dialog/90 px-3 py-2 text-xs font-semibold text-foreground shadow-popover backdrop-blur transition-colors hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        )}
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        Color tester
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Color tester"
      className={cn(
        corner,
        'max-h-[85vh] w-[min(28rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-dialog p-4 shadow-dialog',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-heading">Color tester</span>
          <span className="text-xs text-muted-foreground">
            Try your own colors on this site. Only you see them, until you press Reset.
          </span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close">
          <X />
        </Button>
      </div>
      <ColorTesterEditor />
      <Button asChild variant="ghost" size="sm" className="self-start">
        <a href="/design-system">
          The whole design system <ArrowRight />
        </a>
      </Button>
    </div>
  );
}
