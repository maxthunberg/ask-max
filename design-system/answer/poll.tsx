"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// A question everyone can answer, and how everyone has answered so far. Before
// voting the options are buttons; after, each shows its share as a bar, the
// visitor's own choice marked. Whoever uses it counts the votes.

export type PollOption = { value: string; label: string }

export function Poll({
  question,
  options,
  counts,
  chosen,
  onVote,
  failed = false,
  language,
  className,
}: {
  question: string
  options: PollOption[]
  /** Votes per option value, once known */
  counts?: Record<string, number>
  /** The visitor's vote, if they have voted */
  chosen?: string | null
  onVote: (value: string) => void
  /** The last vote didn't go through */
  failed?: boolean
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  const voted = !!chosen && !!counts
  const total = options.reduce((sum, o) => sum + (counts?.[o.value] ?? 0), 0)
  return (
    <div className={cn("flex w-full max-w-sm flex-col gap-3 rounded-lg border border-border bg-card p-4", className)}>
      <p className="text-base font-semibold text-heading">{question}</p>
      <div className="flex flex-col gap-2" role="group" aria-label={question}>
        {options.map((option) => {
          const count = counts?.[option.value] ?? 0
          const share = total ? Math.round((count / total) * 100) : 0
          const mine = chosen === option.value
          return voted ? (
            <div key={option.value} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className={cn("flex items-center gap-1.5", mine ? "font-semibold text-heading" : "text-foreground")}>
                  {option.label}
                  {mine && <Check className="size-3.5 text-primary" aria-label={t.yourVote} />}
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">{share}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-primary/20" aria-hidden="true">
                <div className="h-full rounded-full bg-primary transition-[width] duration-slow ease-standard" style={{ width: `${share}%` }} />
              </div>
            </div>
          ) : (
            <button
              key={option.value}
              type="button"
              onClick={() => onVote(option.value)}
              className="min-h-11 rounded-md border border-border bg-background px-3 py-2 text-left text-sm font-medium text-foreground transition-colors duration-base hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {option.label}
            </button>
          )
        })}
      </div>
      <p className="text-xs text-subtle-foreground" aria-live="polite">
        {failed ? t.voteFailed : voted ? t.votes(total) : ""}
      </p>
    </div>
  )
}
