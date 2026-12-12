import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// Translucent so a field works on the page and inside cards.
const fieldBase =
  "w-full rounded-md border border-input bg-input-background px-3 text-sm text-foreground transition-colors duration-base placeholder:text-subtle-foreground hover:bg-foreground/[0.08] focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          fieldBase,
          "flex h-10 py-2 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input, fieldBase }
