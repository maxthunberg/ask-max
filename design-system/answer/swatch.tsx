"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { Button } from "@/design-system/ui/button"
import { tokenRgb } from "@/design-system/lib/token-color"
import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// Colors from the design system as swatches: the color, its name and its
// value, read from the live CSS so it's always the real one. With onTry the
// visitor can try the site in a color; the site decides what that changes.

export type SwatchColor = { token: string; label: string; note?: string }

const hex = ([r, g, b]: [number, number, number]) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`

export function SwatchGroup({
  colors,
  tryable = [],
  accent,
  onTry,
  language,
  className,
}: {
  colors: SwatchColor[]
  /** Tokens the visitor may try the site in */
  tryable?: readonly string[]
  /** The token the site is tried in now, if any */
  accent?: string | null
  /** Try the site in a token, null goes back */
  onTry?: (token: string | null) => void
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  // Values come from the browser, so only after the first render
  const [values, setValues] = React.useState<Record<string, string>>({})
  React.useEffect(() => {
    setValues(Object.fromEntries(colors.map((color) => [color.token, hex(tokenRgb(color.token))])))
  }, [colors])
  return (
    <div className={cn("flex w-full max-w-120 flex-col gap-3", className)}>
      <div className="flex flex-wrap gap-3">
        {colors.map((color) => {
          const trying = accent === color.token
          return (
            <div key={color.token} className="flex min-w-36 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
              <div className="h-20" style={{ background: `var(--color-${color.token})` }} />
              <div className="flex flex-col gap-0.5 p-3">
                <span className="text-sm font-semibold text-heading">{color.label}</span>
                <span className="font-mono text-xs uppercase text-subtle-foreground">{values[color.token] ?? "\u00a0"}</span>
                {color.note && <span className="mt-1 text-xs text-muted-foreground">{color.note}</span>}
                {onTry && tryable.includes(color.token) && (
                  <Button
                    type="button"
                    variant={trying ? "default" : "secondary"}
                    size="sm"
                    className="mt-2 self-start"
                    aria-pressed={trying}
                    onClick={() => onTry(trying ? null : color.token)}
                  >
                    {trying && <Check />}
                    {trying ? t.trying : t.tryOnSite}
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {onTry && accent && colors.some((color) => color.token === accent) && (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => onTry(null)}>
          {t.backToGreen}
        </Button>
      )}
    </div>
  )
}
