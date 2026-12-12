"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Main image, compressed (about 580 KB) and served from the site itself.
// 1052px wide, twice the 526px it's shown at for sharp screens. Preloaded in
// app/layout.tsx so it's the first thing the browser fetches.
const imgMaxT13 = "/images/max-profile.png";
import { sendChatMessage, sendHandoff, fetchCompanyProfile, ChatMessage, ChatSuggestion, CompanyProfile, FitCheck, FitCheckStatus, VisitorBrief, WhoRole } from '../utils/chat-api';
import { FitCheckCard } from './FitCheckCard';
import { BookOpen, Brain, Image as ImageIcon, Menu, X } from 'lucide-react';
import { ThinkingStatus } from './ThinkingStatus';
import { LuminousFilaments } from '@/design-system/decor/luminous-filaments';
import { EyeGlow } from '@/design-system/decor/eye-glow';
import { HeadCable } from '@/design-system/decor/head-cable';
import { HeadJack, JACK_TOP, type JackPhase } from '@/design-system/decor/head-jack';
import { SearchInput, SearchInputRef } from './SearchInput';
import { Badge } from '@/design-system/ui/badge';
import { Button } from '@/design-system/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/design-system/ui/dialog';
import { ChatImage, ChatLink, ChatMessage as MessageBubble } from '@/design-system/chat/chat-message';
import { LinkCard, LinkCardGroup } from '@/design-system/chat/link-card';
import { PromptCard, PromptCardIcon } from '@/design-system/chat/prompt-card';
import { QuickReply } from '@/design-system/chat/quick-reply';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/design-system/ui/context-menu';
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/design-system/ui/sheet';
import { Shimmer } from '@/design-system/ui/skeleton';
import { Heading, Text } from '@/design-system/ui/typography';
import { FeatureItem } from '@/design-system/layout/feature-item';
import { MenuItem, NavBrand, NavLink } from '@/design-system/layout/nav';
import { PhotoCaption } from '@/design-system/layout/photo-caption';
import { SkipLink } from '@/design-system/layout/skip-link';
import { duration, ease } from '@/design-system/motion';
import { CookieConsent } from './CookieConsent';
import { trackChatMessage, trackChatStarted, trackChatEnd, trackChatError, detectUnknownResponse, generateSessionId, rememberVisitorName } from '../utils/analytics';
import { saveLanguagePreference, getLanguagePreference } from '../utils/language-cookie';

// App version
// Glowing purple eyes on the hero photo (design-system/decor/eye-glow.tsx), set to true to turn on
const SHOW_EYE_GLOW = false;
// Glowing filaments fanning up from the head (design-system/decor/luminous-filaments.tsx), set to true to turn on
const SHOW_HEAD_FILAMENTS = false;

const APP_VERSION = 'v1.3.2';

// Loading messages for the ?who= lookup (research, logo and pitch, roughly 5-10s,
// runs on every visit). Shown in order, then the stalling ones loop until the lookup is done.
const WHO_LOADING_STEP_MS = 1800;
const WHO_LOADING_MESSAGES = (who: string, hasListing: boolean) => [
  ...(hasListing ? ['Reading the job listing…', 'Noting what you need…'] : []),
  `Researching ${who}…`,
  `Reading up on what ${who} does…`,
  `Looking at ${who}'s products…`,
  'Finding their logo…',
  `Figuring out who ${who}'s users are…`,
  `Matching ${who} with my experience…`,
  `Picking my best case for ${who}…`,
  `Writing my pitch for ${who}…`,
  'Polishing the pitch…',
  'Double checking the facts…',
];
const WHO_STALLING_MESSAGES = [
  'Almost there…',
  'Still on it…',
  'Making it worth the wait…',
  'Any second now…',
  'Good things take time…',
];
function whoLoadingMessage(who: string, hasListing: boolean, step: number): string {
  const messages = WHO_LOADING_MESSAGES(who, hasListing);
  return step < messages.length
    ? messages[step]
    : WHO_STALLING_MESSAGES[(step - messages.length) % WHO_STALLING_MESSAGES.length];
}

// ?who=<company> shows a "Why should <company> hire me?" prompt card.
// Returns a cleaned, display-cased company name, or null if missing/invalid.
function parseWhoParam(raw: string | null): string | null {
  const cleaned = (raw ?? '').replace(/[^\p{L}\p{N} &.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!cleaned) return null;
  // Keep the visitor's own casing (e.g. "IKEA"), but capitalize all-lowercase names
  return cleaned === cleaned.toLowerCase()
    ? cleaned.replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase())
    : cleaned;
}

// The ?who= profile is kept in this browser only, per company + listing + role
const WHO_PROFILE_CACHE_PREFIX = 'askmax-who-profile:';
const WHO_PROFILE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

// ?listing=<url> is the job listing, ?role=designer|lead the kind of role.
// The server validates the URL, this only drops obvious junk.
function parseListingParam(raw: string | null): string | null {
  const url = (raw ?? '').trim();
  return /^https?:\/\/\S+$/i.test(url) ? url.slice(0, 500) : null;
}

function parseRoleParam(raw: string | null): WhoRole | null {
  const role = (raw ?? '').trim().toLowerCase();
  return role === 'designer' || role === 'lead' ? role : null;
}

const QUOTA_EXCEEDED_MESSAGES = {
  en: [
    "Oops! Max has talked too much today. Even digital me needs to recharge. Try again tomorrow!",
    "Max's AI brain has hit its daily word limit. Turns out I'm chattier than I thought. Come back tomorrow?",
    "I've exceeded my daily quota of brilliant insights. (Okay, maybe just my API limit.) See you tomorrow!",
    "My digital clone just ran out of coffee. Translation: quota exceeded. Let's chat again tomorrow!",
    "Too many questions today! My AI self is taking a power nap. Check back tomorrow when I'm recharged.",
    "Quota exceeded! Apparently there's a limit to how much wisdom I can dispense in one day. Try me tomorrow?",
    "I've hit my daily conversation limit. Even AI Max needs boundaries. Let's reconnect tomorrow!",
    "My API tokens have left the building. (Quota exceeded.) But I'll be back tomorrow, fully restocked!",
    "Too popular for my own good! Daily quota reached. Circle back tomorrow and I'll be ready to chat.",
    "I've used up all my daily chat credits. Think of it as me being responsibly frugal with API calls. Tomorrow?",
    "The chatbot has clocked out for the day. Union rules, you know. See you tomorrow!",
    "My neural networks need their beauty sleep. Quota maxed out. Come back when I'm fresh!",
    "I've hit my daily limit of profound UX insights. (It's measured in tokens, apparently.) Try tomorrow?",
    "Out of order! Well, not really. Just out of API credits. Back in business tomorrow!",
    "The AI well has run dry today. Check back tomorrow when it's replenished!",
    "I've reached my conversational capacity for today. Even algorithms need breaks!",
    "Daily quota: MAXED. (See what I did there?) Let's chat again tomorrow!",
    "My digital brain is officially fried for today. Tomorrow's a new day with a fresh quota!",
    "Gone fishing for more API credits. Be back tomorrow with a full tank!",
    "I've talked myself out today. Literally. Quota exceeded. See you tomorrow!"
  ],
  sv: [
    "Hoppsan! Max har pratat för mycket idag. Även digitala jag behöver ladda batterierna. Testa igen imorgon!",
    "Max AI-hjärna har nått sin dagliga ordgräns. Tydligen är jag mer pratglad än jag trodde. Kom tillbaka imorgon?",
    "Jag har överskridit min dagliga kvot av briljanta insikter. (Okej, kanske bara min API-gräns.) Ses imorgon!",
    "Min digitala klon har slut på kaffe. Översättning: kvot överskriden. Vi chattar igen imorgon!",
    "För många frågor idag! Mitt AI-jag tar en tupplur. Kom tillbaka imorgon när jag är uppladdad.",
    "Kvot överskriden! Tydligen finns det en gräns för hur mycket visdom jag kan dela ut på en dag. Testa imorgon?",
    "Jag har nått min dagliga konversationsgräns. Även AI-Max behöver gränser. Vi hörs imorgon!",
    "Mina API-tokens har lämnat byggnaden. (Kvot överskriden.) Men jag är tillbaka imorgon, fullt påfylld!",
    "För populär för mitt eget bästa! Daglig kvot nådd. Kom tillbaka imorgon så är jag redo att chatta.",
    "Jag har använt upp alla mina dagliga chattcredits. Se det som att jag är ansvarsfull med API-anrop. Imorgon?",
    "Chatboten har stämplat ut för dagen. Fackliga regler, you know. Ses imorgon!",
    "Mina neurala nätverk behöver sin skönhetssömn. Kvot maxad. Kom tillbaka när jag är fräsch!",
    "Jag har nått min dagliga gräns av djupa UX-insikter. (Det mäts i tokens, tydligen.) Testa imorgon?",
    "Ur funktion! Ja, inte riktigt. Bara slut på API-credits. Tillbaka i verksamheten imorgon!",
    "AI-brunnen har torkat ut idag. Kom tillbaka imorgon när den är påfylld!",
    "Jag har nått min konversationskapacitet för idag. Även algoritmer behöver pauser!",
    "Daglig kvot: MAXAD. (Ser du vad jag gjorde där?) Vi chattar igen imorgon!",
    "Min digitala hjärna är officiellt stekt för idag. Imorgon är en ny dag med en ny kvot!",
    "Har gått och fiskat efter fler API-credits. Tillbaka imorgon med full tank!",
    "Jag har pratat slut på mig själv idag. Bokstavligen. Kvot överskriden. Ses imorgon!"
  ]
};

const SARCASTIC_QUOTA_MESSAGES = {
  en: [
    "I understand you want to try it out to see what happens. But I really can't talk to you more today.",
    "Still here? I admire your persistence, but the answer remains the same: quota exceeded. Tomorrow is your friend.",
    "Okay, I see what you're doing. Testing if the message changes? It does! But the quota is still exceeded. Come back tomorrow.",
    "At this point, we're basically in a committed relationship. Too bad I still can't answer your questions. Quota's maxed. Tomorrow?",
    "Look, I appreciate the dedication, but repeatedly asking won't conjure up more API credits. Tomorrow. Please.",
    "We're really doing this, huh? For the 6th time: Can't talk. Quota exceeded. Tomorrow exists for a reason.",
    "So for the 7th time: Can't talk, maxed out my limit, etc etc etc etc. Ask me again and I'll just show you a spinning loading wheel. No answer. Just loading. Forever. Try me.",
  ],
  sv: [
    "Jag förstår att du vill testa vad som händer. Men jag kan verkligen inte prata med dig mer idag.",
    "Fortfarande här? Jag beundrar din ihärdighet, men svaret är detsamma: kvot överskriden. Imorgon är din vän.",
    "Okej, jag ser vad du gör. Testar om meddelandet ändras? Det gör det! Men kvoten är fortfarande överskriden. Kom tillbaka imorgon.",
    "Vid det här laget är vi typ i ett seriöst förhållande. Synd bara att jag fortfarande inte kan svara på dina frågor. Kvot maxad. Imorgon?",
    "Lyssna, jag uppskattar dedikationen, men att fråga upprepade gånger kommer inte trolla fram fler API-credits. Imorgon. Snälla.",
    "Gör vi verkligen detta? För sjätte gången: Kan inte prata. Kvot överskriden. Imorgon finns av en anledning.",
    "Så för sjunde gången: Kan inte prata, maxat min gräns, etc etc etc etc. Fråga mig igen så visar jag bara en snurrande laddningshjul. Inget svar. Bara laddning. För evigt. Testa mig.",
  ]
};

// The last conversation is kept in localStorage so a visitor can pick it up
// again from the hero ("Continue the conversation")
const SAVED_CONVERSATION_KEY = 'askmax-conversation';
const SAVED_CONVERSATION_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

type ChatEntry = { type: 'user' | 'assistant' | 'error' | 'system'; content: string; suggestions?: ChatSuggestion[]; suggestionFooter?: string; fitCheck?: FitCheck; fitCheckOffered?: boolean };
type SavedConversation = { messages: ChatEntry[]; savedAt: number; visitorBrief?: VisitorBrief; fitCheckStatus?: FitCheckStatus };

// The fit check is shown as a card, the model gets it back as text
function entryToHistoryText(entry: ChatEntry): string {
  if (!entry.fitCheck) return entry.content;
  const { matches, risks, unknowns, question } = entry.fitCheck;
  return [
    entry.content,
    `Where we match: ${matches.join(' ')}`,
    `Where I might not fit: ${risks.join(' ')}`,
    `Still unclear: ${unknowns.join(' ')}`,
    question,
  ].join('\n');
}

function loadSavedConversation(): SavedConversation | null {
  try {
    const saved: SavedConversation = JSON.parse(localStorage.getItem(SAVED_CONVERSATION_KEY) || 'null');
    if (!saved?.messages?.some((m) => m.type === 'user')) return null;
    if (Date.now() - saved.savedAt > SAVED_CONVERSATION_MAX_AGE) return null;
    return saved;
  } catch {
    return null;
  }
}

export function PortfolioPage() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatMode, setIsChatMode] = useState(false);
  const [quotaErrorCount, setQuotaErrorCount] = useState(0);
  const [language, setLanguage] = useState<'en' | 'sv'>('en');
  const [whoName, setWhoName] = useState<string | null>(null);
  // The hero photo, the background cables start at the head
  const heroImageRef = useRef<HTMLDivElement>(null);
  // First load: only the background shows until the fonts and the hero photo
  // have loaded, then text, photo and cables fade in together
  const [pageVisible, setPageVisible] = useState(false);
  // The fade-in rule is removed once done, so it can't fight other animations
  // (the coming soon modal etc. animate their own opacity)
  const [pageFadeDone, setPageFadeDone] = useState(false);
  // If the photo arrives after the page has faded in, it fades in on its own
  const [photoLoaded, setPhotoLoaded] = useState(false);
  // The head jack hovers above the head while the page fades in, then plugs
  // in; the cable's signals start once it's in
  const [jackPhase, setJackPhase] = useState<JackPhase>('waiting');
  const jackPlugged = jackPhase === 'plugged';
  const jackExitRef = useRef<SVGCircleElement>(null);
  // The hero search field, the cable from the head plugs into it
  const heroSearchRef = useRef<HTMLDivElement>(null);
  // The chat input, a short piece of cable plugs into it while chatting
  const chatSearchRef = useRef<HTMLDivElement>(null);
  const [whoCompany, setWhoCompany] = useState<CompanyProfile | null>(null);
  const [whoLogoFailed, setWhoLogoFailed] = useState(false);
  const [whoReady, setWhoReady] = useState(false);
  const [whoLoadingStep, setWhoLoadingStep] = useState(0);
  const [whoListing, setWhoListing] = useState<string | null>(null);
  const [whoRole, setWhoRole] = useState<WhoRole | null>(null);
  // The lookup runs once per visit, the chat waits for it before sending
  const whoLookupRef = useRef<Promise<CompanyProfile | null> | null>(null);
  const hasWhoCard = !!(whoName || whoListing);
  // Official name from the lookup (e.g. ?who=volvocars.com -> Volvo Cars). A
  // listing link without ?who= reads "Why should you hire me?" until it's known.
  const whoDisplayName = (whoCompany?.found && whoCompany.name) || whoName || 'you';
  const [savedConversation, setSavedConversation] = useState<SavedConversation | null>(null);
  // What Digital Max has learned about the visitor, updated by the server
  const [visitorBrief, setVisitorBrief] = useState<VisitorBrief | undefined>(undefined);
  const [fitCheckStatus, setFitCheckStatus] = useState<FitCheckStatus>('none');
  const [skeletonStage, setSkeletonStage] = useState<'navbar' | 'search' | 'disclaimer' | null>(null);
  
  // Individual language states for progressive translation
  const [navbarLanguage, setNavbarLanguage] = useState<'en' | 'sv'>('en');
  const [searchLanguage, setSearchLanguage] = useState<'en' | 'sv'>('en');
  const [disclaimerLanguage, setDisclaimerLanguage] = useState<'en' | 'sv'>('en');
  
  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Upcoming plans modal state
  const [showUpcomingPlansModal, setShowUpcomingPlansModal] = useState(false);
  
  // Session ID for analytics tracking
  const [sessionId, setSessionId] = useState<string>('');
  const [messageNumber, setMessageNumber] = useState<number>(0); // Track message order in conversation
  const [chatStartTime, setChatStartTime] = useState<number | null>(null); // Track when chat started (for duration)
  const chatContainerRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<SearchInputRef>(null);

  // Load language preference from cookie on mount
  useEffect(() => {
    const savedLanguage = getLanguagePreference();
    // Set language based on saved preference (defaults to 'en' if not set)
    setLanguage(savedLanguage);
    setNavbarLanguage(savedLanguage);
    setSearchLanguage(savedLanguage);
    setDisclaimerLanguage(savedLanguage);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setWhoName(parseWhoParam(params.get('who')));
    setWhoListing(parseListingParam(params.get('listing')));
    setWhoRole(parseRoleParam(params.get('role')));
    // Old cache from before ?listing= and ?role=, keyed on the company only
    try {
      Object.keys(localStorage)
        .filter((key) => key.startsWith('who_profile_'))
        .forEach((key) => localStorage.removeItem(key));
    } catch {}
  }, []);

  // Lookup + logo preload; the card shows a loading state until both are done.
  // The server never stores the answer, so a new visitor always watches it
  // being written. Only this browser keeps it, so repeat visits are instant.
  useEffect(() => {
    if (!whoName && !whoListing) return;
    let cancelled = false;
    const cacheKey = `${WHO_PROFILE_CACHE_PREFIX}${[whoName, whoListing, whoRole].map((v) => (v ?? '').toLowerCase()).join('|')}`;
    if (!whoLookupRef.current) {
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (cached?.profile && Date.now() - cached.savedAt < WHO_PROFILE_MAX_AGE) {
          whoLookupRef.current = Promise.resolve(cached.profile as CompanyProfile);
        }
      } catch {}
    }
    whoLookupRef.current ??= fetchCompanyProfile({
      who: whoName ?? undefined,
      listing: whoListing ?? undefined,
      role: whoRole ?? undefined,
    })
      .then((profile) => new Promise<CompanyProfile>((resolve) => {
        if (!profile.logoUrl) return resolve(profile);
        const img = new Image();
        img.onload = () => resolve(profile);
        img.onerror = () => { setWhoLogoFailed(true); resolve(profile); };
        img.src = profile.logoUrl;
      }))
      .then((profile) => {
        if (profile.found) {
          try { localStorage.setItem(cacheKey, JSON.stringify({ profile, savedAt: Date.now() })); } catch {}
        }
        return profile;
      })
      .catch((error) => {
        console.warn('Company lookup failed:', error);
        return null;
      });
    whoLookupRef.current.then((profile) => {
      if (cancelled) return;
      if (profile) setWhoCompany(profile);
      setWhoReady(true);
    });
    return () => { cancelled = true; };
  }, [whoName, whoListing, whoRole]);

  // Keep the loading messages flowing until the lookup is really done
  useEffect(() => {
    if (!hasWhoCard || whoReady) return;
    const interval = setInterval(() => setWhoLoadingStep((step) => step + 1), WHO_LOADING_STEP_MS);
    return () => clearInterval(interval);
  }, [hasWhoCard, whoReady]);

  // Save language preference to cookie when it changes
  useEffect(() => {
    // Save preference whenever language changes
    saveLanguagePreference(language);
  }, [language]);

  // Translations
  const translations = {
    en: {
      home: "Home",
      portfolio: "Cases",
      comingSoon: "Coming soon",
      heroTitle: "The most talkative portfolio you will ever meet",
      heroSubtitle: "It's like talking to me, just without the calendar gymnastics.",
      title: "This is me",
      subtitle: "Currently UX Lead at Volvo Group",
      placeholder: "Ask me about UX, leadership or whatever you feel like",
      disclaimer: "Just like the real Max, my digital twin can also make mistakes.",
      // Coming Soon Modal
      comingSoonTitle: "Coming soon",
      comingSoonDescription: "Here's what I'm planning to improve in the future:",
      comingSoonClose: "Close",
      // Coming Soon Plans
      plan1Title: "More life-like Max",
      plan1Description: "Train the model on significantly more material about me and test it rigorously to create a more \"life-like\" Max",
      plan2Title: "Visual content in chat",
      plan2Description: "Build in support for displaying visual images and materials as responses in the chat",
      plan3Title: "Learning resources",
      plan3Description: "Describe how the website was built and provide support for people who want to learn how"
    },
    sv: {
      home: "Hem",
      portfolio: "Cases",
      comingSoon: "Kommer snart",
      heroTitle: "Den mest pratsamma portfolio du någonsin kommer att träffa",
      heroSubtitle: "Det är som att ta del av mina tankar om design och ledarskap, fast utan kalendargymnastiken.",
      title: "Det här är jag",
      subtitle: "För närvarande UX Lead på Volvo Group",
      placeholder: "Fråga mig om UX, ledarskap eller vad du vill",
      disclaimer: "Precis som den riktiga Max kan min digitala tvilling också göra misstag.",
      // Coming Soon Modal
      comingSoonTitle: "Kommer snart",
      comingSoonDescription: "Här är vad jag planerar att förbättra i framtiden:",
      comingSoonClose: "Stäng",
      // Coming Soon Plans
      plan1Title: "Mer livaktig Max",
      plan1Description: "Träna modellen på betydligt mer material om mig och testa rigoröst för att skapa en mer \"livaktig\" Max",
      plan2Title: "Visuellt innehåll i chatten",
      plan2Description: "Bygga in stöd för att visa bilder och material som svar i chatten",
      plan3Title: "Läranderesurser",
      plan3Description: "Beskriva hur webbplatsen byggdes och ge stöd till personer som vill lära sig hur"
    }
  };

  const t = translations[language];

  // Colors for inline styles, read from the design tokens (styles/globals.css)
  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    setSavedConversation(loadSavedConversation());
  }, []);

  // Save the conversation as it goes, errors are left out
  useEffect(() => {
    const toSave = messages.filter((m) => m.type !== 'error');
    if (!toSave.some((m) => m.type === 'user')) return;
    try {
      localStorage.setItem(SAVED_CONVERSATION_KEY, JSON.stringify({ messages: toSave, savedAt: Date.now(), visitorBrief, fitCheckStatus }));
    } catch {}
  }, [messages, visitorBrief, fitCheckStatus]);

  // The mobile menu only exists below md, close it if the window grows past that
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    const close = () => { if (desktop.matches) setIsMobileMenuOpen(false); };
    close();
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, [isMobileMenuOpen]);

  // Hidden helper for Max: forget the saved conversation
  const handleDeleteSavedConversation = () => {
    try { localStorage.removeItem(SAVED_CONVERSATION_KEY); } catch {}
    setSavedConversation(null);
  };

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
  }, []);

  // The jack starts moving in as soon as the page fades in; the signals start
  // when it's in (HeadJack reports it). Already plugged when coming back later.
  useEffect(() => {
    if (!pageVisible) return;
    const fadeDone = setTimeout(() => setPageFadeDone(true), 1500);
    return () => clearTimeout(fadeDone);
  }, [pageVisible]);

  useEffect(() => {
    if (!pageVisible) return;
    setJackPhase((phase) => (phase === 'waiting' ? 'plugging' : phase));
    // In case the jack never shows (the photo failed to load), start anyway
    const fallback = setTimeout(() => setJackPhase('plugged'), 4000);
    return () => clearTimeout(fallback);
  }, [pageVisible]);

  const handleContinueConversation = () => {
    if (!savedConversation || isLoading) return;
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    // The UI takes the language the conversation was in
    const lastAnswer = [...savedConversation.messages].reverse().find((m) => m.type === 'assistant');
    if (lastAnswer) {
      const conversationLanguage = /[åäöÅÄÖ]/.test(lastAnswer.content) ? 'sv' : 'en';
      setLanguage(conversationLanguage);
      setNavbarLanguage(conversationLanguage);
      setSearchLanguage(conversationLanguage);
      setDisclaimerLanguage(conversationLanguage);
      saveLanguagePreference(conversationLanguage);
    }
    setMessages(savedConversation.messages);
    setVisitorBrief(savedConversation.visitorBrief);
    rememberVisitorName(String(savedConversation.visitorBrief?.name ?? ''));
    setFitCheckStatus(savedConversation.fitCheckStatus ?? 'none');
    setMessageNumber(savedConversation.messages.length);
    setIsChatMode(true);
    setChatStartTime(Date.now());
    trackChatStarted(newSessionId, language, language);
  };

  const handleSubmit = async (overrideMessage?: string, runFitCheck = false) => {
    const userMessage = overrideMessage ?? question;
    if (!userMessage.trim() || isLoading) return;

    setQuestion('');
    
    // Generate session ID on first message (chat started)
    let currentSessionId = sessionId;
    if (!isChatMode) {
      currentSessionId = generateSessionId();
      setSessionId(currentSessionId);
      setIsChatMode(true);
        setChatStartTime(Date.now()); // Record chat start time
      trackChatStarted(currentSessionId, language, language); // ui_language and chat_language (same initially)
    }
    
    // Track user message in Google Analytics
    const nextMessageNumber = messageNumber + 1;
    setMessageNumber(nextMessageNumber);
    trackChatMessage(userMessage, currentSessionId, true, language, nextMessageNumber);
    
    // Add user message
    setMessages(prev => [...prev, { type: 'user', content: userMessage }]);

    // Make API call - backend will detect language
    setIsLoading(true);
    await performAPICall(userMessage, nextMessageNumber, runFitCheck);
  };

  const handleHandoff = (contact: { email: string; name: string; note: string }) =>
    sendHandoff({
      ...contact,
      who: whoName ?? undefined,
      listing: whoListing ?? undefined,
      role: whoRole ?? undefined,
      visitorBrief,
      fitCheck: [...messages].reverse().find((m) => m.fitCheck)?.fitCheck,
      transcript: messages
        .filter((m) => m.type !== 'error')
        .map((m) => ({ role: m.type === 'user' ? 'user' : 'assistant', content: entryToHistoryText(m) })),
    });

  const performAPICall = async (userMessage: string, userMessageNumber: number, runFitCheck = false) => {
    setIsLoading(true);

    try {
      // Build conversation history (include system messages as assistant messages so AI is context-aware)
      const conversationHistory: ChatMessage[] = messages
        .filter(m => m.type !== 'error') // Only exclude error messages
        .map(m => ({
          role: m.type === 'user' ? 'user' : 'assistant', // system and assistant both become 'assistant'
          content: entryToHistoryText(m),
        }));

      // The server never stores the company profile, so it goes with every
      // message. A message sent before the lookup is done waits for it.
      const companyProfile = (await whoLookupRef.current) ?? undefined;

      // Send current UI language so backend can make smart decision about switching
      const result = await sendChatMessage(
        userMessage,
        conversationHistory,
        undefined,
        language,
        whoName?.toLowerCase() === 'airon' ? 'airon' : undefined,
        whoName ?? undefined,
        { visitorBrief, fitCheckStatus, runFitCheck, companyProfile, role: whoRole ?? undefined }
      );
      if (result.visitorBrief) {
        setVisitorBrief(result.visitorBrief);
        rememberVisitorName(String(result.visitorBrief.name ?? ''));
      }
      if (result.fitCheckStatus) setFitCheckStatus(result.fitCheckStatus);
      
      // Check if backend detected 'other' language
      if (result.detectedLanguage === 'other') {
        setMessages(prev => [...prev, { type: 'assistant', content: result.message }]);
        setIsLoading(false);
        return;
      }
      
      // Only switch UI if backend says we should (full sentence in new language)
      if (result.shouldSwitchUI && result.detectedLanguage && result.detectedLanguage !== language) {
        
        // Start skeleton animation sequence
        setTimeout(() => {
          setSkeletonStage('navbar');
          
          setTimeout(() => {
            setNavbarLanguage(result.detectedLanguage as 'en' | 'sv');
            setSkeletonStage('search');
            
            setTimeout(() => {
              setSearchLanguage(result.detectedLanguage as 'en' | 'sv');
              setSkeletonStage('disclaimer');
              
              setTimeout(() => {
                setDisclaimerLanguage(result.detectedLanguage as 'en' | 'sv');
                setSkeletonStage(null);
                setLanguage(result.detectedLanguage as 'en' | 'sv');
                saveLanguagePreference(result.detectedLanguage as 'en' | 'sv');
              }, 800);
            }, 800);
          }, 800);
        }, 300);
      }
      
      // Detect if this is an "unknown" response
      const isUnknownResponse = detectUnknownResponse(result.message);
      
      // Track the AI response in Google Analytics (increment message number from user message)
      const aiMessageNumber = userMessageNumber + 1;
      setMessageNumber(aiMessageNumber);
      
      if (isUnknownResponse) {
        trackChatMessage(result.message, sessionId, false, language, aiMessageNumber, 'unknown');
      } else {
        trackChatMessage(result.message, sessionId, false, language, aiMessageNumber, 'success');
      }
      
      // Add AI message
      setMessages(prev => [...prev, {
        type: 'assistant',
        content: result.message,
        suggestions: result.suggestions,
        suggestionFooter: result.suggestionFooter,
        fitCheck: result.fitCheck,
        fitCheckOffered: result.fitCheckOffered,
      }]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      const lowerMessage = errorMessage.toLowerCase();
      
      // Check if it's a quota error (OpenAI quota exceeded)
      if (lowerMessage.includes('quota') && lowerMessage.includes('exceeded')) {
        const newCount = quotaErrorCount + 1;
        setQuotaErrorCount(newCount);
        
        // After 7th sarcastic message (10th total attempt): show infinite loading
        if (newCount > 10) {
          // Just leave loading spinner on forever - don't add any message or turn off loading
          return;
        }
        
        let errorMsg: string;
        const currentLang = language; // Use current language for error messages
        
        if (newCount === 1) {
          // First attempt: Always show the MAX pun (language-aware)
          errorMsg = currentLang === 'sv' 
            ? "Ser ut som att jag är bokstavligen MAXAD! 😅 (ser du vad jag gjorde där? 😉) Min API-kvot har nått sin gräns. Kom tillbaka imorgon när jag är fräsch, eller kontakta riktiga mig via [LinkedIn](https://www.linkedin.com/in/maxthunberg) eller [email](mailto:max@maxthunberg.com)."
            : "Looks like I'm literally MAXED out! 😅 (see what I did there? 😉) My API quota has hit its limit. Come back tomorrow when I'm fresh, or contact the real me via [LinkedIn](https://www.linkedin.com/in/maxthunberg) or [email](mailto:max@maxthunberg.com).";
        } else if (newCount <= 3) {
          // Attempts 2-3: show random funny messages
          const messages = QUOTA_EXCEEDED_MESSAGES[currentLang];
          errorMsg = messages[Math.floor(Math.random() * messages.length)];
        } else {
          // Attempts 4-10: show increasingly sarcastic messages
          const sarcasticMessages = SARCASTIC_QUOTA_MESSAGES[currentLang];
          const sarcasticIndex = Math.min(newCount - 4, sarcasticMessages.length - 1);
          errorMsg = sarcasticMessages[sarcasticIndex];
        }
        
        setMessages(prev => [...prev, { type: 'error', content: errorMsg }]);
        // Track quota error event
        trackChatError(sessionId, 'quota_exceeded', errorMsg);
      } else {
        setMessages(prev => [...prev, { type: 'error', content: errorMessage }]);
        // Track general error event
        const errorType = errorMessage.toLowerCase().includes('timeout') ? 'timeout' : 'other';
        trackChatError(sessionId, errorType, errorMessage);
      }
    } finally {
      // Only turn off loading if we're not in infinite loading mode
      if (quotaErrorCount <= 10) {
        setIsLoading(false);
        // Refocus the input after response is received
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 100);
      }
    }
  };

  const handleLinkedInClick = () => {
    window.open('https://www.linkedin.com/in/maxthunberg', '_blank');
  };

  const handlePortfolioClick = () => {
    window.open('https://maxthunberg.com', '_blank');
  };

  // Back to the start page right away: the conversation is saved and can be
  // picked up again from the "Continue the conversation" card
  const handleHomeClick = () => {
    if (isChatMode && messages.length > 0) {
      goToStartPage();
    }
  };

  const goToStartPage = () => {
    
    // Track chat end event before resetting
    if (sessionId && chatStartTime) {
      const durationSeconds = Math.floor((Date.now() - chatStartTime) / 1000);
      trackChatEnd(sessionId, messageNumber, durationSeconds);
    }
    
    // IMPORTANT: First ensure current language is saved to cookie before reading
    // This prevents race conditions where the language was just changed but cookie not yet saved
    saveLanguagePreference(language);
    
    setSavedConversation(loadSavedConversation());
    setMessages([]);
    setQuestion('');
    setIsChatMode(false);
    setQuotaErrorCount(0); // Reset quota error counter
    setIsLoading(false); // Reset loading state in case they were in infinite loading
    setSessionId(''); // Reset session ID for new chat
    setMessageNumber(0); // Reset message counter for new conversation
    setChatStartTime(null); // Reset chat start time
    setVisitorBrief(undefined);
    setFitCheckStatus('none');
    
    // KEEP language preference - language state should already be correct,
    // but we keep all individual language states in sync
    setNavbarLanguage(language);
    setSearchLanguage(language);
    setDisclaimerLanguage(language);
  };

  // Close modals on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showUpcomingPlansModal) {
          setShowUpcomingPlansModal(false);
        }
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showUpcomingPlansModal]);

  // Keep compatibility with older API responses that still include the
  // suggestion heading inside the message body. The card section owns that
  // heading now, so it must not be rendered twice.
  const getMessageContent = (content: string) => {
    const suggestionHeading = /Want to dig deeper\? Here's where to look:/i;
    const headingIndex = content.search(suggestionHeading);
    return headingIndex >= 0 ? content.slice(0, headingIndex).trim() : content;
  };

  // Answers come from the model, which can be steered by what visitors and
  // job listings say, so only plain web and mail links are ever rendered.
  // Anything else (javascript:, data: ...) is shown as text.
  const safeUrl = (url: string, allowMail = true): string | null => {
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (allowMail && /^mailto:/i.test(trimmed)) return trimmed;
    return null;
  };

  // Helper function to parse markdown-style links, images and **bold** in messages
  const parseMessageWithLinks = (content: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    // Create a combined pattern to find markdown images, markdown links, plain URLs and **bold**
    // Order matters: images MUST come before links (since images start with !)
    const combinedPattern = /(!\[([^\]]*)\]\(([^)]+)\))|(\[([^\]]+)\]\(([^)]+)\))|(https?:\/\/[^\s]+|mailto:[^\s]+)|(\*\*([^*\n]+?)\*\*)/g;
    let match;

    while ((match = combinedPattern.exec(content)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      
      // Check which type of match it is
      if (match[1]) {
        // Markdown image ![alt](url)
        const altText = match[2] || 'Image';
        const imageUrl = safeUrl(match[3], false);
        if (!imageUrl) {
          parts.push(altText);
        } else parts.push(
          <ChatImage key={match.index} src={imageUrl} alt={altText} />
        );
      } else if (match[4]) {
        // Markdown link [text](url)
        const linkText = match[5];
        const linkUrl = safeUrl(match[6]);
        if (!linkUrl) {
          parts.push(linkText);
        } else parts.push(
          <ChatLink
            key={match.index}
            href={linkUrl}
            target={linkUrl.startsWith('http') ? '_blank' : undefined}
            rel={linkUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            {linkText}
          </ChatLink>
        );
      } else if (match[7]) {
        // Plain URL
        const url = match[7];
        parts.push(
          <ChatLink
            key={match.index}
            href={url}
            target={url.startsWith('http') ? '_blank' : undefined}
            rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            {url}
          </ChatLink>
        );
      } else if (match[8]) {
        // Bold **text**, which can itself contain links
        parts.push(
          <strong key={match.index} className="font-semibold">
            {parseMessageWithLinks(match[9])}
          </strong>
        );
      }
      
      lastIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }
    
    return parts.length > 0 ? parts : content;
  };

  return (
    <div 
      className="relative flex min-h-screen flex-col bg-linear-to-b from-background-top to-background"
      data-name="Front Page"
    >
      {/* Everything fades in together once loaded. The hide rule is !important
          so it also wins over elements with their own opacity (the cables);
          the transition rule stays so removing it animates */}
      {!pageFadeDone && <style dangerouslySetInnerHTML={{ __html: `[data-name="Front Page"] > * { transition: opacity 1.4s ease; }` }} />}
      {!pageVisible && <style dangerouslySetInnerHTML={{ __html: `[data-name="Front Page"] > * { opacity: 0 !important; }` }} />}

      
      {/* Cables from the head in the hero photo */}
      {SHOW_HEAD_FILAMENTS && <LuminousFilaments anchorRef={heroImageRef} />}
      {/* Cable into the search field. With the filaments off it runs all the
          way from the head (route="all") */}
      {!isChatMode && (
        <HeadCable headRef={heroImageRef} fieldRef={heroSearchRef} route={SHOW_HEAD_FILAMENTS ? 'field' : 'all'} headX={JACK_TOP.x} headY={JACK_TOP.y} headAnchorRef={jackExitRef} started={SHOW_HEAD_FILAMENTS ? pageVisible : jackPlugged} />
      )}
      {isChatMode && (
        <HeadCable headRef={heroImageRef} fieldRef={chatSearchRef} route="chat" />
      )}

      <SkipLink />

      {/* Page content container - centered max-width wrapper */}
      <div className="flex flex-col h-screen items-center relative w-full">
        <div className="relative flex h-full w-full max-w-page flex-col" data-name="Page content">

          {/* Navbar - fixed at top, not part of hero centering */}
          <nav className="relative flex h-16 w-full shrink-0 items-center justify-between gap-8 px-3 md:px-4" data-name="Navbar" aria-label="Main navigation">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <NavBrand onClick={handleHomeClick} aria-label="Max Thunberg, go to home page">
                  Max Thunberg
                </NavBrand>
                <Badge variant="highlight" subtle size="md" data-name="Beta tag">{APP_VERSION} Beta</Badge>
              </div>
              {/* Desktop links - hidden on mobile */}
              <div className="hidden items-center gap-6 md:flex" data-name="Links">
                <NavLink onClick={handleHomeClick} aria-label="Go to home page" className="overflow-hidden">
                  <span className="relative">
                    {translations[navbarLanguage].home}
                    {skeletonStage === 'navbar' && <Shimmer />}
                  </span>
                </NavLink>
                <NavLink external onClick={handleLinkedInClick} aria-label="Visit LinkedIn profile">
                  LinkedIn
                </NavLink>
                <NavLink external onClick={handlePortfolioClick} aria-label="Visit portfolio website">
                  {translations[navbarLanguage].portfolio}
                </NavLink>
                <NavLink onClick={() => setShowUpcomingPlansModal(true)} aria-label="View coming soon features">
                  {translations[navbarLanguage].comingSoon}
                </NavLink>
              </div>
            </div>

            {/* Hamburger menu button - visible only on mobile */}
            <Button
              variant="ghost"
              size="icon-lg"
              onClick={() => setIsMobileMenuOpen(true)}
              className="opacity-80 hover:opacity-100 md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              <Menu />
            </Button>
          </nav>

          {/* CHAT MODE LAYOUT */}
          {isChatMode ? (
            <>
              {/* Chat Messages Container - scrollable, grows to fill space */}
              <AnimatePresence>
                <motion.div
                  ref={chatContainerRef}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: duration.slower, ease }}
                  className="custom-scrollbar relative ml-[calc(50%-50vw)] min-h-px w-screen min-w-px shrink-0 grow basis-0 overflow-x-clip overflow-y-auto pt-4"
                  data-name="Chat"
                  role="log"
                  aria-live="polite"
                  aria-atomic="false"
                  id="main-content"
                >
                  {/* Content keeps max width while the scrollbar sits at the screen edge */}
                  <div className="mx-auto flex w-full max-w-chat flex-col items-center gap-4 px-3 pb-10 md:px-4">
                  {messages.map((message, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: duration.slow, ease }}
                      className={`relative flex w-full flex-col gap-2.5 ${message.type === 'user' ? 'items-end' : 'items-start'}`}
                      data-name={message.type === 'user' ? 'Question Container' : 'Response container'}
                    >
                      {message.type === 'user' ? (
                        <MessageBubble from="user">{message.content}</MessageBubble>
                      ) : (
                        <MessageBubble from={message.type === 'error' ? 'error' : 'assistant'}>
                          {parseMessageWithLinks(getMessageContent(message.content))}
                        </MessageBubble>
                      )}
                      {message.suggestions && message.suggestions.length > 0 && (
                        <LinkCardGroup title="Want to dig deeper? Here's where to look:">
                            {message.suggestions.map((suggestion) => (
                              <LinkCard
                                key={suggestion.url}
                                href={safeUrl(suggestion.url) ?? undefined}
                                icon={suggestion.emoji}
                                title={suggestion.label}
                                description={suggestion.description}
                                meta={suggestion.domain}
                              />
                            ))}
                        </LinkCardGroup>
                      )}
                      {message.fitCheck && (
                        <FitCheckCard
                          fitCheck={message.fitCheck}
                          language={language}
                          onHandoff={handleHandoff}
                        />
                      )}
                      {message.fitCheckOffered && fitCheckStatus === 'offered' && index === messages.length - 1 && !isLoading && (
                        <QuickReply
                          onClick={() => handleSubmit(language === 'sv' ? 'Ja, kör en fit check! ✅' : "Yes, let's do the fit check! ✅", true)}
                        >
                          {language === 'sv' ? 'Ja, kör en fit check! ✅' : "Yes, let's do the fit check! ✅"}
                        </QuickReply>
                      )}
                      {message.suggestionFooter && (
                        <div className="max-w-120" data-name="Suggestion footer">
                          <Text className="whitespace-pre-wrap">
                            {parseMessageWithLinks(message.suggestionFooter)}
                          </Text>
                        </div>
                      )}
                    </motion.div>
                  ))}
                  
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="relative flex w-full flex-col items-start gap-2.5"
                      aria-label="Loading response"
                    >
                      <ThinkingStatus language={language} />
                    </motion.div>
                  )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Search input - fixed at bottom */}
              <div ref={chatSearchRef} className="relative mx-auto flex w-full max-w-chat shrink-0 flex-col items-start gap-2 px-3 pb-4 md:px-4" data-name="Search input">
                <SearchInput
                  ref={searchInputRef}
                  value={question}
                  onChange={setQuestion}
                  onSubmit={handleSubmit}
                  disabled={isLoading}
                  isLoading={isLoading}
                  showDisclaimer={isChatMode}
                  placeholder={translations[searchLanguage].placeholder}
                  disclaimerText={translations[disclaimerLanguage].disclaimer}
                  language={searchLanguage}
                  isChatMode={isChatMode}
                  showPlaceholderSkeleton={skeletonStage === 'search'}
                  showDisclaimerSkeleton={skeletonStage === 'disclaimer'}
                  showVoiceButton={true}
                />
              </div>
            </>
          ) : (
            /* HERO MODE LAYOUT */
            <div className="relative flex w-full flex-1 items-end px-3 md:px-4" data-name="Hero Section Wrapper">
              {/* Mobile background image - only visible on mobile screens */}
              <div 
                className="absolute inset-0 lg:hidden pointer-events-none flex items-end justify-center"
              >
                <img
                  src={imgMaxT13}
                  alt=""
                  className="max-h-[70vh] w-auto object-contain opacity-30"
                  style={{
                    objectPosition: 'center bottom'
                  }}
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

                  {/* Search input */}
                  <div ref={heroSearchRef} className="relative flex w-full max-w-hero shrink-0 flex-col items-start gap-2" data-name="Search input">
                    <SearchInput
                      ref={searchInputRef}
                      value={question}
                      onChange={setQuestion}
                      onSubmit={handleSubmit}
                      disabled={isLoading}
                      isLoading={isLoading}
                      showDisclaimer={isChatMode}
                      placeholder={translations[searchLanguage].placeholder}
                      disclaimerText={translations[disclaimerLanguage].disclaimer}
                      language={searchLanguage}
                      isChatMode={isChatMode}
                      showPlaceholderSkeleton={skeletonStage === 'search'}
                      showDisclaimerSkeleton={skeletonStage === 'disclaimer'}
                      showVoiceButton={true}
                    />
                    {(hasWhoCard || savedConversation) && (
                      <div className="flex w-full flex-wrap gap-3 pt-2" data-name="Prompt suggestions">
                        {hasWhoCard && (
                        <PromptCard
                          onClick={() => handleSubmit(`Why should ${whoDisplayName} hire me?`)}
                          disabled={isLoading}
                          aria-busy={!whoReady}
                          title={<>Why should {whoDisplayName} hire me?</>}
                          icon={
                            <AnimatePresence mode="wait" initial={false}>
                              {!whoReady ? (
                                <motion.span
                                  key="loading"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: [0.45, 1, 0.45] }}
                                  // Exit needs its own transition, the infinite pulse would otherwise block the swap to the logo
                                  exit={{ opacity: 0, scale: 0.8, transition: { duration: duration.base } }}
                                  transition={{ opacity: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } }}
                                  className="absolute inset-0 flex items-center justify-center rounded-md bg-white/[0.12] text-sm font-semibold text-muted-foreground"
                                  aria-hidden="true"
                                >
                                  {(whoName ?? '?').charAt(0).toUpperCase()}
                                </motion.span>
                              ) : whoCompany?.logoUrl && !whoLogoFailed ? (
                                <motion.img
                                  key="logo"
                                  src={whoCompany.logoUrl}
                                  alt=""
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: duration.slow, ease }}
                                  className="h-8 w-8 rounded-md bg-white object-contain p-0.75"
                                  onError={() => setWhoLogoFailed(true)}
                                />
                              ) : (
                                <motion.span
                                  key="fallback"
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="text-lg leading-none"
                                  aria-hidden="true"
                                >
                                  🤔
                                </motion.span>
                              )}
                            </AnimatePresence>
                          }
                          description={
                            <span className="relative block h-4.5 overflow-hidden">
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                  key={whoReady ? 'ready' : `step-${whoLoadingStep}`}
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -6 }}
                                  transition={{ duration: 0.25 }}
                                  className="block whitespace-nowrap"
                                >
                                  {whoReady
                                    ? <>Quick pitch, portfolio &amp; CV</>
                                    : whoLoadingMessage(whoName ?? 'the company', !!whoListing, whoLoadingStep)}
                                </motion.span>
                              </AnimatePresence>
                            </span>
                          }
                        >
                          {/* Progress bar: keeps creeping towards 95% (~45% at 6s, ~65% at 10s,
                              ~85% at 20s) so it never stalls, then completes when the lookup is done */}
                          <motion.span
                            className="absolute bottom-0 left-0 h-0.5 bg-primary"
                            initial={{ width: '0%', opacity: 1 }}
                            animate={whoReady ? { width: '100%', opacity: 0 } : { width: '95%', opacity: 1 }}
                            transition={whoReady
                              ? { width: { duration: duration.slow }, opacity: { duration: 0.4, delay: duration.slow } }
                              : { width: { duration: 60, ease: (t: number) => 1 - Math.pow(1 - t, 6) } }}
                            aria-hidden="true"
                          />
                        </PromptCard>
                        )}
                        {savedConversation && (
                          // Right-click (or long press) offers to forget the saved conversation
                          <ContextMenu>
                            <ContextMenuTrigger asChild disabled={isLoading}>
                              <PromptCard
                                onClick={handleContinueConversation}
                                disabled={isLoading}
                                icon={<PromptCardIcon>💬</PromptCardIcon>}
                                title={language === 'sv' ? 'Fortsätt konversationen' : 'Continue the conversation'}
                                description={
                                  <span className="block max-w-65 truncate">
                                    “{[...savedConversation.messages].reverse().find((m) => m.type === 'user')?.content}”
                                  </span>
                                }
                              />
                            </ContextMenuTrigger>
                            <ContextMenuContent>
                              <ContextMenuItem variant="destructive" onSelect={handleDeleteSavedConversation}>
                                {language === 'sv' ? '🗑️ Ta bort konversationen' : '🗑️ Delete conversation'}
                              </ContextMenuItem>
                            </ContextMenuContent>
                          </ContextMenu>
                        )}
                      </div>
                    )}
                  </div>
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
                    <div ref={heroImageRef} className="relative shrink-0" data-name="Image">
                      <img 
                        alt="Max Thunberg, UX Lead" 
                        className="h-[701px] w-[526px] object-cover pointer-events-none transition-opacity duration-1000" // ds-allow: the photo fades in slowly on purpose
                        style={{ opacity: photoLoaded ? 1 : 0 }}
                        onLoad={() => setPhotoLoaded(true)}
                        fetchPriority="high"
                        loading="eager"
                        src={imgMaxT13} 
                      />
                      {/* Metal jack the cable comes out of, when the cable runs from the head */}
                      {!SHOW_HEAD_FILAMENTS && photoLoaded && <HeadJack phase={jackPhase} onPlugged={() => setJackPhase('plugged')} exitRef={jackExitRef} />}
                      {/* Eyes glow like the cables */}
                      {SHOW_EYE_GLOW && <EyeGlow />}
                    </div>

                    {/* Name and title, the swoosh points at the photo */}
                    <PhotoCaption title={t.title} subtitle={t.subtitle} className="absolute bottom-8 -left-[255px]" />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Plans Modal */}
      <Dialog open={showUpcomingPlansModal} onOpenChange={setShowUpcomingPlansModal}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{t.comingSoonTitle}</DialogTitle>
            <DialogDescription>{t.comingSoonDescription}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <FeatureItem icon={<Brain />} title={t.plan1Title} description={t.plan1Description} />
            <FeatureItem icon={<ImageIcon />} title={t.plan2Title} description={t.plan2Description} />
            <FeatureItem icon={<BookOpen />} title={t.plan3Title} description={t.plan3Description} />
          </div>
          <div className="flex justify-end">
            <DialogClose asChild>
              <Button variant="secondary">{t.comingSoonClose}</Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      {/* Mobile Menu - Fullscreen */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent fullScreen aria-describedby={undefined}>
          <div className="flex h-16 items-center justify-between px-3">
            <SheetTitle className="text-base font-semibold">Max Thunberg</SheetTitle>
            <SheetClose asChild>
              <Button variant="ghost" size="icon-lg" className="opacity-80 hover:opacity-100" aria-label="Close navigation menu">
                <X />
              </Button>
            </SheetClose>
          </div>
          <nav className="flex flex-col gap-2 px-3 py-8" aria-label="Mobile navigation">
            <MenuItem onClick={() => { handleHomeClick(); setIsMobileMenuOpen(false); }}>
              {translations[navbarLanguage].home}
            </MenuItem>
            <MenuItem external onClick={() => { handleLinkedInClick(); setIsMobileMenuOpen(false); }}>
              LinkedIn
            </MenuItem>
            <MenuItem external onClick={() => { handlePortfolioClick(); setIsMobileMenuOpen(false); }}>
              {translations[navbarLanguage].portfolio}
            </MenuItem>
            <MenuItem onClick={() => { setIsMobileMenuOpen(false); setShowUpcomingPlansModal(true); }}>
              {translations[navbarLanguage].comingSoon}
            </MenuItem>
          </nav>
        </SheetContent>
      </Sheet>

      {/* Cookie Consent */}
      <CookieConsent language={language} />

    </div>
  );
}
