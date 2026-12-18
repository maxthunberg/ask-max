import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// A 2×2: two axes, four quadrants with a title and a few items each, like
// effect against effort. Quadrants in reading order: top left, top right,
// bottom left, bottom right. The y axis goes up, the x axis right.

export type MatrixQuadrant = { title: string; items?: string[] }

export function Matrix({
  xAxis,
  yAxis,
  quadrants,
  className,
}: {
  /** What grows to the right, like "Effort" */
  xAxis: string
  /** What grows upward, like "Effect" */
  yAxis: string
  quadrants: MatrixQuadrant[]
  className?: string
}) {
  const four = [0, 1, 2, 3].map((i) => quadrants[i] ?? { title: "" })
  return (
    <figure className={cn("flex w-full max-w-120 flex-col gap-2", className)}>
      <div className="flex gap-2">
        {/* The y axis: its name, read bottom to top, with an arrow up */}
        <div className="flex w-5 shrink-0 items-center justify-center">
          <span className="whitespace-nowrap text-xs font-semibold text-muted-foreground [writing-mode:vertical-rl] rotate-180">{yAxis} <span aria-hidden="true">→</span></span>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-0.5 overflow-hidden rounded-lg border border-border bg-border-subtle">
          {four.map((quadrant, i) => (
            <section key={i} className="flex min-h-24 flex-col gap-1.5 bg-card p-3" aria-label={quadrant.title}>
              <h4 className="text-sm font-semibold text-heading">{quadrant.title}</h4>
              {quadrant.items && quadrant.items.length > 0 && (
                <ul className="flex flex-col gap-1">
                  {quadrant.items.map((item, j) => (
                    <li key={j} className="text-xs text-muted-foreground">{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
      <figcaption className="pl-7 text-xs font-semibold text-muted-foreground">
        {xAxis} <span aria-hidden="true">→</span>
      </figcaption>
    </figure>
  )
}
