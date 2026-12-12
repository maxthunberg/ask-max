import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/design-system/lib/utils"

// Headings and running text. Use these instead of font sizes and colors on
// raw elements, so the type scale stays in one place.

const headingVariants = cva("font-semibold text-foreground", {
  variants: {
    size: {
      display: "text-display", // 44/52, the hero
      title: "text-2xl",       // 24/32, pages and dialogs on large screens
      subtitle: "text-xl",     // 20/28, dialogs on small screens, sections
      label: "text-base",      // 16/24, small headings in cards and lists
    },
  },
  defaultVariants: { size: "title" },
})

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  as?: "h1" | "h2" | "h3" | "h4" | "p"
  asChild?: boolean
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ as = "h2", asChild, size, className, ...props }, ref) => {
    const Comp = asChild ? Slot : as
    return <Comp ref={ref} className={cn(headingVariants({ size }), className)} {...props} />
  }
)
Heading.displayName = "Heading"

// Emphasis inside running text is bold and full white, never just semibold
const textVariants = cva("[&_b]:font-bold [&_b]:text-foreground [&_strong]:font-bold [&_strong]:text-foreground", {
  variants: {
    size: {
      lg: "text-lg",           // 18/28
      body: "text-base",       // 16/24, chat and running text
      sm: "text-sm",           // 14/20, cards and controls
      caption: "text-caption", // 13/18, descriptions in cards, notices
      xs: "text-xs",           // 12/16, meta and fine print
    },
    tone: {
      body: "text-body",             // Running text, 80% white
      default: "text-foreground",    // Full white, like labels
      muted: "text-muted-foreground",
      subtle: "text-subtle-foreground",
      link: "text-link",
      highlight: "text-highlight",
      destructive: "text-destructive",
      inherit: "",
    },
    weight: {
      regular: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: { size: "body", tone: "body", weight: "regular" },
})

export interface TextProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof textVariants> {
  as?: "p" | "span" | "div" | "li" | "label"
  asChild?: boolean
}

const Text = React.forwardRef<HTMLElement, TextProps>(
  ({ as = "p", asChild, size, tone, weight, className, ...props }, ref) => {
    const Comp = (asChild ? Slot : as) as React.ElementType
    return <Comp ref={ref} className={cn(textVariants({ size, tone, weight }), className)} {...props} />
  }
)
Text.displayName = "Text"

export { Heading, Text, headingVariants, textVariants }
