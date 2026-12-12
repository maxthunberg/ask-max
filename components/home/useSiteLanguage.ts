import { useEffect, useRef, useState } from 'react';
import type { Language } from '@/utils/conversation';
import { getLanguagePreference, saveLanguagePreference } from '@/utils/language-cookie';

export type TranslatingPart = 'navbar' | 'search' | 'disclaimer' | null;

// The page language, kept in a cookie between visits. When the visitor starts
// writing in the other language the page translates itself part by part:
// navbar, then search field, then disclaimer, each shimmering while it changes.
export function useSiteLanguage() {
  const [language, setLanguage] = useState<Language>('en');
  const [navbarLanguage, setNavbarLanguage] = useState<Language>('en');
  const [searchLanguage, setSearchLanguage] = useState<Language>('en');
  const [disclaimerLanguage, setDisclaimerLanguage] = useState<Language>('en');
  // The part being translated right now
  const [translating, setTranslating] = useState<TranslatingPart>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // The saved preference, 'en' if there is none
  useEffect(() => {
    const saved = getLanguagePreference();
    setLanguage(saved);
    setNavbarLanguage(saved);
    setSearchLanguage(saved);
    setDisclaimerLanguage(saved);
  }, []);

  useEffect(() => {
    saveLanguagePreference(language);
  }, [language]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Everything at once, e.g. when an earlier conversation is picked up again
  const setAll = (next: Language) => {
    setLanguage(next);
    setNavbarLanguage(next);
    setSearchLanguage(next);
    setDisclaimerLanguage(next);
    saveLanguagePreference(next);
  };

  // Part by part, about three seconds in all
  const translateTo = (next: Language) => {
    const steps: [number, () => void][] = [
      [300, () => setTranslating('navbar')],
      [800, () => { setNavbarLanguage(next); setTranslating('search'); }],
      [800, () => { setSearchLanguage(next); setTranslating('disclaimer'); }],
      [800, () => { setDisclaimerLanguage(next); setTranslating(null); setAll(next); }],
    ];
    let at = 0;
    for (const [delay, step] of steps) {
      at += delay;
      timers.current.push(setTimeout(step, at));
    }
  };

  return { language, navbarLanguage, searchLanguage, disclaimerLanguage, translating, setAll, translateTo };
}

export type SiteLanguage = ReturnType<typeof useSiteLanguage>;
