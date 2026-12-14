import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/design-system/lib/utils"

// Labels and tags. Every color comes solid or subtle: subtle is the colored
// text on a faint tint of the same color, like the Beta tag in the navbar.
const badgeVariants = cva(
  "inline-flex items-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-foreground/10 text-foreground",
        highlight: "bg-highlight text-highlight-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        warning: "bg-warning text-warning-foreground",
        info: "bg-info text-info-foreground",
        success: "bg-success text-success-foreground",
        outline: "border border-border text-muted-foreground",
      },
      subtle: {
        true: "",
        false: "",
      },
      size: {
        // Compact, for status in cards and lists
        sm: "rounded-sm px-2 py-0.5 text-xs font-semibold",
        // Inline with 14-16px text, like the Beta tag
        md: "rounded-xs px-1 text-sm font-normal",
      },
    },
    compoundVariants: [
      { variant: "default", subtle: true, className: "bg-primary/15 text-link" },
      { variant: "secondary", subtle: true, className: "bg-foreground/5 text-muted-foreground" },
      { variant: "highlight", subtle: true, className: "bg-highlight/15 text-highlight" },
      { variant: "destructive", subtle: true, className: "bg-destructive/15 text-destructive" },
      { variant: "warning", subtle: true, className: "bg-warning/15 text-warning" },
      { variant: "info", subtle: true, className: "bg-info/15 text-info" },
      { variant: "success", subtle: true, className: "bg-success/15 text-success" },
    ],
    defaultVariants: {
      variant: "default",
      subtle: false,
      size: "sm",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, subtle, size, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, subtle, size }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
