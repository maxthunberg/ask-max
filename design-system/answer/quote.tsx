import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// What someone who has worked with Max says about him, with their name and
// role. Only real quotes, given with permission.

export function Quote({ text, author, role, className }: { text: string; author: string; role?: string; className?: string }) {
  return (
    <figure className={cn("flex w-full max-w-120 flex-col gap-3 rounded-lg border border-border bg-card p-4", className)}>
      <blockquote className="border-l-2 border-primary pl-3 text-base text-body">“{text}”</blockquote>
      <figcaption className="flex flex-col">
        <span className="text-sm font-semibold text-heading">{author}</span>
        {role && <span className="text-xs text-muted-foreground">{role}</span>}
      </figcaption>
    </figure>
  )
}
