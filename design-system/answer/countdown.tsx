"use client"

import * as React from "react"

import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// Days until a date that comes back every year, like a birthday, counted in
// the visitor's browser so it's never out of date. With a birth year it also
// says how old he turns, which a written age in the knowledge base can't.

export function daysUntil(month: number, day: number, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let next = new Date(now.getFullYear(), month - 1, day)
  if (next < today) next = new Date(now.getFullYear() + 1, month - 1, day)
  return { days: Math.round((next.getTime() - today.getTime()) / 86_400_000), year: next.getFullYear() }
}

export function Countdown({
  month,
  day,
  label,
  birthYear,
  language,
  className,
}: {
  /** 1–12 */
  month: number
  day: number
  /** What it counts down to, like "until Max's birthday, 17 May" */
  label: string
  /** Adds "Turns 36" */
  birthYear?: number
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  // Counted after the first render, so the server and the browser agree
  const [left, setLeft] = React.useState<{ days: number; year: number } | null>(null)
  React.useEffect(() => setLeft(daysUntil(month, day)), [month, day])
  return (
    <div className={cn("flex w-full max-w-sm flex-col gap-1 rounded-lg border border-border bg-card p-4", className)}>
      <p className="text-3xl font-semibold text-heading">{left ? t.days(left.days) : "\u00a0"}</p>
      <p className="text-sm font-medium text-foreground">{label}</p>
      {birthYear && left && <p className="text-xs text-muted-foreground">{t.turns(left.year - birthYear)}</p>}
    </div>
  )
}
