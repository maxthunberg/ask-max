import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// A ready-made question to start or continue a conversation, shown under the
// prompt field. Anything extra (like a progress bar) goes in children. Its
// surfaces come from the gray scale, like the secondary button: card, muted
// on hover, pressed while pressed.
export interface PromptCardProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  icon: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
}

const PromptCard = React.forwardRef<HTMLButtonElement, PromptCardProps>(
  ({ className, icon, title, description, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className={cn(
        "relative flex min-w-[220px] max-w-full items-center gap-3 overflow-hidden rounded-xl bg-card pl-4 pr-5 py-3 text-left transition-colors duration-base hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        className
      )}
      {...props}
    >
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">{icon}</span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold text-heading">{title}</span>
        {description && <span className="relative block text-xs text-muted-foreground">{description}</span>}
      </span>
      {children}
    </button>
  )
)
PromptCard.displayName = "PromptCard"

// The square behind an emoji or letter in a prompt card: the page color
// (gray-97 in dark mode, gray-3 in light), so it stands out on the card and
// on its hover, like the icons in link cards
function PromptCardIcon({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex h-8 w-8 items-center justify-center rounded-md bg-background text-lg leading-none", className)}
      {...props}
    />
  )
}

export { PromptCard, PromptCardIcon }
