import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { A2uiHost } from '@/design-system/a2ui/host';
import { PREVIEW_TOKENS } from '@/design-system/a2ui/library';
import { fetchPollCounts, votePoll } from '@/utils/chat-api';

// The primary color and what follows it. Trying the site in another color
// points these at that color for now; the color tester may have set its own,
// so those are put back as they were.
const ACCENT_VARS = ['--color-primary', '--color-primary-hover', '--color-primary-active', '--color-ring'] as const;

function accentValues(token: string): Record<(typeof ACCENT_VARS)[number], string> {
  const color = `var(--color-${token})`;
  return {
    '--color-primary': color,
    '--color-primary-hover': `color-mix(in srgb, ${color} 85%, black)`,
    '--color-primary-active': `color-mix(in srgb, ${color} 70%, black)`,
    '--color-ring': color,
  };
}

// What the page offers the UI Digital Max builds: the language, polls counted
// on the server, and trying the site in Max's favorite colors
export function useAgentUiHost(language: 'en' | 'sv'): A2uiHost {
  const [accent, setAccent] = useState<string | null>(null);
  const saved = useRef<Record<string, string> | null>(null);

  const previewAccent = useCallback((token: string | null) => {
    const root = document.documentElement;
    if (!saved.current) saved.current = Object.fromEntries(ACCENT_VARS.map((name) => [name, root.style.getPropertyValue(name)]));
    if (token && (PREVIEW_TOKENS as readonly string[]).includes(token)) {
      for (const [name, value] of Object.entries(accentValues(token))) root.style.setProperty(name, value);
      setAccent(token);
    } else {
      for (const name of ACCENT_VARS) {
        const before = saved.current[name];
        if (before) root.style.setProperty(name, before);
        else root.style.removeProperty(name);
      }
      saved.current = null;
      setAccent(null);
    }
  }, []);

  // Back to green when the chat goes away
  useEffect(() => () => {
    if (!saved.current) return;
    for (const name of ACCENT_VARS) {
      const before = saved.current[name];
      if (before) document.documentElement.style.setProperty(name, before);
      else document.documentElement.style.removeProperty(name);
    }
  }, []);

  return useMemo(
    () => ({ language, vote: votePoll, pollCounts: fetchPollCounts, previewAccent, accent }),
    [language, previewAccent, accent]
  );
}
