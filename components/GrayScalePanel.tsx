'use client';

import { usePathname } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/design-system/ui/button';
import { ColorTesterEditor } from '@/design-system/tools/color-tester-studio';
import { STUDIO_PATH, useInPreview } from '@/design-system/tools/paths';
import { applyGrayScale, loadGrayScale } from '@/design-system/tools/gray-scale';
import { applyColorOverrides, loadColorOverrides, textEnds } from '@/design-system/tools/color-tester';
import { getTheme } from '@/design-system/theme';

// The color tester (gray scale, primary and support colors) in a floating panel, on every page. Only rendered by
// `next dev` (see app/layout.tsx), never in the production build. While
// closed it still puts back the scale you were trying, so it follows you
// between pages, and so do the colors from the color tester. Not in the
// color tester, which has its own controls, and not in its example pages.
export function GrayScalePanel() {
  const [open, setOpen] = useState(false);
  const inPreview = useInPreview();
  const inStudio = usePathname() === STUDIO_PATH;

  useEffect(() => {
    if (inPreview) return;
    const saved = loadGrayScale();
    if (saved) applyGrayScale(document, saved);
    // And the colors tried in the color tester
    const colors = loadColorOverrides();
    if (colors) applyColorOverrides(document, colors, getTheme(), textEnds(saved ?? undefined));
  }, [inPreview]);

  if (inPreview || inStudio) return null;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-dev-only
        className="fixed bottom-16 right-4 z-(--z-dev) flex items-center gap-2 rounded-full border border-border bg-dialog/90 px-3 py-2 text-xs font-semibold text-foreground shadow-popover backdrop-blur transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        Color tester
      </button>
    );
  }

  return (
    <div
      data-dev-only
      role="dialog"
      aria-label="Color tester"
      className="fixed bottom-16 right-4 z-(--z-dev) flex max-h-[85vh] w-[min(28rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-dialog p-4 shadow-dialog"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-heading">Color tester</span>
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close">
          <X />
        </Button>
      </div>
      <ColorTesterEditor />
    </div>
  );
}
