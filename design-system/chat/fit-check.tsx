import * as React from "react"

import { cn } from "@/design-system/lib/utils"
import { Card } from "@/design-system/ui/card"

// How well Max fits a role: where it matches, the risks and what's unclear.
// Empty sections are left out. Whatever comes next (like sending it to the
// real Max) goes in children, below a line.

export interface FitCheckSection {
  title: string
  items: string[]
}

export interface FitCheckProps extends React.HTMLAttributes<HTMLDivElement> {
  sections: FitCheckSection[]
}

const FitCheck = React.forwardRef<HTMLDivElement, FitCheckProps>(
  ({ sections, children, className, ...props }, ref) => (
    <Card ref={ref} data-name="Fit check" className={cn("flex w-full max-w-[480px] flex-col gap-4 p-4", className)} {...props}>
      {sections.filter((s) => s.items.length > 0).map((section) => (
        <div key={section.title} className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold text-heading">{section.title}</p>
          <ul className="flex list-disc flex-col gap-1.5 pl-[18px]">
            {section.items.map((item) => (
              <li key={item} className="text-sm text-muted-foreground">{item}</li>
            ))}
          </ul>
        </div>
      ))}
      {children && <div className="border-t border-border pt-4">{children}</div>}
    </Card>
  )
)
FitCheck.displayName = "FitCheck"

export { FitCheck }
