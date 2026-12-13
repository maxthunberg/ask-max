"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/design-system/lib/utils"

// The color wheel along the track, for picking a hue (0-360)
const HUE_TRACK = `linear-gradient(to right, ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360]
  .map((h) => `hsl(${h} 100% 50%)`)
  .join(", ")})`

type SliderProps = React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
  /** default: a filled range. hue: the color wheel along the track, for max={360} */
  variant?: "default" | "hue"
}

const Slider = React.forwardRef<React.ElementRef<typeof SliderPrimitive.Root>, SliderProps>(
  ({ className, variant = "default", "aria-label": label, ...props }, ref) => {
    const hue = variant === "hue"
    return (
      <SliderPrimitive.Root
        ref={ref}
        className={cn(
          "relative flex w-full touch-none select-none items-center",
          className
        )}
        {...props}
      >
        <SliderPrimitive.Track
          className={cn("relative w-full grow overflow-hidden rounded-full", hue ? "h-3" : "h-1.5 bg-foreground/15")}
          style={hue ? { background: HUE_TRACK } : undefined}
        >
          {!hue && <SliderPrimitive.Range className="absolute h-full bg-primary" />}
        </SliderPrimitive.Track>
        {/* The label goes on the thumb, the part screen readers announce */}
        <SliderPrimitive.Thumb
          aria-label={label}
          className={cn(
            "block h-5 w-5 rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
            hue ? "border-gray-3 bg-transparent shadow-popover" : "border-primary bg-foreground"
          )}
        />
      </SliderPrimitive.Root>
    )
  }
)
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
