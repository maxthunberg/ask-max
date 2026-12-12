import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// A ready-made question to start or continue a conversation, shown under the
// prompt field. Anything extra (like a progress bar) goes in children.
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
        "relative flex min-w-[220px] max-w-full items-center gap-3 overflow-hidden rounded-xl bg-foreground/5 px-4 py-3 text-left transition-colors duration-base hover:bg-foreground/10 active:bg-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        className
      )}
      {...props}
    >
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">{icon}</span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold text-foreground">{title}</span>
        {description && <span className="relative block text-xs text-muted-foreground">{description}</span>}
      </span>
      {children}
    </button>
  )
)
PromptCard.displayName = "PromptCard"

// The square behind an emoji or letter in a prompt card
function PromptCardIcon({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex h-8 w-8 items-center justify-center rounded-md bg-foreground/[0.12] text-lg leading-none", className)}
      {...props}
    />
  )
}

export { PromptCard, PromptCardIcon }
