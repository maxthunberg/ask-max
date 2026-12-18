"use client"

import * as React from "react"
import { Check, X } from "lucide-react"

import { Button } from "@/design-system/ui/button"
import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// A few questions, one at a time. Pick an answer and it shows at once whether
// it was right, with a line on why. At the end: the score, and a go again.
// Nothing is sent anywhere.

export type QuizQuestion = {
  question: string
  options: string[]
  /** Index of the right option */
  answer: number
  /** One line shown after answering */
  explanation?: string
}

export function Quiz({
  title,
  questions,
  results,
  language,
  className,
}: {
  title?: string
  questions: QuizQuestion[]
  /** What the score means, from 0 right up. The last one fits a full score */
  results?: string[]
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  const [index, setIndex] = React.useState(0)
  const [picked, setPicked] = React.useState<number | null>(null)
  const [right, setRight] = React.useState(0)
  const [finished, setFinished] = React.useState(false)
  const heading = React.useRef<HTMLParagraphElement>(null)

  const total = questions.length
  const q = questions[index]
  if (!q) return null

  const choose = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) setRight((n) => n + 1)
  }
  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1)
      setPicked(null)
    } else {
      setFinished(true)
    }
    // Focus follows to the new question or the score
    requestAnimationFrame(() => heading.current?.focus())
  }
  const again = () => {
    setIndex(0)
    setPicked(null)
    setRight(0)
    setFinished(false)
    requestAnimationFrame(() => heading.current?.focus())
  }

  const result = results?.length ? results[Math.min(results.length - 1, Math.round((right / total) * (results.length - 1)))] : undefined

  return (
    <div className={cn("flex w-full max-w-120 flex-col gap-4 rounded-lg border border-border bg-card p-4", className)}>
      {title && <p className="text-base font-semibold text-heading">{title}</p>}
      {finished ? (
        <div className="flex flex-col gap-3">
          <p ref={heading} tabIndex={-1} className="text-2xl font-semibold text-heading outline-none">{t.score(right, total)}</p>
          {result && <p className="text-sm text-body">{result}</p>}
          <Button type="button" variant="secondary" className="self-start" onClick={again}>{t.again}</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs tabular-nums text-subtle-foreground">{t.question(index + 1, total)}</span>
            <p ref={heading} tabIndex={-1} className="text-sm font-semibold text-heading outline-none">{q.question}</p>
          </div>
          <div className="flex flex-col gap-2" role="group" aria-label={q.question}>
            {q.options.map((option, i) => {
              const isRight = i === q.answer
              const shown = picked !== null
              return (
                <button
                  key={i}
                  type="button"
                  disabled={shown}
                  onClick={() => choose(i)}
                  aria-pressed={picked === i}
                  className={cn(
                    "flex min-h-11 items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors duration-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    !shown && "border-border bg-background text-foreground hover:bg-muted active:bg-pressed",
                    shown && isRight && "border-success bg-success/10 text-foreground",
                    shown && !isRight && picked === i && "border-error bg-error/10 text-foreground",
                    shown && !isRight && picked !== i && "border-border-subtle text-muted-foreground"
                  )}
                >
                  {option}
                  {shown && isRight && <Check className="size-4 shrink-0 text-success" aria-hidden="true" />}
                  {shown && !isRight && picked === i && <X className="size-4 shrink-0 text-error" aria-hidden="true" />}
                </button>
              )
            })}
          </div>
          {picked !== null && (
            <div className="flex flex-col gap-3" aria-live="polite">
              <p className="text-sm text-body">
                <b>{picked === q.answer ? t.correct : t.wrong}</b>
                {q.explanation ? ` ${q.explanation}` : ""}
              </p>
              <Button type="button" className="self-start" onClick={next}>
                {index + 1 < total ? t.next : t.seeScore}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
