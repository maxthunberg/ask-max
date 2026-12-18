"use client"

import * as React from "react"

import { Checkbox } from "@/design-system/ui/checkbox"
import { Label } from "@/design-system/ui/label"
import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// Things to tick off, with how many are done. Controlled (checked and
// onCheckedChange) when the ticks need to go somewhere, otherwise it keeps
// them itself.

export function Checklist({
  title,
  items,
  checked: controlled,
  onCheckedChange,
  language,
  id = "checklist",
  className,
}: {
  title?: string
  items: string[]
  /** The ticked items, by their text */
  checked?: string[]
  onCheckedChange?: (checked: string[]) => void
  language?: AnswerLanguage
  /** Unique on the page, for the label and box pairs */
  id?: string
  className?: string
}) {
  const t = stringsFor(language)
  const [own, setOwn] = React.useState<string[]>([])
  const checked = controlled ?? own
  const set = (next: string[]) => {
    if (!controlled) setOwn(next)
    onCheckedChange?.(next)
  }
  const done = items.filter((item) => checked.includes(item)).length
  return (
    <fieldset className={cn("flex w-full max-w-sm flex-col gap-3", className)}>
      {/* A legend has to be the fieldset's first child, so the count sits in it */}
      <legend className="mb-3 flex w-full items-baseline justify-between gap-3">
        {title && <span className="text-sm font-semibold text-heading">{title}</span>}
        <span className="ml-auto text-xs tabular-nums text-muted-foreground" aria-live="polite">{t.done(done, items.length)}</span>
      </legend>
      <div className="h-1 overflow-hidden rounded-full bg-primary/20" aria-hidden="true">
        <div className="h-full rounded-full bg-primary transition-[width] duration-base ease-standard" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item, i) => {
          const on = checked.includes(item)
          return (
            <div key={i} className="flex items-start gap-2">
              <Checkbox
                id={`${id}-${i}`}
                checked={on}
                onCheckedChange={(v) => set(v === true ? [...checked, item] : checked.filter((c) => c !== item))}
                className="mt-0.5"
              />
              <Label htmlFor={`${id}-${i}`} className={cn("font-normal leading-5", on && "text-muted-foreground line-through")}>
                {item}
              </Label>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}
