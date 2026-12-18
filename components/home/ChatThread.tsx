import { useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createdSurfaceIds, SurfaceView, type Surface, type Surfaces, type SurfaceViewProps } from '@/design-system/a2ui';
import { A2uiHostProvider } from '@/design-system/a2ui/host';
import { HelpfulPrompt } from '@/design-system/chat/helpful-prompt';
import { ChatMessage as MessageBubble } from '@/design-system/chat/chat-message';
import { LinkCard, LinkCardGroup } from '@/design-system/chat/link-card';
import { QuickReply } from '@/design-system/chat/quick-reply';
import { safeUrl } from '@/design-system/lib/safe-url';
import { Card } from '@/design-system/ui/card';
import { Text } from '@/design-system/ui/typography';
import { duration, ease } from '@/design-system/motion';
import type { FitCheckStatus } from '@/utils/chat-api';
import { fitCheckReply as fitCheckReplyIn, type ChatEntry, type Language } from '@/utils/conversation';
import { FitCheckCard } from '../FitCheckCard';
import { HandoffForm, type HandoffContact } from '../HandoffForm';
import { ThinkingStatus } from '../ThinkingStatus';
import { useAgentUiHost } from './useAgentUiHost';
import { MessageContent, stripSuggestionHeading } from './MessageContent';

type ChatThreadProps = {
  messages: ChatEntry[];
  isLoading: boolean;
  language: Language;
  fitCheckStatus: FitCheckStatus;
  // The visitor said yes to the fit check, with the reply shown as their message
  onFitCheck: (reply: string) => void;
  onHandoff: (contact: HandoffContact) => Promise<void>;
  // UI the agent sent (A2UI), each surface shown under the answer that created it
  surfaces: Surfaces;
  surfaceProps: (surfaceId: string) => Omit<SurfaceViewProps, 'surface'>;
  // The surface whose "contact Max" was tapped: the hand-off form goes under it
  contactSurface: string | null;
  onCloseContact: () => void;
  // The visitor answered "Was this helpful?" under UI the agent built
  onUiFeedback: (surface: Surface, helpful: boolean) => void;
};

const CONTACT_INTRO = {
  en: "I'll pass on our conversation, so the real me doesn't start from zero.",
  sv: 'Jag skickar vidare vårt samtal, så att riktiga jag inte börjar från noll.',
};

// The conversation: answers with their link cards, fit check and the offer to
// do one, and the thinking indicator while an answer is on its way
export function ChatThread({ messages, isLoading, language, fitCheckStatus, onFitCheck, onHandoff, surfaces, surfaceProps, contactSurface, onCloseContact, onUiFeedback }: ChatThreadProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Which answer each surface belongs to: the last one that created it
  const surfaceHome = useMemo(() => {
    const home: Record<string, number> = {};
    messages.forEach((message, index) => {
      for (const id of createdSurfaceIds(message.a2ui ?? [])) home[id] = index;
    });
    return home;
  }, [messages]);
  const fitCheckReply = fitCheckReplyIn(language);
  // What the agent's UI may use from the page: language, polls, the site's color
  const host = useAgentUiHost(language);

  // Scroll to the newest message
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <AnimatePresence>
      <motion.div
        ref={containerRef}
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
                <MessageContent text={stripSuggestionHeading(message.content)} />
              </MessageBubble>
            )}
            {Object.values(surfaces)
              .filter((surface) => surfaceHome[surface.surfaceId] === index)
              .map((surface) => (
                <div key={surface.surfaceId} className="flex w-full flex-col gap-2.5">
                  <A2uiHostProvider value={host}>
                    <SurfaceView surface={surface} className="w-full" {...surfaceProps(surface.surfaceId)} />
                  </A2uiHostProvider>
                  {/* Only UI the agent built itself has a pattern; link cards and the like don't ask */}
                  {typeof surface.metadata?.pattern === 'string' && (
                    <HelpfulPrompt language={language} onAnswer={(helpful) => onUiFeedback(surface, helpful)} />
                  )}
                  {contactSurface === surface.surfaceId && (
                    <Card className="w-full max-w-120 p-4">
                      <HandoffForm language={language} intro={CONTACT_INTRO[language]} onHandoff={onHandoff} onCancel={onCloseContact} />
                    </Card>
                  )}
                </div>
              ))}
            {message.suggestions && message.suggestions.length > 0 && (
              <LinkCardGroup title="Want to dig deeper? Here's where to look:">
                  {message.suggestions.map((suggestion) => (
                    <LinkCard
                      key={suggestion.url}
                      href={safeUrl(suggestion.url, { http: true }) ?? undefined}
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
                onHandoff={onHandoff}
              />
            )}
            {message.fitCheckOffered && fitCheckStatus === 'offered' && index === messages.length - 1 && !isLoading && (
              <QuickReply
                onClick={() => onFitCheck(fitCheckReply)}
              >
                {fitCheckReply}
              </QuickReply>
            )}
            {message.suggestionFooter && (
              <div className="max-w-120" data-name="Suggestion footer">
                <Text className="whitespace-pre-wrap">
                  <MessageContent text={message.suggestionFooter} />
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
  );
}
