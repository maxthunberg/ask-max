import type { WhoRole } from './chat-api';

// ?who=<company> shows a "Why should <company> hire me?" prompt card.
// Returns a cleaned, display-cased company name, or null if missing/invalid.
export function parseWhoParam(raw: string | null): string | null {
  const cleaned = (raw ?? '').replace(/[^\p{L}\p{N} &.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!cleaned) return null;
  // Keep the visitor's own casing (e.g. "IKEA"), but capitalize all-lowercase names
  return cleaned === cleaned.toLowerCase()
    ? cleaned.replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase())
    : cleaned;
}

// ?listing=<url> is the job listing, ?role=designer|lead the kind of role.
// The server validates the URL, this only drops obvious junk.
export function parseListingParam(raw: string | null): string | null {
  const url = (raw ?? '').trim();
  return /^https?:\/\/\S+$/i.test(url) ? url.slice(0, 500) : null;
}

export function parseRoleParam(raw: string | null): WhoRole | null {
  const role = (raw ?? '').trim().toLowerCase();
  return role === 'designer' || role === 'lead' ? role : null;
}

// Loading messages for the ?who= lookup (research, logo and pitch, roughly 5-10s,
// runs on every visit). Shown in order, then the stalling ones loop until the lookup is done.
export const WHO_LOADING_STEP_MS = 1800;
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
export function whoLoadingMessage(who: string, hasListing: boolean, step: number): string {
  const messages = WHO_LOADING_MESSAGES(who, hasListing);
  return step < messages.length
    ? messages[step]
    : WHO_STALLING_MESSAGES[(step - messages.length) % WHO_STALLING_MESSAGES.length];
}
