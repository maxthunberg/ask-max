import * as React from "react"

import { cn } from "@/design-system/lib/utils"
import { fieldBase } from "@/design-system/ui/input"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(fieldBase, "flex min-h-[80px] rounded-lg py-3", className)}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
