// The gray scale as settings, built the way it's done in Figma: each step is
// a neutral gray (step = % dark, so gray-3 is 97% white) with a color layer on
// top in blend mode Color, at an opacity per step. The color layer is
// HSB(hue, saturation, 100), the same for every step. Blend mode Color keeps
// the gray's lightness (luminosity) and takes the color's hue and saturation,
// so changing the color never changes how light a step is. gray-0 (white)
// and gray-100 (black) are fixed. No React here, so the editor, tests and
// other tools can share it.
//
// GRAY_SCALE_DEFAULTS is what styles/globals.css holds; a unit test checks
// that the two agree.

import { notifyColorChange } from "../theme-script"

export const GRAY_STEPS = [0, 3, 5, 10, 15, 20, 50, 80, 85, 90, 95, 97, 100] as const
export type GrayStep = (typeof GRAY_STEPS)[number]

// The steps the editor can tint
export const TUNABLE_STEPS = [3, 5, 10, 15, 20, 50, 80, 85, 90, 95, 97] as const
export type TunableStep = (typeof TUNABLE_STEPS)[number]

export type GrayScaleSettings = {
  /** The color layer's hue, 0-360: 0 red, 30 orange, 60 yellow, 120 green, 240 blue */
  hue: number
  /** The color layer's saturation, 0-100 */
  saturation: number
  /** 0-100 per step: the color layer's opacity */
  opacity: Record<TunableStep, number>
}

export const GRAY_SCALE_DEFAULTS: GrayScaleSettings = {
  hue: 32,
  saturation: 100,
  opacity: { 3: 80, 5: 50, 10: 35, 15: 20, 20: 17, 50: 10, 80: 17, 85: 20, 90: 35, 95: 50, 97: 80 },
}

// The same distance from each end: 3 and 97, 5 and 95 ...
export const GRAY_PAIRS: Partial<Record<TunableStep, TunableStep>> = {
  3: 97, 5: 95, 10: 90, 15: 85, 20: 80, 80: 20, 85: 15, 90: 10, 95: 5, 97: 3,
}

export function hsbToHex(hue: number, saturation: number, brightness: number) {
  const v = brightness / 100
  const s = saturation / 100
  const h = ((hue % 360) + 360) % 360
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return "#" + [channel(5), channel(3), channel(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")
}

type Rgb = [number, number, number]

const toHex = (c: Rgb) =>
  "#" + c.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, "0")).join("")

const fromHex = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb

// Luminosity as the Color blend mode sees it (W3C compositing, used by Figma)
export const luminosity = ([r, g, b]: Rgb) => 0.3 * r + 0.59 * g + 0.11 * b

// Brings a color back inside 0-1 without changing its luminosity
function clipColor(c: Rgb): Rgb {
  const l = luminosity(c)
  const n = Math.min(...c)
  const x = Math.max(...c)
  if (n < 0) c = c.map((v) => l + ((v - l) * l) / (l - n)) as Rgb
  if (x > 1) c = c.map((v) => l + ((v - l) * (1 - l)) / (x - l)) as Rgb
  return c
}

// A color layer in blend mode Color over a neutral gray of lightness gray
// (0-1), at opacity (0-1). Blend mode Color: the color's hue and saturation
// with the gray's luminosity. Opacity then mixes that with the gray; both
// have the same luminosity, so the result does too.
export function colorBlend(color: string, gray: number, opacity = 1) {
  const c = fromHex(color)
  const d = gray - luminosity(c)
  const blended = clipColor(c.map((v) => v + d) as Rgb)
  return toHex(blended.map((v) => gray + (v - gray) * opacity) as Rgb)
}

export function grayScale(settings: GrayScaleSettings): Record<GrayStep, string> {
  const color = hsbToHex(settings.hue, settings.saturation, 100)
  const scale = { 0: "#ffffff", 100: "#000000" } as Record<GrayStep, string>
  for (const step of TUNABLE_STEPS) scale[step] = colorBlend(color, 1 - step / 100, settings.opacity[step] / 100)
  return scale
}

// Sets the scale on a document (the page, or a preview iframe). null takes
// it away again, back to the values in the CSS.
export function applyGrayScale(doc: Document, settings: GrayScaleSettings | null) {
  const root = doc.documentElement
  if (!settings) {
    for (const step of TUNABLE_STEPS) root.style.removeProperty(`--color-gray-${step}`)
  } else {
    const scale = grayScale(settings)
    for (const step of TUNABLE_STEPS) root.style.setProperty(`--color-gray-${step}`, scale[step])
  }
  // The cables and the photo read the colors again
  notifyColorChange(doc)
}

// Kept between pages and reloads while you try things. Only the editor (a
// local tool) writes it, so visitors never get it.
export const GRAY_SCALE_STORAGE_KEY = "askmax-gray-scale"

export function loadGrayScale(): GrayScaleSettings | null {
  try {
    const saved = JSON.parse(localStorage.getItem(GRAY_SCALE_STORAGE_KEY) ?? "null")
    // Settings saved before the opacity model don't fit: start over
    return saved && typeof saved.hue === "number" && typeof saved.saturation === "number" && saved.opacity ? saved : null
  } catch {
    return null
  }
}

export function saveGrayScale(settings: GrayScaleSettings | null) {
  try {
    if (settings) localStorage.setItem(GRAY_SCALE_STORAGE_KEY, JSON.stringify(settings))
    else localStorage.removeItem(GRAY_SCALE_STORAGE_KEY)
  } catch {
    // No storage: it still works, just isn't remembered
  }
}

// For styles/globals.css
export function grayScaleCss(settings: GrayScaleSettings) {
  const scale = grayScale(settings)
  return GRAY_STEPS.map((step) => `  --color-gray-${step}: ${scale[step]};`).join("\n")
}

// For a person: the color layer, each step's opacity and the color it gives
export function grayScaleSummary(settings: GrayScaleSettings) {
  const scale = grayScale(settings)
  return [
    `Gray scale: color layer hue ${settings.hue}, saturation ${settings.saturation}%, blend mode Color`,
    ...TUNABLE_STEPS.map((step) => `gray-${step}: opacity ${settings.opacity[step]}% → ${scale[step]}`),
  ].join("\n")
}
