import { useEffect, useState, type RefObject } from 'react';
import type { JackPhase } from '@/design-system/decor/head-jack';

// First load: only the background shows until the fonts and the hero photo
// have loaded, then text, photo and cables fade in together. Then the head
// jack plugs in and the cable's signals start.
export function usePageIntro(heroImageRef: RefObject<HTMLDivElement | null>) {
  const [pageVisible, setPageVisible] = useState(false);
  // The fade-in rule is removed once done, so it can't fight other animations
  // (the coming soon modal etc. animate their own opacity)
  const [pageFadeDone, setPageFadeDone] = useState(false);
  // If the photo arrives after the page has faded in, it fades in on its own
  const [photoLoaded, setPhotoLoaded] = useState(false);
  // The head jack hovers above the head while the page fades in, then plugs
  // in; the cable's signals start once it's in
  const [jackPhase, setJackPhase] = useState<JackPhase>('waiting');

  // Ready once the fonts and the hero photo (when it's shown) have loaded,
  // never waiting more than a couple of seconds
  useEffect(() => {
    let cancelled = false;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const photo = heroImageRef.current?.querySelector('img');
    const photoReady = !photo || (photo.complete && photo.naturalWidth > 0)
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          photo.addEventListener('load', () => resolve(), { once: true });
          photo.addEventListener('error', () => resolve(), { once: true });
        });
    photoReady.then(() => { if (!cancelled) setPhotoLoaded(true); });
    // Hidden on small screens, nothing to wait for there
    const photoLoadedOrHidden = photo && !photo.offsetParent ? Promise.resolve() : photoReady;
    const minimum = new Promise((resolve) => setTimeout(resolve, 250));
    const maximum = new Promise((resolve) => setTimeout(resolve, 3000));
    Promise.race([Promise.all([fonts, photoLoadedOrHidden, minimum]), maximum]).then(() => {
      if (!cancelled) setPageVisible(true);
    });
    return () => { cancelled = true; };
  }, [heroImageRef]);

  useEffect(() => {
    if (!pageVisible) return;
    const fadeDone = setTimeout(() => setPageFadeDone(true), 1500);
    return () => clearTimeout(fadeDone);
  }, [pageVisible]);

  // The jack starts moving in as soon as the page fades in; the signals start
  // when it's in (HeadJack reports it). Already plugged when coming back later.
  useEffect(() => {
    if (!pageVisible) return;
    setJackPhase((phase) => (phase === 'waiting' ? 'plugging' : phase));
    // In case the jack never shows (the photo failed to load), start anyway
    const fallback = setTimeout(() => setJackPhase('plugged'), 4000);
    return () => clearTimeout(fallback);
  }, [pageVisible]);

  return {
    pageVisible,
    pageFadeDone,
    photoLoaded,
    jackPhase,
    jackPlugged: jackPhase === 'plugged',
    markPhotoLoaded: () => setPhotoLoaded(true),
    markJackPlugged: () => setJackPhase('plugged'),
  };
}
