// Google Analytics events for the chat (GA4, exported to BigQuery).
//
// Only sent after the visitor accepts cookies. Chat texts are scrubbed of
// personal data before they leave the browser: emails, phone numbers,
// personal ID numbers, links and the visitor's name are replaced with
// placeholders like [email] and [name].
//
// Events:
// - chat_started: chat_id, ui_language, chat_language
// - chat_message: chat_id, sender ("user" | "assistant"), message_text,
//   chat_language, message_number, response_type (assistant only)
// - chat_end: chat_id, messages_total, duration_seconds
// - chat_error: chat_id, error_type, error_message
// - ui_feedback: chat_id, ui_pattern, ui_components, helpful

declare global {
  interface Window {
    gtag?: (command: string, eventName: string, params?: Record<string, unknown>) => void;
    dataLayer?: unknown[];
  }
}

function sendEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
}

// ===========================================
// SCRUBBING PERSONAL DATA
// ===========================================

// Names the visitor has given, from the server's visitor brief. Kept so the
// assistant's answers ("Nice to meet you, Anna!") are scrubbed too.
const knownNames = new Set<string>();

export function rememberVisitorName(name: string | undefined | null) {
  if (typeof name !== 'string') return;
  for (const part of name.split(/\s+/)) {
    if (part.length >= 2) knownNames.add(part);
  }
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "jag heter Anna", "my name is Anna Svensson": the name is remembered and
// scrubbed everywhere after this
const NAME_INTRODUCTION =
  /(?<![\p{L}])(jag heter|heter jag|mitt namn är|my name is|call me|kalla mig)\s+([\p{L}][\p{L}'-]+)/giu;
// "I'm Anna", "I am Anna Svensson": capitalised words only, so "I'm curious"
// is left alone. Only scrubbed here, not remembered, since it can also be
// "I'm Swedish".
const SELF_INTRODUCTION = /(?<![\p{L}])(I'm|I am)\s+(\p{Lu}[\p{L}'-]+)(\s+\p{Lu}[\p{L}'-]+)?/gu;

export function scrubPersonalData(text: string): string {
  let scrubbed = text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]')
    .replace(/\b(https?:\/\/|www\.)\S+/gi, '[link]')
    .replace(/\b(19|20)?\d{6}[-+]?\d{4}\b/g, '[id]')
    .replace(/(\+\d{1,3}[\s-]?)?\(?\d{2,4}\)?([\s-]?\d{2,4}){2,4}\b/g, (match) =>
      match.replace(/\D/g, '').length >= 7 ? '[phone]' : match
    );

  scrubbed = scrubbed
    .replace(NAME_INTRODUCTION, (_match, intro: string, first: string) => {
      rememberVisitorName(first);
      return `${intro} [name]`;
    })
    .replace(SELF_INTRODUCTION, (_match, intro: string) => `${intro} [name]`)
    // A capitalised word right after a scrubbed name is the surname
    .replace(/\[name\]\s+(\p{Lu}[\p{L}'-]+)/gu, (_match, last: string) => {
      rememberVisitorName(last);
      return '[name]';
    });

  for (const name of knownNames) {
    scrubbed = scrubbed.replace(new RegExp(`(?<![\\p{L}])${escapeRegExp(name)}(?![\\p{L}])`, 'giu'), '[name]');
  }
  return scrubbed;
}

// ===========================================
// EVENTS
// ===========================================

export function generateSessionId(): string {
  return `chat_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

export function trackChatMessage(
  messageText: string,
  sessionId: string,
  isUser: boolean,
  language: 'en' | 'sv',
  messageNumber: number,
  responseType?: 'success' | 'unknown' | 'error'
) {
  sendEvent('chat_message', {
    chat_id: sessionId,
    sender: isUser ? 'user' : 'assistant',
    message_text: scrubPersonalData(messageText),
    chat_language: language,
    message_number: messageNumber,
    ...(responseType ? { response_type: responseType } : {}),
  });
}

export function trackChatStarted(sessionId: string, uiLanguage: 'en' | 'sv', chatLanguage: 'en' | 'sv') {
  sendEvent('chat_started', {
    event_category: 'engagement',
    event_label: 'User started a chat conversation',
    chat_id: sessionId,
    ui_language: uiLanguage,
    chat_language: chatLanguage,
  });
}

export function trackChatEnd(sessionId: string, messagesTotal: number, durationSeconds: number) {
  sendEvent('chat_end', {
    event_category: 'engagement',
    event_label: 'User ended a chat conversation',
    chat_id: sessionId,
    messages_total: messagesTotal,
    duration_seconds: durationSeconds,
  });
}

export function trackChatError(sessionId: string, errorType: 'quota_exceeded' | 'timeout' | 'other', errorMessage: string) {
  sendEvent('chat_error', {
    event_category: 'error',
    event_label: 'Chat error occurred',
    chat_id: sessionId,
    error_type: errorType,
    error_message: errorMessage,
  });
}

/**
 * "Was this helpful?" under UI Digital Max built: which pattern and which
 * components, and the answer. Never what the UI said.
 */
export function trackUiFeedback(sessionId: string, pattern: string, components: string[], helpful: boolean) {
  sendEvent('ui_feedback', {
    event_category: 'engagement',
    chat_id: sessionId,
    ui_pattern: pattern,
    ui_components: [...new Set(components)].sort().join(',').slice(0, 100),
    helpful,
  });
}

/**
 * Whether the answer says Digital Max doesn't know, tracked as response_type
 * "unknown" so gaps in the knowledge base show up in the data
 */
export function detectUnknownResponse(response: string): boolean {
  const lowerResponse = response.toLowerCase();
  const patterns = [
    // Swedish
    'har jag inte i min',
    'kan inte svara på det',
    'har inte den informationen',
    'vet inte',
    'har inte tillgång till',
    'kan tyvärr inte',
    'inte baserat på materialet',
    'inte i materialet',
    'inte i min kunskapsbas',
    'inte tränad på',
    // English
    "don't have that in my",
    "can't answer that",
    "don't have that information",
    "don't know",
    "don't have access to",
    "unfortunately can't",
    'not based on the material',
    'not in the material',
    'not in my knowledge base',
    'not trained on',
    "i'm not able to answer",
    'outside my knowledge',
  ];
  return patterns.some((pattern) => lowerResponse.includes(pattern));
}
