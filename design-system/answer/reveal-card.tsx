"use client"

import * as React from "react"
import { motion, useReducedMotion } from "framer-motion"

import { duration, ease } from "@/design-system/motion"
import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// A card that turns over when tapped: an emoji and a title on the front, a
// line or two on the back. For small surprises, like what Max can do that
// people don't expect. With reduced motion it fades instead of turning.

export function RevealCard({
  emoji,
  title,
  text,
  language,
  className,
}: {
  emoji?: string
  title: string
  /** What the back says */
  text: string
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  const [open, setOpen] = React.useState(false)
  const still = useReducedMotion()
  const transition = { duration: still ? duration.base : duration.slow, ease }
  const face = "absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-lg border border-border p-3 text-center [backface-visibility:hidden]"
  return (
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      className={cn(
        "group relative h-32 w-full min-w-32 flex-1 rounded-lg [perspective:800px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <motion.span
        className="absolute inset-0 [transform-style:preserve-3d]"
        initial={false}
        animate={still ? undefined : { rotateY: open ? 180 : 0 }}
        transition={transition}
      >
        <motion.span
          className={cn(face, "bg-card transition-colors duration-base group-hover:bg-muted group-active:bg-pressed")}
          animate={still ? { opacity: open ? 0 : 1 } : undefined}
          transition={transition}
          aria-hidden={open}
        >
          {emoji && <span className="text-3xl" aria-hidden="true">{emoji}</span>}
          <span className="text-sm font-semibold text-heading">{title}</span>
          <span className="text-xs text-subtle-foreground">{t.tapToFlip}</span>
        </motion.span>
        <motion.span
          className={cn(face, "bg-card-subtle", !still && "[transform:rotateY(180deg)]")}
          initial={false}
          animate={still ? { opacity: open ? 1 : 0 } : undefined}
          transition={transition}
          aria-hidden={!open}
        >
          <span className="text-sm text-body">{text}</span>
        </motion.span>
      </motion.span>
    </button>
  )
}
