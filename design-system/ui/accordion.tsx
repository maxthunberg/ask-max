import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/design-system/lib/utils"

// Sections that open and close in place, for details that would crowd the
// page. Built on <details>, so it works with the keyboard and screen readers
// without any script, and opening one never asks anyone anything.

export function Accordion({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex w-full flex-col divide-y divide-border overflow-hidden rounded-lg border border-border bg-card", className)}>
      {children}
    </div>
  )
}

export function AccordionItem({
  title,
  children,
  defaultOpen = false,
  className,
}: {
  title: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
  className?: string
}) {
  return (
    <details className={cn("group", className)} open={defaultOpen || undefined}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-heading transition-colors duration-base hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-base group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-4 pb-4 pt-1 text-sm text-body">{children}</div>
    </details>
  )
}
