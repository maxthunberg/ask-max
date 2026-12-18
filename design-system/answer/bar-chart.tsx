"use client"

import * as React from "react"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/design-system/ui/tooltip"
import { cn } from "@/design-system/lib/utils"

// A few values side by side as horizontal bars: one series, one color, the
// value at the tip of each bar. Horizontal because the chat is narrow and the
// names stay readable. Bars grow from one baseline, 12px thick with a 4px
// rounded end. Screen readers get the same numbers as a table.

export type BarChartItem = { label: string; value: number; /** How to say it, like "+18.85%". Defaults to the number */ valueText?: string }

export function BarChart({
  title,
  items,
  max,
  className,
}: {
  /** What is measured, shown above */
  title?: string
  items: BarChartItem[]
  /** The right end of the scale. Defaults to the largest value */
  max?: number
  className?: string
}) {
  const values = items.map((item) => Math.max(0, item.value))
  const top = max && max > 0 ? max : Math.max(...values, 0) || 1
  const say = (item: BarChartItem) => item.valueText ?? new Intl.NumberFormat().format(item.value)
  return (
    <figure className={cn("flex w-full max-w-120 flex-col gap-3", className)}>
      {title && <figcaption className="text-sm font-semibold text-heading">{title}</figcaption>}
      <table className="sr-only">
        {title && <caption>{title}</caption>}
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <th scope="row">{item.label}</th>
              <td>{say(item)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <TooltipProvider delayDuration={100}>
        <div aria-hidden="true" className="flex flex-col gap-3">
          {items.map((item, i) => (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                {/* The whole row is the hover target, bigger than the bar */}
                <div className="flex flex-col gap-1 rounded-sm">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-3 min-w-1 rounded-r-xs bg-primary" style={{ width: `calc((100% - 4rem) * ${Math.min(1, values[i] / top)})` }} />
                    <span className="text-xs font-semibold tabular-nums text-foreground">{say(item)}</span>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top">
                {item.label}: {say(item)}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
    </figure>
  )
}
