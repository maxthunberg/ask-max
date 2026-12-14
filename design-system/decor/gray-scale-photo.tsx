"use client"

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react"

import { TONE_STEPS, toneLut, tonePixels } from "@/design-system/lib/photo-tone"
import { tokenRgb } from "@/design-system/lib/token-color"
import { onThemeChange, useTheme } from "@/design-system/theme"

// A photo toned with the gray scale (design-system/lib/photo-tone.ts). The
// file is already toned with the colors in the CSS (npm run photo:tone), so
// normally it's just an <img>. While the gray scale is changed on the page
// (the color tester) the photo is toned again from its own pixels, and again
// on every change; back to the file when the colors are put back.
//
// src can be one photo for each mode. The server can't know the mode, so
// that photo is set once the page runs (app/layout.tsx preloads the right
// one meanwhile, see photoPreloadScript), and it switches with the mode.
// While the colors are changed, the photos for both modes are toned, the one
// on screen first, so switching mode shows the toned one at once.

export type PhotoSrc = string | { dark: string; light: string }

// The color tester sets the gray scale on <html>
const grayChanged = () =>
  TONE_STEPS.some((step) => document.documentElement.style.getPropertyValue(`--color-gray-${step}`))

type Source = { pixels: ImageData; canvas: HTMLCanvasElement }

async function loadSource(file: string): Promise<Source> {
  const img = new Image()
  img.src = file
  await img.decode()
  const canvas = document.createElement("canvas")
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0)
  return { pixels: ctx.getImageData(0, 0, canvas.width, canvas.height), canvas }
}

export function GrayScalePhoto({ src, ...props }: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src: PhotoSrc }) {
  // Toned pictures by file, while the colors are changed
  const [toned, setToned] = useState<Record<string, string>>({})
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const files = typeof src === "string" ? [src] : [src.dark, src.light]
  // The file for this mode; none before the page runs when it depends on the mode
  const file = typeof src === "string" ? src : mounted ? src[theme] : undefined
  // Read by the toning, which runs outside React's renders
  const fileRef = useRef(file)
  fileRef.current = file
  const filesKey = files.join("|")

  useEffect(() => {
    if (!mounted) return
    const all = filesKey.split("|")
    let cancelled = false
    const sources = new Map<string, Source>()
    let urls: Record<string, string> = {}
    let lastKey = ""
    // Dragging a slider sends many changes: one toning at a time, then the latest
    let busy = false
    let again = false

    const show = (next: Record<string, string>) => {
      const old = urls
      urls = next
      setToned(next)
      // Let the new pictures replace the old before they go
      const gone = Object.values(old).filter((u) => !Object.values(next).includes(u))
      if (gone.length) setTimeout(() => gone.forEach((u) => URL.revokeObjectURL(u)), 1000)
    }

    const tone = async () => {
      if (busy) {
        again = true
        return
      }
      busy = true
      try {
        do {
          again = false
          if (!grayChanged()) {
            lastKey = ""
            if (Object.keys(urls).length) show({})
            continue
          }
          const steps = TONE_STEPS.map((step) => ({ step, rgb: tokenRgb(`gray-${step}`) }))
          const key = JSON.stringify(steps)
          if (key === lastKey) continue
          lastKey = key
          const lut = toneLut(steps)
          // The one on screen first, then the other mode's
          const order = [...all].sort((a, b) => Number(b === fileRef.current) - Number(a === fileRef.current))
          let next = { ...urls }
          for (const f of order) {
            if (!sources.has(f)) sources.set(f, await loadSource(f))
            if (cancelled || key !== lastKey || again) break
            const { pixels, canvas } = sources.get(f)!
            const copy = new ImageData(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height)
            tonePixels(copy.data, lut)
            canvas.getContext("2d")!.putImageData(copy, 0, 0)
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.92))
            if (cancelled || !blob) break
            next = { ...next, [f]: URL.createObjectURL(blob) }
            show(next)
          }
          // Interrupted by a newer change: tone again from the start
          if (again) lastKey = ""
        } while (again && !cancelled)
      } catch {
        // The files stay: still the photo, in the CSS colors
      } finally {
        busy = false
      }
    }

    tone()
    const stop = onThemeChange(tone)
    return () => {
      cancelled = true
      stop()
      Object.values(urls).forEach((u) => URL.revokeObjectURL(u))
      setToned({})
    }
  }, [filesKey, mounted])

  return <img {...props} src={(file && toned[file]) ?? file} />
}
