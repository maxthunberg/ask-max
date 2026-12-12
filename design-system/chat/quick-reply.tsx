import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// A reply the visitor can send with one tap, like "Yes, let's do the fit check".
const QuickReply = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className={cn(
        "rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors duration-base hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
)
QuickReply.displayName = "QuickReply"

export { QuickReply }
