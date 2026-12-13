import * as React from "react"
import { ExternalLink } from "lucide-react"

import { cn } from "@/design-system/lib/utils"

// A link Digital Max suggests: portfolio, a case, LinkedIn. Opens in a new tab.
export interface LinkCardProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "title"> {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Small line under the description, like the domain */
  meta?: React.ReactNode
}

const LinkCard = React.forwardRef<HTMLAnchorElement, LinkCardProps>(
  ({ className, icon, title, description, meta, ...props }, ref) => (
    <a
      ref={ref}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex gap-3 rounded-lg border border-border bg-card p-3 transition-colors duration-base hover:bg-muted active:bg-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      {icon && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-foreground/[0.08] text-xl" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center justify-between gap-2 text-sm font-semibold text-heading">
          <span className="truncate">{title}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
        {meta && <span className="text-xs text-muted-foreground opacity-60">{meta}</span>}
      </span>
    </a>
  )
)
LinkCard.displayName = "LinkCard"

export { LinkCard }

// Several suggested links under a short heading
export function LinkCardGroup({ title, children, className }: { title?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("w-full max-w-[480px]", className)} data-name="Suggestion cards">
      {title && <p className="mb-2.5 text-base font-semibold text-heading">{title}</p>}
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}
