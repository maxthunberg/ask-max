"use client"

import * as React from "react"
import { ChevronsLeftRight } from "lucide-react"

import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// Two images of the same thing, before and after, on top of each other. A
// handle wipes between them: drag it, or use the arrow keys (it's a range
// input underneath, so it works with a keyboard and a screen reader). Tall
// page captures are cut off at the bottom, so the wipe stays in view.

export type BeforeAfterSide = { src: string; alt: string; label?: string }

export function BeforeAfter({
  before,
  after,
  language,
  className,
}: {
  before: BeforeAfterSide
  after: BeforeAfterSide
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  const [split, setSplit] = React.useState(50)
  return (
    <figure className={cn("flex w-full max-w-120 flex-col gap-2", className)}>
      <div className="relative overflow-hidden rounded-lg border border-border bg-card">
        {/* After fills the box; before lies on top, cut off at the handle */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={after.src} alt={after.alt} loading="lazy" referrerPolicy="no-referrer" className="block h-auto max-h-120 w-full object-cover object-top" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={before.src}
          alt={before.alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-top"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        />
        <span className="absolute left-2 top-2 rounded-sm bg-dialog/90 px-2 py-0.5 text-xs font-semibold text-foreground">
          {before.label ?? t.before}
        </span>
        <span className="absolute right-2 top-2 rounded-sm bg-dialog/90 px-2 py-0.5 text-xs font-semibold text-foreground">
          {after.label ?? t.after}
        </span>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-heading" style={{ left: `${split}%` }}>
          <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-heading text-background">
            <ChevronsLeftRight className="size-4" />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label={t.compare}
          aria-valuetext={`${before.label ?? t.before} ${split}%, ${after.label ?? t.after} ${100 - split}%`}
          className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
        {/* The focus ring for the invisible input */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-lg peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-inset" />
      </div>
      <figcaption className="text-xs text-subtle-foreground">{t.compare}</figcaption>
    </figure>
  )
}
