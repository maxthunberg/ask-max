import { useEffect, useRef, useState } from 'react';
import { fetchCompanyProfile, type CompanyProfile, type WhoRole } from '@/utils/chat-api';
import { parseListingParam, parseRoleParam, parseWhoParam, WHO_LOADING_STEP_MS } from '@/utils/who-params';

// The ?who= profile is kept in this browser only, per company + listing + role
const WHO_PROFILE_CACHE_PREFIX = 'askmax-who-profile:';
const WHO_PROFILE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

// ?who=<company>, ?listing=<url> and ?role=designer|lead: the company profile
// and pitch behind the "Why should <company> hire me?" card
export function useWhoProfile() {
  const [name, setName] = useState<string | null>(null);
  const [listing, setListing] = useState<string | null>(null);
  const [role, setRole] = useState<WhoRole | null>(null);
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  // The lookup runs once per visit, the chat waits for it before sending
  const lookupRef = useRef<Promise<CompanyProfile | null> | null>(null);
  const hasCard = !!(name || listing);
  // Official name from the lookup (e.g. ?who=volvocars.com -> Volvo Cars). A
  // listing link without ?who= reads "Why should you hire me?" until it's known.
  const displayName = (company?.found && company.name) || name || 'you';

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setName(parseWhoParam(params.get('who')));
    setListing(parseListingParam(params.get('listing')));
    setRole(parseRoleParam(params.get('role')));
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
    if (!name && !listing) return;
    let cancelled = false;
    const cacheKey = `${WHO_PROFILE_CACHE_PREFIX}${[name, listing, role].map((v) => (v ?? '').toLowerCase()).join('|')}`;
    if (!lookupRef.current) {
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (cached?.profile && Date.now() - cached.savedAt < WHO_PROFILE_MAX_AGE) {
          lookupRef.current = Promise.resolve(cached.profile as CompanyProfile);
        }
      } catch {}
    }
    lookupRef.current ??= fetchCompanyProfile({
      who: name ?? undefined,
      listing: listing ?? undefined,
      role: role ?? undefined,
    })
      .then((profile) => new Promise<CompanyProfile>((resolve) => {
        if (!profile.logoUrl) return resolve(profile);
        const img = new Image();
        img.onload = () => resolve(profile);
        img.onerror = () => { setLogoFailed(true); resolve(profile); };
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
    lookupRef.current.then((profile) => {
      if (cancelled) return;
      if (profile) setCompany(profile);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [name, listing, role]);

  // Keep the loading messages flowing until the lookup is really done
  useEffect(() => {
    if (!hasCard || ready) return;
    const interval = setInterval(() => setLoadingStep((step) => step + 1), WHO_LOADING_STEP_MS);
    return () => clearInterval(interval);
  }, [hasCard, ready]);

  return {
    name, listing, role, company, displayName, hasCard, ready, loadingStep, logoFailed,
    markLogoFailed: () => setLogoFailed(true),
    // The profile once the lookup is done, null without one. A chat message
    // sent before that waits for it.
    lookup: (): Promise<CompanyProfile | null> => lookupRef.current ?? Promise.resolve(null),
  };
}

export type WhoProfile = ReturnType<typeof useWhoProfile>;
