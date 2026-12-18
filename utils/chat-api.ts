import { projectId, publicAnonKey } from './supabase/info';
import { rendererCapabilities } from '@/design-system/a2ui/use-a2ui';
import type { VisitorAction } from '@/design-system/a2ui/actions';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatSuggestion {
  label: string;
  description: string; // Why the visitor should look at the link
  url: string;
  emoji?: string; // Icon shown on the card
  domain?: string; // Where the link goes, shown next to the label
}

// What Digital Max remembers about the visitor. Kept in the browser and sent
// with every message, the server updates it
export type VisitorBrief = Record<string, unknown>;

export type FitCheckStatus = 'none' | 'offered' | 'done';

export interface FitCheck {
  intro: string;
  matches: string[]; // Where Max fits
  risks: string[]; // Where Max might not be the right person
  unknowns: string[]; // Still unclear
  question: string; // Follow-up about the most important unknown
}

export interface ChatOptions {
  visitorBrief?: VisitorBrief;
  fitCheckStatus?: FitCheckStatus;
  runFitCheck?: boolean; // Visitor clicked "do the fit check"
  companyProfile?: CompanyProfile; // From fetchCompanyProfile, sent back since the server never stores it
  role?: WhoRole;
  // Digital Max may build UI in its answers itself (A2UI)
  agentUi?: boolean;
  // The message came from a tap in that UI: a reply, or a form with its fields
  a2uiAction?: VisitorAction;
}

export interface ChatResponse {
  message: string;
  visitorBrief?: VisitorBrief;
  fitCheckStatus?: FitCheckStatus;
  fitCheckOffered?: boolean; // This answer offers a fit check
  fitCheck?: FitCheck;
  suggestions?: ChatSuggestion[]; // Link cards shown under the answer
  suggestionFooter?: string; // Closing text shown after the suggestion cards
  sources: string[];
  detectedLanguage?: 'en' | 'sv' | 'other'; // Language detected from user's message
  shouldSwitchUI?: boolean; // Whether UI should switch language
  // A2UI messages: UI the agent wants shown with this answer. Untrusted, the
  // renderer checks every message (design-system/a2ui)
  a2ui?: unknown[];
}

/**
 * Send a chat message to the Ask Max API
 */
export async function sendChatMessage(
  message: string,
  conversationHistory: ChatMessage[] = [],
  userLanguage?: 'en' | 'sv',
  currentUILanguage?: 'en' | 'sv',
  audience?: 'airon',
  who?: string, // Company from ?who=, enables the fixed "Why should X hire you?" answer
  options: ChatOptions = {}
): Promise<ChatResponse> {
  // Tracking is done in components/home/useChat.ts via utils/analytics.ts
  
  const response = await fetch(
    `https://${projectId}.supabase.co/functions/v1/make-server-2b0a7158/chat`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        conversationHistory,
        userLanguage,
        currentUILanguage,
        audience,
        who,
        ...options,
        // Tells the server this site can draw A2UI, and with which catalog
        ...rendererCapabilities,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    
    // Check if it's a quota exceeded error with a custom message
    if (error.error === 'QUOTA_EXCEEDED' && error.message) {
      throw new Error(error.message);
    }
    
    const errorMessage = error.details || error.error || 'Failed to send message';
    console.error('API Error:', error);
    throw new Error(errorMessage);
  }

  const data = await response.json();
  // At most 50 A2UI messages per answer, anything that isn't a list is dropped
  data.a2ui = Array.isArray(data.a2ui) && data.a2ui.length > 0 ? data.a2ui.slice(0, 50) : undefined;
  
  // Tracking is done in components/home/useChat.ts via utils/analytics.ts
  
  return data;
}


// ?role= on the link: a hands-on designer role or a lead role
export type WhoRole = 'designer' | 'lead';

export interface WhoParams {
  who?: string; // ?who=, company name or domain
  listing?: string; // ?listing=, URL to the job listing
  role?: WhoRole;
}

// The server's profile also holds the prompt texts (pitch, link cards, listing
// summary), kept as is and sent back with each chat message
export interface CompanyProfile {
  found: boolean;
  name?: string;
  domain?: string;
  logoUrl?: string;
  listing?: { title?: string; company?: string };
  [key: string]: unknown;
}

/**
 * Look up the company, job listing and role. Runs a web search server side on
 * every call, the server stores nothing.
 */
export async function fetchCompanyProfile({ who, listing, role }: WhoParams): Promise<CompanyProfile> {
  const params = new URLSearchParams();
  if (who) params.set('who', who);
  if (listing) params.set('listing', listing);
  if (role) params.set('role', role);
  const response = await fetch(
    `https://${projectId}.supabase.co/functions/v1/make-server-2b0a7158/company?${params}`,
    { headers: { 'Authorization': `Bearer ${publicAnonKey}` }, cache: 'no-store' }
  );
  if (!response.ok) return { found: false };
  return response.json();
}

export interface HandoffRequest {
  email: string;
  name?: string;
  note?: string;
  who?: string;
  listing?: string;
  role?: WhoRole;
  visitorBrief?: VisitorBrief;
  fitCheck?: FitCheck;
  transcript: ChatMessage[];
}

/**
 * Send the conversation to the real Max by email
 */
export async function sendHandoff(request: HandoffRequest): Promise<void> {
  const response = await fetch(
    `https://${projectId}.supabase.co/functions/v1/make-server-2b0a7158/handoff`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    }
  );
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'SEND_FAILED' }));
    throw new Error(error.error || 'SEND_FAILED');
  }
}

// Polls in Digital Max's UI (design-system/a2ui/library.ts): votes per option
export type PollCounts = Record<string, number>;

const pollUrl = () => `https://${projectId}.supabase.co/functions/v1/make-server-2b0a7158/poll`;

export async function fetchPollCounts(pollId: string): Promise<PollCounts> {
  const response = await fetch(`${pollUrl()}?id=${encodeURIComponent(pollId)}`, {
    headers: { 'Authorization': `Bearer ${publicAnonKey}` },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('POLL_FAILED');
  return (await response.json()).counts ?? {};
}

/** Votes, and returns the counts after the vote */
export async function votePoll(pollId: string, option: string): Promise<PollCounts> {
  const response = await fetch(pollUrl(), {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${publicAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pollId, option }),
  });
  if (!response.ok) throw new Error('VOTE_FAILED');
  return (await response.json()).counts ?? {};
}
