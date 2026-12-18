import { useEffect, useState } from 'react';
import { sendChatMessage, sendHandoff, type ChatMessage, type FitCheckStatus, type VisitorBrief } from '@/utils/chat-api';
import { detectUnknownResponse, generateSessionId, rememberVisitorName, trackChatEnd, trackChatError, trackChatMessage, trackChatStarted, trackUiFeedback } from '@/utils/analytics';
import { deleteSavedConversation, entryToHistoryText, fitCheckReply, loadSavedConversation, looksSwedish, saveConversation, type ChatEntry, type SavedConversation } from '@/utils/conversation';
import { quotaMessage } from '@/utils/quota-messages';
import { submitMessage, submittedFields, useA2ui, type Outgoing, type Surface, type VisitorAction } from '@/design-system/a2ui';
import type { SiteLanguage } from './useSiteLanguage';
import type { WhoProfile } from './useWhoProfile';

type UseChatOptions = {
  lang: SiteLanguage;
  who: WhoProfile;
  // Back to the input once an answer is in
  focusInput: () => void;
};

// The conversation with Digital Max: what's been said, sending to the server,
// the saved conversation in this browser and analytics
export function useChat({ lang, who, focusInput }: UseChatOptions) {
  const { language } = lang;
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatMode, setIsChatMode] = useState(false);
  // Quota errors in a row, the replies get more sarcastic each time
  const [quotaErrorCount, setQuotaErrorCount] = useState(0);
  const [savedConversation, setSavedConversation] = useState<SavedConversation | null>(null);
  // What Digital Max has learned about the visitor, updated by the server
  const [visitorBrief, setVisitorBrief] = useState<VisitorBrief | undefined>(undefined);
  const [fitCheckStatus, setFitCheckStatus] = useState<FitCheckStatus>('none');
  // Analytics: the session, message order and when the chat started (for duration)
  const [sessionId, setSessionId] = useState('');
  const [messageNumber, setMessageNumber] = useState(0);
  const [chatStartTime, setChatStartTime] = useState<number | null>(null);
  // UI the agent sent with its answers (A2UI), and what the visitor does in
  // it (design-system/a2ui/actions.ts). The surface whose "contact Max" was
  // tapped shows the hand-off form under it.
  const [contactSurface, setContactSurface] = useState<string | null>(null);
  const a2ui = useA2ui({ send: (out) => agentAction(out) });

  useEffect(() => {
    setSavedConversation(loadSavedConversation());
  }, []);

  // Save the conversation as it goes, errors are left out
  useEffect(() => {
    saveConversation(messages, visitorBrief, fitCheckStatus);
  }, [messages, visitorBrief, fitCheckStatus]);

  // Hidden helper for Max: forget the saved conversation
  const deleteSaved = () => {
    deleteSavedConversation();
    setSavedConversation(null);
  };

  const continueConversation = () => {
    if (!savedConversation || isLoading) return;
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    // The UI takes the language the conversation was in
    const lastAnswer = [...savedConversation.messages].reverse().find((m) => m.type === 'assistant');
    if (lastAnswer) lang.setAll(looksSwedish(lastAnswer.content) ? 'sv' : 'en');
    setMessages(savedConversation.messages);
    // The agent's UI is rebuilt by replaying its messages in order
    a2ui.reset();
    for (const entry of savedConversation.messages) if (entry.a2ui) a2ui.receive(entry.a2ui);
    setVisitorBrief(savedConversation.visitorBrief);
    rememberVisitorName(String(savedConversation.visitorBrief?.name ?? ''));
    setFitCheckStatus(savedConversation.fitCheckStatus ?? 'none');
    setMessageNumber(savedConversation.messages.length);
    setIsChatMode(true);
    setChatStartTime(Date.now());
    trackChatStarted(newSessionId, language, language);
  };

  // A tap in the agent's UI. reply and submit become the visitor's next
  // message; contactMax and fitCheck the site does itself. Anything else, and
  // the renderer's own error reports, stay here.
  const agentAction = (out: Outgoing) => {
    if (!('action' in out.message)) {
      console.warn('A2UI:', out.message.error.message);
      return;
    }
    const { name, context, userMessage, surfaceId } = out.message.action;
    if (name === 'reply' && userMessage?.trim()) {
      submit(userMessage, false, { name: 'reply' });
    } else if (name === 'submit') {
      const fields = submittedFields(context);
      const text = submitMessage(userMessage, fields);
      if (fields.length) submit(text, false, { name: 'submit', fields });
    } else if (name === 'contactMax') {
      setContactSurface(surfaceId);
    } else if (name === 'fitCheck') {
      submit(fitCheckReply(language), true);
    }
  };

  // runFitCheck: the visitor said yes to the fit check. action: the message
  // came from a tap in the agent's UI
  const submit = async (overrideMessage?: string, runFitCheck = false, action?: VisitorAction) => {
    const userMessage = overrideMessage ?? question;
    if (!userMessage.trim() || isLoading) return;

    setQuestion('');

    // A new session when the chat starts
    let currentSessionId = sessionId;
    if (!isChatMode) {
      currentSessionId = generateSessionId();
      setSessionId(currentSessionId);
      setIsChatMode(true);
      setChatStartTime(Date.now());
      trackChatStarted(currentSessionId, language, language); // ui_language and chat_language (same initially)
    }

    const nextMessageNumber = messageNumber + 1;
    setMessageNumber(nextMessageNumber);
    trackChatMessage(userMessage, currentSessionId, true, language, nextMessageNumber);

    setMessages((prev) => [...prev, { type: 'user', content: userMessage }]);
    setIsLoading(true);
    await askServer(userMessage, currentSessionId, nextMessageNumber, runFitCheck, action);
  };

  const askServer = async (userMessage: string, currentSessionId: string, userMessageNumber: number, runFitCheck: boolean, action?: VisitorAction) => {
    // From the 11th quota error in a row it just keeps loading, as the last
    // sarcastic message promised
    let keepLoading = false;

    try {
      // The model sees everything said so far except errors, fit checks as text
      const conversationHistory: ChatMessage[] = messages
        .filter((m) => m.type !== 'error')
        .map((m) => ({
          role: m.type === 'user' ? 'user' : 'assistant',
          content: entryToHistoryText(m),
        }));

      // The server never stores the company profile, so it goes with every
      // message. A message sent before the lookup is done waits for it.
      const companyProfile = (await who.lookup()) ?? undefined;

      // The current UI language goes along, the server decides whether to switch
      const result = await sendChatMessage(
        userMessage,
        conversationHistory,
        undefined,
        language,
        who.name?.toLowerCase() === 'airon' ? 'airon' : undefined,
        who.name ?? undefined,
        {
          visitorBrief, fitCheckStatus, runFitCheck, companyProfile, role: who.role ?? undefined,
          // Digital Max may build UI in its answers (A2UI)
          agentUi: true,
          a2uiAction: action,
        }
      );
      if (result.visitorBrief) {
        setVisitorBrief(result.visitorBrief);
        rememberVisitorName(String(result.visitorBrief.name ?? ''));
      }
      if (result.fitCheckStatus) setFitCheckStatus(result.fitCheckStatus);

      // A language other than English or Swedish: the answer explains that
      if (result.detectedLanguage === 'other') {
        setMessages((prev) => [...prev, { type: 'assistant', content: result.message }]);
        return;
      }

      // Only when the visitor wrote whole sentences in the other language
      if (result.shouldSwitchUI && result.detectedLanguage && result.detectedLanguage !== language) {
        lang.translateTo(result.detectedLanguage);
      }

      const aiMessageNumber = userMessageNumber + 1;
      setMessageNumber(aiMessageNumber);
      trackChatMessage(result.message, currentSessionId, false, language, aiMessageNumber, detectUnknownResponse(result.message) ? 'unknown' : 'success');

      if (result.a2ui) a2ui.receive(result.a2ui);
      setMessages((prev) => [...prev, {
        type: 'assistant',
        content: result.message,
        suggestions: result.suggestions,
        suggestionFooter: result.suggestionFooter,
        fitCheck: result.fitCheck,
        fitCheckOffered: result.fitCheckOffered,
        a2ui: result.a2ui,
      }]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      const lowerMessage = errorMessage.toLowerCase();

      // The OpenAI quota has run out
      if (lowerMessage.includes('quota') && lowerMessage.includes('exceeded')) {
        const newCount = quotaErrorCount + 1;
        setQuotaErrorCount(newCount);
        const quotaReply = quotaMessage(newCount, language);
        if (quotaReply === null) {
          keepLoading = true;
          return;
        }
        setMessages((prev) => [...prev, { type: 'error', content: quotaReply }]);
        trackChatError(currentSessionId, 'quota_exceeded', quotaReply);
      } else {
        setMessages((prev) => [...prev, { type: 'error', content: errorMessage }]);
        trackChatError(currentSessionId, lowerMessage.includes('timeout') ? 'timeout' : 'other', errorMessage);
      }
    } finally {
      if (!keepLoading) {
        setIsLoading(false);
        setTimeout(focusInput, 100);
      }
    }
  };

  // The contact form in the fit check card: sends Max the conversation
  const handoff = (contact: { email: string; name: string; note: string }) =>
    sendHandoff({
      ...contact,
      who: who.name ?? undefined,
      listing: who.listing ?? undefined,
      role: who.role ?? undefined,
      visitorBrief,
      fitCheck: [...messages].reverse().find((m) => m.fitCheck)?.fitCheck,
      transcript: messages
        .filter((m) => m.type !== 'error')
        .map((m) => ({ role: m.type === 'user' ? 'user' : 'assistant', content: entryToHistoryText(m) })),
    });

  // Back to the start page right away: the conversation is saved and can be
  // picked up again from the "Continue the conversation" card
  const goHome = () => {
    if (!isChatMode || messages.length === 0) return;

    if (sessionId && chatStartTime) {
      trackChatEnd(sessionId, messageNumber, Math.floor((Date.now() - chatStartTime) / 1000));
    }

    setSavedConversation(loadSavedConversation());
    setMessages([]);
    setQuestion('');
    setIsChatMode(false);
    setQuotaErrorCount(0);
    setIsLoading(false); // In case it was loading forever after the quota errors
    setSessionId('');
    setMessageNumber(0);
    setChatStartTime(null);
    setVisitorBrief(undefined);
    setFitCheckStatus('none');
    setContactSurface(null);
    a2ui.reset();
    // A translation may have been under way, the whole page takes the current language
    lang.setAll(language);
  };

  return {
    question, setQuestion, messages, isLoading, isChatMode, savedConversation, fitCheckStatus,
    surfaces: a2ui.surfaces, surfaceProps: a2ui.viewProps, contactSurface, closeContact: () => setContactSurface(null),
    submit, continueConversation, deleteSaved, handoff, goHome,
    // Which pattern and components, and whether it helped: never what it said
    uiFeedback: (surface: Surface, helpful: boolean) =>
      trackUiFeedback(sessionId, String(surface.metadata?.pattern ?? 'unknown'), Object.values(surface.components).map((c) => c.component), helpful),
  };
}
