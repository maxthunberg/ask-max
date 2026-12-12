import * as React from "react"

import { cn } from "@/design-system/lib/utils"

// An icon in a framed square, like the ones in the Coming soon dialog
export function IconTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border text-foreground [&_svg]:size-6 [&_svg]:stroke-[1.5]",
        className
      )}
    >
      {children}
    </div>
  )
}

// A feature or plan: icon, title and a short description
export function FeatureItem({ icon, title, description, className }: { icon: React.ReactNode; title: React.ReactNode; description?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-4", className)}>
      <IconTile>{icon}</IconTile>
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-base font-medium text-foreground">{title}</p>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
    </div>
  )
}
