import { motion, AnimatePresence } from 'framer-motion';
import { PromptCard, PromptCardIcon } from '@/design-system/chat/prompt-card';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/design-system/ui/context-menu';
import { duration, ease } from '@/design-system/motion';
import type { Language, SavedConversation } from '@/utils/conversation';
import { whoLoadingMessage } from '@/utils/who-params';

type WhoPromptCardProps = {
  // The company as shown, the official name once the lookup has found it
  displayName: string;
  // The company as written in ?who=, for the loading messages
  whoName: string | null;
  hasListing: boolean;
  ready: boolean;
  loadingStep: number;
  logoUrl?: string;
  logoFailed: boolean;
  onLogoError: () => void;
  disabled: boolean;
  onClick: () => void;
};

// "Why should <company> hire me?" for ?who= and ?listing= links. Shows the
// lookup's progress until the pitch and logo are ready.
export function WhoPromptCard({ displayName, whoName, hasListing, ready, loadingStep, logoUrl, logoFailed, onLogoError, disabled, onClick }: WhoPromptCardProps) {
  return (
    <PromptCard
      onClick={onClick}
      disabled={disabled}
      aria-busy={!ready}
      title={<>Why should {displayName} hire me?</>}
      icon={
        <AnimatePresence mode="wait" initial={false}>
          {!ready ? (
            <motion.span
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.45, 1, 0.45] }}
              // Exit needs its own transition, the infinite pulse would otherwise block the swap to the logo
              exit={{ opacity: 0, scale: 0.8, transition: { duration: duration.base } }}
              transition={{ opacity: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } }}
              className="absolute inset-0 flex items-center justify-center rounded-md bg-foreground/[0.12] text-sm font-semibold text-muted-foreground"
              aria-hidden="true"
            >
              {(whoName ?? '?').charAt(0).toUpperCase()}
            </motion.span>
          ) : logoUrl && !logoFailed ? (
            <motion.img
              key="logo"
              src={logoUrl}
              alt=""
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: duration.slow, ease }}
              className="h-8 w-8 rounded-md bg-white object-contain p-0.75"
              onError={onLogoError}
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
        <span className="relative block h-4 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={ready ? 'ready' : `step-${loadingStep}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="block whitespace-nowrap"
            >
              {ready
                ? <>Quick pitch, portfolio &amp; CV</>
                : whoLoadingMessage(whoName ?? 'the company', hasListing, loadingStep)}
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
        animate={ready ? { width: '100%', opacity: 0 } : { width: '95%', opacity: 1 }}
        transition={ready
          ? { width: { duration: duration.slow }, opacity: { duration: 0.4, delay: duration.slow } }
          : { width: { duration: 60, ease: (t: number) => 1 - Math.pow(1 - t, 6) } }}
        aria-hidden="true"
      />
    </PromptCard>
  );
}

type ContinueConversationCardProps = {
  conversation: SavedConversation;
  language: Language;
  disabled: boolean;
  onContinue: () => void;
  onDelete: () => void;
};

// Picks up the conversation saved in this browser
export function ContinueConversationCard({ conversation, language, disabled, onContinue, onDelete }: ContinueConversationCardProps) {
  return (
    // Right-click (or long press) offers to forget the saved conversation
    <ContextMenu>
      <ContextMenuTrigger asChild disabled={disabled}>
        <PromptCard
          // Takes the room left beside the "Why should … hire me?" card, up to
          // its own width, and shortens the quote; below 220px it wraps under it
          className="flex-1 max-w-max"
          onClick={onContinue}
          disabled={disabled}
          icon={<PromptCardIcon>💬</PromptCardIcon>}
          title={language === 'sv' ? 'Fortsätt konversationen' : 'Continue the conversation'}
          description={
            <span className="block max-w-65 truncate">
              “{[...conversation.messages].reverse().find((m) => m.type === 'user')?.content}”
            </span>
          }
        />
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem variant="destructive" onSelect={onDelete}>
          {language === 'sv' ? '🗑️ Ta bort konversationen' : '🗑️ Delete conversation'}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
