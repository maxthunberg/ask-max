import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// Things in order over time, like roles in a career or the phases of a
// project: a dot and a line down the side, when (meta), what (title) and
// one sentence. Oldest or first at the top.

export interface TimelineItem {
  title: string
  /** When, like "2021–2024" or "Phase 1" */
  meta?: string
  description?: string
}

export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cn("flex w-full flex-col", className)}>
      {items.map((item, i) => (
        <li key={i} className="group flex gap-3">
          <div className="flex flex-col items-center" aria-hidden="true">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" />
            <span className="mt-1 w-px flex-1 bg-border group-last:hidden" />
          </div>
          <div className="flex flex-col gap-0.5 pb-5 group-last:pb-0">
            {item.meta && <p className="text-xs text-muted-foreground">{item.meta}</p>}
            <p className="text-base font-medium text-heading">{item.title}</p>
            {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
