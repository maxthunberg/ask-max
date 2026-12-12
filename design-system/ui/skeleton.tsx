import * as React from "react"

import { cn } from "@/design-system/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-foreground/10", className)}
      {...props}
    />
  )
}

export { Skeleton }

// A sweep in the primary color across text that is being swapped, like when the language
// changes. Covers its positioned parent and plays once.
function Shimmer({ className, style, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 rounded-xs", className)}
      style={{
        background: "linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--color-primary) 60%, transparent) 50%, transparent 100%)",
        animation: "shimmer 1s ease-in-out",
        ...style,
      }}
      {...props}
    />
  )
}

export { Shimmer }
