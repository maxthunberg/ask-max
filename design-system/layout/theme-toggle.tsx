"use client"

import { Moon, Sun } from "lucide-react"

import { Button } from "@/design-system/ui/button"
import { cn } from "@/design-system/lib/utils"
import { useTheme } from "@/design-system/theme"

// Switches between dark and light mode. Shows the mode you'd switch to: a sun
// in dark mode, a moon in light mode. The choice is remembered.
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const toLight = theme === "dark"
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      onClick={toggle}
      className={cn("opacity-80 hover:opacity-100", className)}
      aria-label={toLight ? "Switch to light mode" : "Switch to dark mode"}
      data-name="Theme toggle"
    >
      {toLight ? <Sun /> : <Moon />}
    </Button>
  )
}
