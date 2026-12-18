"use client";

import { useRef, useState } from 'react';
import { LuminousFilaments } from '@/design-system/decor/luminous-filaments';
import { HeadCable } from '@/design-system/decor/head-cable';
import { JACK_TOP } from '@/design-system/decor/head-jack';
import { SkipLink } from '@/design-system/layout/skip-link';
import { CookieConsent } from './CookieConsent';
import { SearchInput, type SearchInputRef } from './SearchInput';
import { ChatThread } from './home/ChatThread';
import { Hero } from './home/Hero';
import { ContinueConversationCard, WhoPromptCard } from './home/HeroPrompts';
import { SiteNav } from './home/SiteNav';
import { translations } from './home/translations';
import { UpcomingPlansDialog } from './home/UpcomingPlansDialog';
import { useChat } from './home/useChat';
import { usePageIntro } from './home/usePageIntro';
import { useSiteLanguage } from './home/useSiteLanguage';
import { useWhoProfile } from './home/useWhoProfile';

// Glowing filaments fanning up from the head (design-system/decor/luminous-filaments.tsx), set to true to turn on
const SHOW_HEAD_FILAMENTS = false;

// The site: the start page with Max's photo, which turns into the chat with
// Digital Max once the visitor asks something. The logic lives in the hooks in
// components/home, this puts the pieces together.
export function PortfolioPage() {
  // The hero photo, the background cables start at the head
  const heroImageRef = useRef<HTMLDivElement>(null);
  // Where the cable comes out of the head jack
  const jackExitRef = useRef<SVGCircleElement>(null);
  // The hero search field, the cable from the head plugs into it
  const heroSearchRef = useRef<HTMLDivElement>(null);
  // The chat input, a short piece of cable plugs into it while chatting
  const chatSearchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<SearchInputRef>(null);
  const [showUpcomingPlansModal, setShowUpcomingPlansModal] = useState(false);

  const lang = useSiteLanguage();
  const who = useWhoProfile();
  const intro = usePageIntro(heroImageRef);
  const chat = useChat({ lang, who, focusInput: () => searchInputRef.current?.focus() });
  const t = translations[lang.language];

  const searchInput = (
    <SearchInput
      ref={searchInputRef}
      value={chat.question}
      onChange={chat.setQuestion}
      onSubmit={() => chat.submit()}
      disabled={chat.isLoading}
      isLoading={chat.isLoading}
      showDisclaimer={chat.isChatMode}
      placeholder={translations[lang.searchLanguage].placeholder}
      disclaimerText={translations[lang.disclaimerLanguage].disclaimer}
      language={lang.searchLanguage}
      isChatMode={chat.isChatMode}
      showPlaceholderSkeleton={lang.translating === 'search'}
      showDisclaimerSkeleton={lang.translating === 'disclaimer'}
      showVoiceButton={true}
    />
  );

  return (
    <div 
      className="relative flex min-h-screen flex-col bg-linear-to-b from-background-top to-background"
      data-name="Front Page"
    >
      {/* Everything fades in together once loaded. The hide rule is !important
          so it also wins over elements with their own opacity (the cables);
          the transition rule stays so removing it animates */}
      {!intro.pageFadeDone && <style dangerouslySetInnerHTML={{ __html: `[data-name="Front Page"] > * { transition: opacity 1.4s ease; }` }} />}
      {!intro.pageVisible && <style dangerouslySetInnerHTML={{ __html: `[data-name="Front Page"] > * { opacity: 0 !important; }` }} />}

      {/* Cables from the head in the hero photo */}
      {SHOW_HEAD_FILAMENTS && <LuminousFilaments anchorRef={heroImageRef} />}
      {/* Cable into the search field. With the filaments off it runs all the
          way from the head (route="all") */}
      {!chat.isChatMode && (
        <HeadCable headRef={heroImageRef} fieldRef={heroSearchRef} route={SHOW_HEAD_FILAMENTS ? 'field' : 'all'} headX={JACK_TOP.x} headY={JACK_TOP.y} headAnchorRef={jackExitRef} started={SHOW_HEAD_FILAMENTS ? intro.pageVisible : intro.jackPlugged} />
      )}
      {chat.isChatMode && (
        <HeadCable headRef={heroImageRef} fieldRef={chatSearchRef} route="chat" />
      )}

      <SkipLink />

      {/* Page content container - centered max-width wrapper */}
      <div className="flex flex-col h-screen items-center relative w-full">
        <div className="relative flex h-full w-full max-w-page flex-col" data-name="Page content">

          <SiteNav
            labels={translations[lang.navbarLanguage]}
            translating={lang.translating === 'navbar'}
            onHome={chat.goHome}
            onComingSoon={() => setShowUpcomingPlansModal(true)}
          />

          {/* CHAT MODE LAYOUT */}
          {chat.isChatMode ? (
            <>
              <ChatThread
                messages={chat.messages}
                isLoading={chat.isLoading}
                language={lang.language}
                fitCheckStatus={chat.fitCheckStatus}
                onFitCheck={(reply) => chat.submit(reply, true)}
                onHandoff={chat.handoff}
                surfaces={chat.surfaces}
                surfaceProps={chat.surfaceProps}
                contactSurface={chat.contactSurface}
                onCloseContact={chat.closeContact}
                onUiFeedback={chat.uiFeedback}
              />

              {/* Search input - fixed at bottom */}
              <div ref={chatSearchRef} className="relative mx-auto flex w-full max-w-chat shrink-0 flex-col items-start gap-2 px-3 pb-4 md:px-4" data-name="Search input">
                {searchInput}
              </div>
            </>
          ) : (
            /* HERO MODE LAYOUT */
            <Hero
              t={t}
              imageRef={heroImageRef}
              photoLoaded={intro.photoLoaded}
              onPhotoLoad={intro.markPhotoLoaded}
              showJack={!SHOW_HEAD_FILAMENTS}
              jackPhase={intro.jackPhase}
              onJackPlugged={intro.markJackPlugged}
              jackExitRef={jackExitRef}
            >
              <div ref={heroSearchRef} className="relative flex w-full max-w-hero shrink-0 flex-col items-start gap-2" data-name="Search input">
                {searchInput}
                {(who.hasCard || chat.savedConversation) && (
                  <div className="flex w-full flex-wrap gap-3 pt-2" data-name="Prompt suggestions">
                    {who.hasCard && (
                      <WhoPromptCard
                        displayName={who.displayName}
                        whoName={who.name}
                        hasListing={!!who.listing}
                        ready={who.ready}
                        loadingStep={who.loadingStep}
                        logoUrl={who.company?.logoUrl}
                        logoFailed={who.logoFailed}
                        onLogoError={who.markLogoFailed}
                        disabled={chat.isLoading}
                        onClick={() => chat.submit(`Why should ${who.displayName} hire me?`)}
                      />
                    )}
                    {chat.savedConversation && (
                      <ContinueConversationCard
                        conversation={chat.savedConversation}
                        language={lang.language}
                        disabled={chat.isLoading}
                        onContinue={chat.continueConversation}
                        onDelete={chat.deleteSaved}
                      />
                    )}
                  </div>
                )}
              </div>
            </Hero>
          )}
        </div>
      </div>

      <UpcomingPlansDialog open={showUpcomingPlansModal} onOpenChange={setShowUpcomingPlansModal} t={t} />

      <CookieConsent language={lang.language} />
    </div>
  );
}
