import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/design-system/lib/utils"

// One message in the conversation. The visitor's own messages get a bubble,
// Digital Max answers in plain text, errors get a red frame. Running text is
// the body color (gray-20); emphasis is bold and foreground so it stands out.
const chatMessageVariants = cva(
  "relative max-w-[480px] whitespace-pre-wrap text-base leading-6 text-body [&_b]:font-bold [&_b]:text-foreground [&_strong]:font-bold [&_strong]:text-foreground",
  {
    variants: {
      from: {
        user: "rounded-lg border border-border bg-foreground/5 px-4 py-3",
        assistant: "",
        error: "rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-foreground",
      },
    },
    defaultVariants: { from: "assistant" },
  }
)

export interface ChatMessageProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chatMessageVariants> {}

const ChatMessage = React.forwardRef<HTMLDivElement, ChatMessageProps>(
  ({ className, from, ...props }, ref) => (
    <div
      ref={ref}
      role={from === "error" ? "alert" : undefined}
      data-name={from === "user" ? "User query" : "Response"}
      className={cn(chatMessageVariants({ from }), className)}
      {...props}
    />
  )
)
ChatMessage.displayName = "ChatMessage"

// Inline link inside a message
const ChatLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
  ({ className, ...props }, ref) => (
    <a
      ref={ref}
      className={cn(
        "rounded-sm underline transition-colors hover:text-highlight focus:text-highlight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
)
ChatLink.displayName = "ChatLink"

export { ChatMessage, ChatLink, chatMessageVariants }

// Image inside an answer. Hides itself if it fails to load.
const ChatImage = React.forwardRef<HTMLImageElement, React.ImgHTMLAttributes<HTMLImageElement>>(
  ({ className, alt = "", onError, ...props }, ref) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      alt={alt}
      loading="lazy"
      className={cn("my-3 w-full max-w-[400px] rounded-md border border-border", className)}
      onError={(e) => { e.currentTarget.style.display = "none"; onError?.(e) }}
      {...props}
    />
  )
)
ChatImage.displayName = "ChatImage"

export { ChatImage }
