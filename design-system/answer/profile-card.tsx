import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// Someone, or something, with a name: a photo or an emoji, the name and a line
// or two about them. Max, or his rabbits.

export function ProfileCard({
  name,
  description,
  image,
  emoji,
  className,
}: {
  name: string
  description?: string
  image?: { src: string; alt: string }
  /** Instead of a photo */
  emoji?: string
  className?: string
}) {
  return (
    <div className={cn("flex w-full min-w-56 flex-1 items-center gap-3 rounded-lg border border-border bg-card p-3", className)}>
      <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background text-3xl">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.src} alt={image.alt} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover object-top" />
        ) : (
          <span aria-hidden="true">{emoji || name.slice(0, 1)}</span>
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base font-semibold text-heading">{name}</span>
        {description && <span className="text-sm text-muted-foreground">{description}</span>}
      </span>
    </div>
  )
}
