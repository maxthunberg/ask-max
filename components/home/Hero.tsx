import type { ReactNode, RefObject } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EyeGlow } from '@/design-system/decor/eye-glow';
import { GrayScalePhoto } from '@/design-system/decor/gray-scale-photo';
import { HeadJack, type JackPhase } from '@/design-system/decor/head-jack';
import { PhotoCaption } from '@/design-system/layout/photo-caption';
import { Heading, Text } from '@/design-system/ui/typography';
import { duration, ease } from '@/design-system/motion';
import { HERO_PHOTO } from './photos';
import type { Translations } from './translations';

// Main image: one for dark and one for light mode (./photos.ts), toned with
// the gray scale and served from the site itself, about 320 KB. 1052px wide,
// twice the 526px it's shown at for sharp screens. The one for the mode is
// preloaded in app/layout.tsx so it's the first thing the browser fetches.
// Follows the gray scale in the color tester.
const imgMaxT13 = HERO_PHOTO;

// Glowing eyes on the hero photo (design-system/decor/eye-glow.tsx), set to true to turn on
const SHOW_EYE_GLOW = false;

type HeroProps = {
  t: Translations;
  // Under the headline: the search field and the prompt cards
  children: ReactNode;
  // The photo, the background cables start at the head
  imageRef: RefObject<HTMLDivElement | null>;
  photoLoaded: boolean;
  onPhotoLoad: () => void;
  // The metal jack the cable comes out of, when the cable runs from the head
  showJack: boolean;
  jackPhase: JackPhase;
  onJackPlugged: () => void;
  jackExitRef: RefObject<SVGCircleElement | null>;
};

// The start page: headline on the left, Max's photo on the right (a faint
// background photo on small screens)
export function Hero({ t, children, imageRef, photoLoaded, onPhotoLoad, showJack, jackPhase, onJackPlugged, jackExitRef }: HeroProps) {
  return (
    <div className="relative flex w-full flex-1 items-end px-3 md:px-4" data-name="Hero Section Wrapper">
      {/* Mobile background image - only visible on mobile screens */}
      <div className="absolute inset-0 lg:hidden pointer-events-none flex items-end justify-center">
        <GrayScalePhoto
          src={imgMaxT13}
          alt=""
          className="max-h-[70vh] w-auto object-contain opacity-30"
          style={{ objectPosition: 'center bottom' }}
        />
      </div>

      {/* Hero Section - the actual hero content */}
      <div className="flex items-end w-full h-full relative z-10" data-name="Hero Section">
        {/* Main container - Left side */}
        <div className="relative flex h-full min-h-px min-w-px shrink-0 grow basis-0 flex-col items-start justify-end gap-6 pb-8 lg:justify-center lg:pb-0" data-name="Main container">
        <main id="main-content">
          {/* Text container */}
          <div className="relative flex w-full shrink-0 flex-col items-start gap-3 overflow-hidden" data-name="Text container">
            <Heading as="h1" size="display" className="w-full max-w-hero">
              {t.heroTitle}
            </Heading>
            <Text tone="muted" className="w-full max-w-hero">
              {t.heroSubtitle}
            </Text>
          </div>
        </main>

          {children}
        </div>

        {/* Image container - Right side */}
        <AnimatePresence>
          <motion.div
            initial={false}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: duration.slower, ease }}
            className="basis-0 hidden lg:flex grow h-full items-end min-h-px min-w-px relative shrink-0" 
            data-name="Image container"
          >
            {/* Image */}
            <div ref={imageRef} className="relative shrink-0" data-name="Image">
              <GrayScalePhoto
                alt="Max Thunberg, UX Lead" 
                className="h-[701px] w-[526px] object-cover pointer-events-none transition-opacity duration-1000" // ds-allow: the photo fades in slowly on purpose
                style={{ opacity: photoLoaded ? 1 : 0 }}
                onLoad={onPhotoLoad}
                fetchPriority="high"
                loading="eager"
                src={imgMaxT13} 
              />
              {/* Metal jack the cable comes out of, when the cable runs from the head */}
              {showJack && photoLoaded && <HeadJack phase={jackPhase} onPlugged={onJackPlugged} exitRef={jackExitRef} />}
              {/* Eyes glow like the cables */}
              {SHOW_EYE_GLOW && <EyeGlow />}
            </div>

            {/* Name and title, the swoosh points at the photo */}
            <PhotoCaption title={t.title} subtitle={t.subtitle} className="absolute bottom-8 -left-[255px]" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
