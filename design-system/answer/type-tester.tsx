"use client"

import * as React from "react"

import { Input } from "@/design-system/ui/input"
import { Label } from "@/design-system/ui/label"
import { Slider } from "@/design-system/ui/slider"
import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// Try a typeface: type anything and see it set, bigger or smaller. The sizes
// are the type scale's heading sizes, so it stays on the design system.

// The typefaces it can show, as font tokens in styles/globals.css
export const TYPE_TESTER_FONTS = {
  "miranda-sans": { name: "Miranda Sans", className: "font-miranda" },
} as const

export type TypeTesterFont = keyof typeof TYPE_TESTER_FONTS

const SIZES = ["text-xl", "text-2xl", "text-3xl", "text-4xl", "text-5xl", "text-6xl"] as const
const PX = [20, 24, 32, 40, 48, 64]

export function TypeTester({
  font,
  sample,
  language,
  id = "type-tester",
  className,
}: {
  font: TypeTesterFont
  /** The text it starts with */
  sample?: string
  language?: AnswerLanguage
  /** Unique on the page, for the label and field pair */
  id?: string
  className?: string
}) {
  const t = stringsFor(language)
  const face = TYPE_TESTER_FONTS[font] ?? TYPE_TESTER_FONTS["miranda-sans"]
  const [text, setText] = React.useState(sample || face.name)
  const [size, setSize] = React.useState(3)
  return (
    <div className={cn("flex w-full max-w-120 flex-col gap-4 rounded-lg border border-border bg-card p-4", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-heading">{face.name}</p>
        <span className="text-xs tabular-nums text-subtle-foreground">{PX[size]} px</span>
      </div>
      <p className={cn("min-h-16 break-words leading-tight text-heading", face.className, SIZES[size])} aria-live="polite">
        {text || "\u00a0"}
      </p>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-text`}>{t.typeHere}</Label>
        <Input id={`${id}-text`} value={text} maxLength={60} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="flex flex-col gap-3">
        <Label>{t.size}</Label>
        <Slider value={[size]} min={0} max={SIZES.length - 1} step={1} onValueChange={([v]) => setSize(v)} aria-label={t.size} aria-valuetext={`${PX[size]} px`} />
      </div>
    </div>
  )
}
