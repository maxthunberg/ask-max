import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/design-system/lib/utils"

// The site's buttons: 8px radius, 14px semibold, 44px high. Every variant has
// its own hover and pressed (:active) color; nothing scales.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-colors duration-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80",
        outline:
          "border border-border bg-transparent text-foreground hover:bg-foreground/5 active:bg-foreground/10",
        secondary:
          "border border-border bg-secondary text-secondary-foreground hover:bg-muted active:bg-pressed",
        ghost: "text-foreground hover:bg-foreground/5 active:bg-foreground/10",
        link: "text-link underline-offset-4 hover:text-highlight hover:underline active:text-highlight/80",
      },
      size: {
        // 44px: the minimum touch target
        default: "h-11 px-4",
        sm: "h-9 px-3",
        // 28px: dense tools like the color tester, never the site's own UI
        xs: "h-7 gap-1.5 rounded-sm px-2 text-xs [&_svg]:size-3.5",
        lg: "h-12 px-5 text-base",
        icon: "h-10 w-10",
        // 20px icon, between the text and the menu button: the theme toggle
        "icon-md": "h-10 w-10 [&_svg]:size-5",
        // 44px touch target with a 24px icon, like the menu button
        "icon-lg": "h-11 w-11 [&_svg]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
