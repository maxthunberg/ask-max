import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// First stop for keyboard users: hidden until focused, then jumps past the
// navigation to the main content.
export function SkipLink({ href = "#main-content", className, children = "Skip to main content", ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={href}
      className={cn(
        "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-(--z-banner) focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-foreground",
        className
      )}
      {...props}
    >
      {children}
    </a>
  )
}
