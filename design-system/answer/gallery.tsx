"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/design-system/ui/button"
import { cn } from "@/design-system/lib/utils"
import { stringsFor, type AnswerLanguage } from "./strings"

// A few images from the same piece of work, side by side: swipe, scroll or
// use the arrows. Each keeps its own shape at the same height, and is never
// wider than the gallery, so every image can be seen whole.

export type GalleryImage = { src: string; alt: string }

export function Gallery({
  images,
  caption,
  language,
  className,
}: {
  images: GalleryImage[]
  /** One line under the images */
  caption?: string
  language?: AnswerLanguage
  className?: string
}) {
  const t = stringsFor(language)
  const track = React.useRef<HTMLDivElement>(null)
  // Until measured, and whenever every image fits, there's nothing to step through
  const [state, setState] = React.useState({ current: 0, atStart: true, atEnd: true, fits: true })
  const { current, atStart, atEnd, fits } = state
  // Where a click on the arrows is scrolling to. A second click before it
  // gets there steps on from there, not from halfway.
  const target = React.useRef<number | null>(null)

  // Where each image starts, measured in the track (the track is positioned,
  // so offsetLeft counts from its own left edge, not the page's)
  const starts = () => Array.from(track.current?.children ?? [], (slide) => (slide as HTMLElement).offsetLeft)

  // The image nearest the left edge is the current one. At the end the last
  // one counts, even if it never reaches the edge.
  const measure = React.useCallback(() => {
    const el = track.current
    if (!el) return
    if (target.current !== null && Math.abs(el.scrollLeft - target.current) < 2) target.current = null
    const left = target.current ?? el.scrollLeft
    const max = el.scrollWidth - el.clientWidth
    const positions = Array.from(el.children, (slide) => (slide as HTMLElement).offsetLeft)
    // The end: scrolled all the way, or no image left that starts further on
    const atEnd = left >= max - 2 || !positions.some((start) => start > left + 2)
    let nearest = 0
    positions.forEach((start, i) => {
      if (Math.abs(start - left) < Math.abs(positions[nearest] - left)) nearest = i
    })
    const fits = max <= 2
    setState({ current: fits ? 0 : atEnd ? positions.length - 1 : nearest, atStart: left <= 2, atEnd, fits })
  }, [])

  // Images load lazily and change the widths, so measure again on load and
  // resize. A finished scroll (also an interrupted one) ends the arrows' trip.
  React.useEffect(() => {
    const el = track.current
    const settle = () => {
      target.current = null
      measure()
    }
    measure()
    window.addEventListener("resize", measure)
    el?.addEventListener("scrollend", settle)
    return () => {
      window.removeEventListener("resize", measure)
      el?.removeEventListener("scrollend", settle)
    }
  }, [measure, images.length])

  // Back: the nearest image that starts left of where we are (or are going).
  // Forward: the nearest one that starts right of it. So both always move,
  // also from the end.
  const step = (direction: -1 | 1) => {
    const el = track.current
    if (!el) return
    const from = target.current ?? el.scrollLeft
    const positions = starts()
    const to = direction < 0
      ? [...positions].reverse().find((start) => start < from - 2) ?? 0
      : positions.find((start) => start > from + 2)
    if (to === undefined) return
    const left = Math.max(0, Math.min(to, el.scrollWidth - el.clientWidth))
    target.current = left
    el.scrollTo({ left, behavior: "smooth" })
    measure()
    // Where scrollend isn't there, give up on the trip after a while
    window.setTimeout(() => {
      if (target.current === left) {
        target.current = null
        measure()
      }
    }, 1000)
  }

  if (!images.length) return null
  return (
    <figure className={cn("flex w-full max-w-160 flex-col gap-2", className)}>
      <div
        ref={track}
        onScroll={measure}
        className="relative flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
        role="group"
        aria-roledescription="carousel"
      >
        {images.map((image, i) => (
          <div key={i} className="h-56 max-w-full shrink-0 snap-start" aria-label={t.imageOf(i + 1, images.length)} role="group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.src} alt={image.alt} loading="lazy" referrerPolicy="no-referrer" onLoad={measure} className="h-full w-auto max-w-full rounded-md bg-card object-contain" />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        {caption ? <figcaption className="text-xs text-muted-foreground">{caption}</figcaption> : <span />}
        {images.length > 1 && !fits && (
          <div className="flex shrink-0 items-center gap-1">
            <span className="mr-1 text-xs tabular-nums text-subtle-foreground" aria-live="polite">
              {current + 1}/{images.length}
            </span>
            <Button type="button" variant="ghost" size="icon" aria-label={t.previous} disabled={atStart} onClick={() => step(-1)}>
              <ChevronLeft />
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label={t.nextImage} disabled={atEnd} onClick={() => step(1)}>
              <ChevronRight />
            </Button>
          </div>
        )}
      </div>
    </figure>
  )
}
