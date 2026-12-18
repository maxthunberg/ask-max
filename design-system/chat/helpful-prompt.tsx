"use client"

import * as React from "react"
import { ThumbsDown, ThumbsUp } from "lucide-react"

import { Button } from "@/design-system/ui/button"
import { stringsFor, type AnswerLanguage } from "@/design-system/answer/strings"
import { cn } from "@/design-system/lib/utils"

// "Was this helpful?" under UI the agent built, with a thumb up and a thumb
// down. One answer, then a thank you. The site decides where the answer goes.

export function HelpfulPrompt({
  onAnswer,
  language,
  className,
}: {
  onAnswer: (helpful: boolean) => void
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  const [answered, setAnswered] = React.useState(false)
  const answer = (helpful: boolean) => {
    setAnswered(true)
    onAnswer(helpful)
  }
  return (
    <div className={cn("flex min-h-8 items-center gap-1 text-xs text-subtle-foreground", className)} aria-live="polite">
      {answered ? (
        <span>{t.thanks}</span>
      ) : (
        <>
          <span className="mr-1">{t.helpful}</span>
          <Button type="button" variant="ghost" size="icon" aria-label={t.yes} onClick={() => answer(true)}>
            <ThumbsUp />
          </Button>
          <Button type="button" variant="ghost" size="icon" aria-label={t.no} onClick={() => answer(false)}>
            <ThumbsDown />
          </Button>
        </>
      )}
    </div>
  )
}
