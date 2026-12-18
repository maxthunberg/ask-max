import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// Where something sits on a scale: one value filled in, and/or a few named
// markers along it, like a golf handicap now and at its best, or how much Max
// likes pasta and jogging. reverse turns the axis around for scales where
// lower is better, so better is always to the right.

export type MeterMarker = { value: number; label: string }

export function Meter({
  label,
  value,
  valueText,
  min = 0,
  max = 100,
  reverse = false,
  startLabel,
  endLabel,
  markers = [],
  className,
}: {
  label: string
  /** Filled up to here. Leave out to show only markers */
  value?: number
  /** How to say the value, like "2.8" or "Love it" */
  valueText?: string
  min?: number
  max?: number
  /** Lower is better: min is drawn at the right end */
  reverse?: boolean
  /** Under the left and right ends */
  startLabel?: string
  endLabel?: string
  markers?: MeterMarker[]
  className?: string
}) {
  const span = max - min || 1
  const at = (v: number) => {
    const share = Math.min(1, Math.max(0, (v - min) / span))
    return (reverse ? 1 - share : share) * 100
  }
  const hasValue = typeof value === "number" && Number.isFinite(value)
  return (
    <div className={cn("flex w-full max-w-sm flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {hasValue && <p className="text-sm font-semibold text-heading">{valueText ?? value}</p>}
      </div>
      <div
        className="relative h-2 rounded-full bg-primary/20"
        {...(hasValue
          ? { role: "meter", "aria-label": label, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": value, "aria-valuetext": valueText }
          : { "aria-hidden": true })}
      >
        {hasValue && (
          <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${at(value)}%` }} />
        )}
        {markers.map((marker, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-heading ring-2 ring-card"
            style={{ left: `${at(marker.value)}%` }}
          />
        ))}
      </div>
      {markers.length > 0 && (
        // The markers' names, in order along the scale, so no label sits on another
        <ol className="flex flex-col gap-1">
          {[...markers]
            .sort((a, b) => at(a.value) - at(b.value))
            .map((marker, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-heading" />
                {marker.label}
              </li>
            ))}
        </ol>
      )}
      {(startLabel || endLabel) && (
        <div className="flex justify-between gap-3 text-xs text-subtle-foreground">
          <span>{startLabel}</span>
          <span className="text-right">{endLabel}</span>
        </div>
      )}
    </div>
  )
}
