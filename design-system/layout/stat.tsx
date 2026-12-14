import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// A key number, like a result from a case: the value large, what it
// measures under it and an optional line of context. StatGroup puts a few
// side by side and wraps them on narrow screens.

export function Stat({
  value,
  label,
  description,
  className,
}: {
  value: React.ReactNode
  label: React.ReactNode
  description?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-w-36 flex-1 flex-col gap-1 rounded-lg border border-border bg-card p-4", className)}>
      <p className="text-2xl font-semibold tabular-nums text-heading">{value}</p>
      <p className="text-sm font-medium text-foreground">{label}</p>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
  )
}

export function StatGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex w-full flex-wrap gap-3", className)}>{children}</div>
}
