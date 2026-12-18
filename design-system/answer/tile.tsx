import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// One small fact in a grid of them, like a bento box: an emoji or a photo, a
// label and a short value. With onClick it's a button, like a question the
// visitor can ask about it.

export function Tile({
  label,
  value,
  emoji,
  image,
  onClick,
  className,
}: {
  /** What it is, like "Favorite food" */
  label: string
  /** The fact, like "Pasta, any kind" */
  value?: string
  emoji?: string
  /** A photo fills the top of the tile */
  image?: { src: string; alt: string }
  onClick?: () => void
  className?: string
}) {
  const body = (
    <>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.src} alt={image.alt} loading="lazy" referrerPolicy="no-referrer" className="h-28 w-full rounded-md object-cover object-top" />
      ) : (
        emoji && <span className="text-2xl" aria-hidden="true">{emoji}</span>
      )}
      <span className="flex flex-col gap-0.5">
        <span className="text-xs text-muted-foreground">{label}</span>
        {value && <span className="text-sm font-semibold text-heading">{value}</span>}
      </span>
    </>
  )
  const frame = "flex h-full w-full flex-col items-start gap-2 rounded-lg border border-border bg-card p-3 text-left"
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={cn(frame, "transition-colors duration-base hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      {body}
    </button>
  ) : (
    <div className={cn(frame, className)}>{body}</div>
  )
}
