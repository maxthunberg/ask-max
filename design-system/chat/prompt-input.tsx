"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"

import { cn } from "@/design-system/lib/utils"
import { Button } from "@/design-system/ui/button"

// The field you talk to Digital Max in. Grows with the text up to 200px,
// Enter sends and Shift+Enter makes a new line. Extra buttons (like voice
// input) go in `actions`, before the send button.

export interface PromptInputProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange" | "onSubmit"> {
  value: string
  onValueChange: (value: string) => void
  onSubmit: () => void
  /** Shows a spinner in the send button and blocks sending */
  loading?: boolean
  /** Buttons before the send button, like voice input */
  actions?: React.ReactNode
  /** Drawn over the text line, like a loading shimmer */
  overlay?: React.ReactNode
  submitLabel?: string
  submitRef?: React.Ref<HTMLButtonElement>
  containerClassName?: string
}

// The site's send arrow
function SendArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12H20M20 12L14 6M20 12L14 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  )
}

const PromptInput = React.forwardRef<HTMLTextAreaElement, PromptInputProps>(
  (
    {
      value,
      onValueChange,
      onSubmit,
      loading = false,
      disabled,
      actions,
      overlay,
      submitLabel = "Send message",
      submitRef,
      className,
      containerClassName,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const textareaRef = React.useRef<HTMLTextAreaElement>(null)
    React.useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement)

    // Grow with the content
    React.useEffect(() => {
      const el = textareaRef.current
      if (!el) return
      el.style.height = "auto"
      el.style.height = el.scrollHeight + "px"
    }, [value])

    const canSend = !loading && !disabled && value.trim().length > 0

    return (
      <div
        role="search"
        data-name="Prompt input"
        // Clicking anywhere in the field focuses the text, also the space
        // around the text line. Not the buttons, and not while selecting text
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("textarea, button, a")) return
          if (window.getSelection()?.toString()) return
          textareaRef.current?.focus()
        }}
        className={cn(
          "group relative flex w-full cursor-text items-end gap-2 rounded-lg bg-card py-2 pl-3 pr-2 transition-colors duration-base focus-within:bg-field-focus [&:not(:focus-within)]:hover:bg-muted",
          containerClassName
        )}
      >
        {/* Border as an overlay so it never changes the layout */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-lg border border-border transition-colors duration-base group-focus-within:border-foreground"
        />
        <div className="flex min-w-0 flex-1 py-2">
          <div className="relative flex flex-1 items-center">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              disabled={disabled}
              onChange={(e) => onValueChange(e.target.value)}
              onKeyDown={(e) => {
                onKeyDown?.(e)
                if (e.defaultPrevented) return
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  if (canSend) onSubmit()
                }
              }}
              className={cn(
                "min-h-6 max-h-[200px] flex-1 resize-none overflow-hidden border-none bg-transparent text-base leading-6 text-foreground outline-none placeholder:text-muted-foreground/70",
                className
              )}
              {...props}
            />
            {overlay}
          </div>
        </div>
        {actions}
        <Button
          ref={submitRef}
          type="button"
          size="icon"
          disabled={!canSend}
          aria-label={submitLabel}
          onClick={(e) => {
            e.stopPropagation()
            onSubmit()
          }}
          className="relative shrink-0 [&_svg]:size-6"
          data-name="Send"
        >
          {loading ? <Loader2 className="animate-spin" /> : <SendArrow />}
        </Button>
      </div>
    )
  }
)
PromptInput.displayName = "PromptInput"

export { PromptInput }
