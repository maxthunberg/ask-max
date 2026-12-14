// Examples in the color tester: whole looks to try in one click, a gray
// scale and the colors together. The first is the site as it is (the values
// in styles/globals.css). Looks you add are kept in this browser, after
// these. No React here, so tests can read them.

import { GRAY_SCALE_DEFAULTS, type GrayScaleSettings } from "./gray-scale"
import { isHex, type ColorOverrides } from "./color-tester"

export type ColorPreset = {
  id: string
  name: string
  /** null: the gray scale in the CSS */
  gray: GrayScaleSettings | null
  /** Only the colors that differ from the CSS */
  colors: ColorOverrides
}

export const PRESETS: ColorPreset[] = [
  { id: "current", name: "Current", gray: null, colors: {} },
  {
    id: "lemon-magenta",
    name: "Lemon and magenta",
    gray: { hue: 63, saturation: 100, opacity: { 3: 100, 5: 65, 10: 35, 15: 25, 20: 17, 50: 10, 80: 17, 85: 25, 90: 35, 95: 65, 97: 100 } },
    colors: {
      primary: { dark: "#bb3088" },
      "primary-hover": { dark: "#9f2974" },
      "primary-active": { dark: "#83225f" },
    },
  },
  {
    id: "blue-teal",
    name: "Blue and teal",
    gray: { hue: 217, saturation: 100, opacity: { 3: 60, 5: 40, 10: 30, 15: 20, 20: 17, 50: 10, 80: 17, 85: 20, 90: 30, 95: 40, 97: 60 } },
    colors: {
      primary: { dark: "#59cfc7" },
      "primary-hover": { dark: "#72d6cf" },
      "primary-active": { dark: "#8bddd8" },
      ring: { dark: "#8cbce8", light: "#325d86" },
    },
  },
]

// The same keys in the same order, so two looks compare as text
const sorted = (o: ColorOverrides) =>
  Object.keys(o)
    .sort()
    .map((k) => [k, o[k].dark ?? null, o[k].light ?? null])

/** Is this preset what the tester shows now? */
export function isPresetActive(preset: ColorPreset, gray: GrayScaleSettings | null, colors: ColorOverrides) {
  const grayNow = JSON.stringify(gray ?? GRAY_SCALE_DEFAULTS)
  const grayPreset = JSON.stringify(preset.gray ?? GRAY_SCALE_DEFAULTS)
  return grayNow === grayPreset && JSON.stringify(sorted(colors)) === JSON.stringify(sorted(preset.colors))
}

// The looks you add, kept in this browser until you remove them
export const EXAMPLES_STORAGE_KEY = "askmax-color-examples"

const isGray = (g: unknown): g is GrayScaleSettings =>
  !!g &&
  typeof g === "object" &&
  typeof (g as GrayScaleSettings).hue === "number" &&
  typeof (g as GrayScaleSettings).saturation === "number" &&
  !!(g as GrayScaleSettings).opacity &&
  typeof (g as GrayScaleSettings).opacity === "object"

// Each changed color: a dark and/or a light value, both hex
const isColors = (c: unknown): c is ColorOverrides =>
  !!c &&
  typeof c === "object" &&
  !Array.isArray(c) &&
  Object.values(c).every(
    (v) =>
      !!v &&
      typeof v === "object" &&
      Object.entries(v).every(([mode, hex]) => (mode === "dark" || mode === "light") && typeof hex === "string" && isHex(hex)),
  )

/** The saved examples in what storage holds; anything that doesn't fit is left out */
export function parseSavedExamples(raw: unknown): ColorPreset[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (e): e is ColorPreset =>
      !!e &&
      typeof e === "object" &&
      typeof e.id === "string" &&
      typeof e.name === "string" &&
      (e.gray === null || isGray(e.gray)) &&
      isColors(e.colors),
  )
}

export function loadSavedExamples(): ColorPreset[] {
  try {
    return parseSavedExamples(JSON.parse(localStorage.getItem(EXAMPLES_STORAGE_KEY) ?? "null"))
  } catch {
    return []
  }
}

export function saveSavedExamples(examples: ColorPreset[]) {
  try {
    if (examples.length) localStorage.setItem(EXAMPLES_STORAGE_KEY, JSON.stringify(examples))
    else localStorage.removeItem(EXAMPLES_STORAGE_KEY)
  } catch {
    // No storage: it still works, just isn't remembered
  }
}

/** A name for the next one: My example 1, 2 and so on, never one in use */
export function nextExampleName(examples: ColorPreset[]) {
  const names = new Set(examples.map((e) => e.name))
  let n = 1
  while (names.has(`My example ${n}`)) n++
  return `My example ${n}`
}

/** The look the tester shows now, as an example with this name */
export function newExample(name: string, gray: GrayScaleSettings | null, colors: ColorOverrides): ColorPreset {
  return { id: `saved-${Date.now().toString(36)}`, name: name.trim(), gray, colors }
}
