"use client"

import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"

import { cn } from "@/design-system/lib/utils"

// Shown while Digital Max writes an answer: a spinner and status lines that
// swap every couple of seconds. The lines are content, passed in by the page.

export function ThinkingSpinner({ size = 28, className }: { size?: number; className?: string }) {
  // The arc "breathes" while the ring rotates with ease-in-out, Material 3 style
  const gradientId = `thinking-gradient-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  return (
    <div className={cn("thinking-spinner relative text-muted-foreground", className)} style={{ width: size, height: size }} aria-hidden="true">
      <style>{`
        .thinking-spinner .ts-ring { animation: ts-rotate 1.6s cubic-bezier(0.55, 0.15, 0.45, 0.85) infinite; transform-origin: center; }
        .thinking-spinner .ts-arc { stroke-dasharray: 1 150; stroke-dashoffset: 0; animation: ts-dash 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
        @keyframes ts-rotate { to { transform: rotate(360deg); } }
        @keyframes ts-dash {
          0%   { stroke-dasharray: 1 150;  stroke-dashoffset: 0; }
          50%  { stroke-dasharray: 80 150; stroke-dashoffset: -25; }
          100% { stroke-dasharray: 80 150; stroke-dashoffset: -112; }
        }
        @media (prefers-reduced-motion: reduce) {
          .thinking-spinner .ts-ring { animation-duration: 4s; }
          .thinking-spinner .ts-arc  { animation: none; stroke-dasharray: 60 150; }
        }
      `}</style>
      <svg className="ts-ring" viewBox="0 0 50 50" width={size} height={size}>
        <defs>
          {/* Highlight to primary, from the tokens */}
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "var(--color-highlight)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-primary)" }} />
          </linearGradient>
        </defs>
        <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="4" />
        <circle className="ts-arc" cx="25" cy="25" r="20" fill="none" stroke={`url(#${gradientId})`} strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export interface ThinkingIndicatorProps {
  /** Status lines, shown in this order and looped */
  lines: string[]
  /** Milliseconds per line */
  interval?: number
  className?: string
}

export function ThinkingIndicator({ lines, interval = 2000, className }: ThinkingIndicatorProps) {
  const [step, setStep] = React.useState(0)
  React.useEffect(() => {
    const timer = setInterval(() => setStep((s) => s + 1), interval)
    return () => clearInterval(timer)
  }, [interval])

  const line = lines.length ? lines[step % lines.length] : ""

  return (
    <div className={cn("flex items-center gap-2.5 text-muted-foreground", className)} role="status" aria-live="polite">
      <ThinkingSpinner />
      <span className="relative h-5 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="block whitespace-nowrap text-sm"
          >
            {line}
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  )
}
