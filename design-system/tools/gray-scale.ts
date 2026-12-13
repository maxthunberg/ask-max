// The gray scale as settings: one hue and a saturation per step, set like
// Figma's HSB color picker. Brightness is 100 minus the step, so gray-3 has
// brightness 97 and gray-97 has 3. gray-0 (white) and gray-100 (black) are
// fixed. No React here, so the editor, tests and other tools can share it.
//
// GRAY_SCALE_DEFAULTS is what styles/globals.css holds; a unit test checks
// that the two agree.

export const GRAY_STEPS = [0, 3, 5, 10, 15, 20, 50, 80, 85, 90, 95, 97, 100] as const
export type GrayStep = (typeof GRAY_STEPS)[number]

// The steps the editor can tint
export const TUNABLE_STEPS = [3, 5, 10, 15, 20, 50, 80, 85, 90, 95, 97] as const
export type TunableStep = (typeof TUNABLE_STEPS)[number]

export type GrayScaleSettings = {
  /** 0-360, the color wheel: 0 red, 30 orange, 60 yellow, 120 green, 240 blue */
  hue: number
  /** 0-100 per step: how much of the hue it has */
  saturation: Record<TunableStep, number>
}

export const GRAY_SCALE_DEFAULTS: GrayScaleSettings = {
  hue: 30,
  saturation: { 3: 15, 5: 12, 10: 10, 15: 8, 20: 6, 50: 4, 80: 6, 85: 8, 90: 10, 95: 12, 97: 15 },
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

export function grayScale(settings: GrayScaleSettings): Record<GrayStep, string> {
  const scale = { 0: "#ffffff", 100: "#000000" } as Record<GrayStep, string>
  for (const step of TUNABLE_STEPS) scale[step] = hsbToHex(settings.hue, settings.saturation[step], 100 - step)
  return scale
}

// Sets the scale on a document (the page, or a preview iframe). null takes
// it away again, back to the values in the CSS.
export function applyGrayScale(doc: Document, settings: GrayScaleSettings | null) {
  const root = doc.documentElement
  if (!settings) {
    for (const step of TUNABLE_STEPS) root.style.removeProperty(`--color-gray-${step}`)
    return
  }
  const scale = grayScale(settings)
  for (const step of TUNABLE_STEPS) root.style.setProperty(`--color-gray-${step}`, scale[step])
}

// Kept between pages and reloads while you try things. Only the editor (a
// local tool) writes it, so visitors never get it.
export const GRAY_SCALE_STORAGE_KEY = "askmax-gray-scale"

export function loadGrayScale(): GrayScaleSettings | null {
  try {
    const saved = JSON.parse(localStorage.getItem(GRAY_SCALE_STORAGE_KEY) ?? "null")
    return saved && typeof saved.hue === "number" && saved.saturation ? saved : null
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

// For a person: hue, each step's saturation and the color it gives
export function grayScaleSummary(settings: GrayScaleSettings) {
  const scale = grayScale(settings)
  return [
    `Gray scale: hue ${settings.hue}`,
    ...TUNABLE_STEPS.map((step) => `gray-${step}: saturation ${settings.saturation[step]}% → ${scale[step]}`),
  ].join("\n")
}
