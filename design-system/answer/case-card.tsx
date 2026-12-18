import * as React from "react"
import { ExternalLink } from "lucide-react"

import { cn } from "@/design-system/lib/utils"

// A portfolio case: its cover, the name, who it was for and one sentence on
// why it's worth a look. The whole card opens the case in a new tab. Without
// a cover the emoji stands in.

export function CaseCard({
  title,
  company,
  description,
  href,
  image,
  emoji,
  className,
}: {
  title: string
  /** Client or context, like "Skyltmax" */
  company?: string
  description?: string
  href: string
  image?: { src: string; alt: string }
  emoji?: string
  className?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex w-full max-w-120 gap-3 overflow-hidden rounded-lg border border-border bg-card p-3 transition-colors duration-base hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <span className="flex h-24 w-18 shrink-0 items-center justify-center overflow-hidden rounded-md bg-background text-3xl">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.src} alt={image.alt} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true">{emoji}</span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 py-0.5">
        <span className="flex items-start justify-between gap-2">
          <span className="text-sm font-semibold text-heading">{title}</span>
          <ExternalLink className="mt-0.5 size-3.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </span>
        {company && <span className="text-xs text-subtle-foreground">{company}</span>}
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </span>
    </a>
  )
}
