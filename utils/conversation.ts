import type { ChatSuggestion, FitCheck, FitCheckStatus, VisitorBrief } from './chat-api';

export type Language = 'en' | 'sv';

// One bubble in the chat, with what the server sent along with it
export type ChatEntry = {
  type: 'user' | 'assistant' | 'error' | 'system';
  content: string;
  suggestions?: ChatSuggestion[];
  suggestionFooter?: string;
  fitCheck?: FitCheck;
  fitCheckOffered?: boolean;
  // A2UI messages that came with the answer, replayed when the conversation is picked up again
  a2ui?: unknown[];
};

export type SavedConversation = { messages: ChatEntry[]; savedAt: number; visitorBrief?: VisitorBrief; fitCheckStatus?: FitCheckStatus };

// The last conversation is kept in localStorage so a visitor can pick it up
// again from the hero ("Continue the conversation")
const SAVED_CONVERSATION_KEY = 'askmax-conversation';
const SAVED_CONVERSATION_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

export function loadSavedConversation(): SavedConversation | null {
  try {
    const saved: SavedConversation = JSON.parse(localStorage.getItem(SAVED_CONVERSATION_KEY) || 'null');
    if (!saved?.messages?.some((m) => m.type === 'user')) return null;
    if (Date.now() - saved.savedAt > SAVED_CONVERSATION_MAX_AGE) return null;
    return saved;
  } catch {
    return null;
  }
}

// Errors are left out, and nothing is saved until the visitor has asked something
export function saveConversation(messages: ChatEntry[], visitorBrief?: VisitorBrief, fitCheckStatus?: FitCheckStatus) {
  const toSave = messages.filter((m) => m.type !== 'error');
  if (!toSave.some((m) => m.type === 'user')) return;
  try {
    localStorage.setItem(SAVED_CONVERSATION_KEY, JSON.stringify({ messages: toSave, savedAt: Date.now(), visitorBrief, fitCheckStatus }));
  } catch {}
}

export function deleteSavedConversation() {
  try { localStorage.removeItem(SAVED_CONVERSATION_KEY); } catch {}
}

// The fit check is shown as a card, the model gets it back as text
export function entryToHistoryText(entry: ChatEntry): string {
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

// The visitor's reply when they say yes to a fit check
export const fitCheckReply = (language: Language) =>
  language === 'sv' ? 'Ja, kör en fit check! ✅' : "Yes, let's do the fit check! ✅";

// Swedish if the text has å, ä or ö (how the server tells too)
export const looksSwedish = (text: string) => /[åäöÅÄÖ]/.test(text);
