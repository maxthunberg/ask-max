// The color tester's other colors: primary, support (feedback) and other. Each is a token from
// design-system/tokens.ts with a dark mode value and, when it differs, a
// light mode value. Overrides are what you've changed; the rest stays as in
// styles/globals.css. No React here, so the tester and tests can share it.

import { colorGroups, type ColorToken } from "../tokens"
import { GRAY_SCALE_DEFAULTS, grayScale, type GrayScaleSettings } from "./gray-scale"
import { notifyColorChange } from "../theme-script"

export type ColorMode = "dark" | "light"

export type TesterColor = {
  key: string
  name: string
  usage: string
  dark: string
  /** Only when light mode has its own value */
  light?: string
  /** What the contrast is measured against: text on the color (buttons), or
   * the color on the page (text, links, focus) */
  contrast: "text-on" | "on-page"
  /** WCAG: 4.5 for text, 3 for focus rings and decor */
  minContrast: number
}

const tokenByKey = new Map<string, ColorToken>(
  colorGroups.flatMap((g) => g.tokens).map((t) => [t.cssVar.replace("--color-", ""), t])
)

function tester(key: string, contrast: TesterColor["contrast"], minContrast = 4.5): TesterColor {
  const t = tokenByKey.get(key)
  if (!t) throw new Error(`No color token ${key} in tokens.ts`)
  return { key, name: t.name, usage: t.usage, dark: t.value, light: t.light, contrast, minContrast }
}

export const COLOR_GROUPS: { id: "primary" | "support" | "other"; title: string; colors: TesterColor[] }[] = [
  {
    id: "primary",
    title: "Primary",
    colors: [tester("primary", "text-on"), tester("primary-hover", "text-on"), tester("primary-active", "text-on"), tester("ring", "on-page", 3)],
  },
  {
    // Feedback: what went wrong, needs care, is worth knowing or went well
    id: "support",
    title: "Support",
    colors: [
      tester("error", "on-page"),
      tester("warning", "on-page"),
      tester("info", "on-page"),
      tester("success", "on-page"),
    ],
  },
  {
    // The rest: highlight, links and the light along the cables
    id: "other",
    title: "Other",
    colors: [tester("highlight", "on-page"), tester("link", "on-page"), tester("signal", "on-page", 3)],
  },
]

export const TESTER_COLORS = COLOR_GROUPS.flatMap((g) => g.colors)

const testerByKey = new Map(TESTER_COLORS.map((c) => [c.key, c]))

// Text on a color (buttons, badges) follows WCAG by itself: one end of the
// gray scale or the other, light gray-3 or dark gray-97, whichever has the
// most contrast with the color. A light primary gets dark text, a dark one
// light text. Hover and active go with primary: one text color for all
// three, the one that does best on the worst of them.
export type TextEnd = "light" | "dark"
export const TEXT_STEPS = { light: 3, dark: 97 } as const
/** The two text colors as hex, from the gray scale in use */
export type TextEnds = Record<TextEnd, string>

export function textEnds(settings: GrayScaleSettings = GRAY_SCALE_DEFAULTS): TextEnds {
  const scale = grayScale(settings)
  return { light: scale[TEXT_STEPS.light], dark: scale[TEXT_STEPS.dark] }
}

export const textVar = (end: TextEnd) => `var(--color-gray-${TEXT_STEPS[end]})`

export const TEXT_ON: { key: string; on: string[] }[] = [
  { key: "primary-foreground", on: ["primary", "primary-hover", "primary-active"] },
  { key: "highlight-foreground", on: ["highlight"] },
  { key: "error-foreground", on: ["error"] },
  { key: "warning-foreground", on: ["warning"] },
  { key: "info-foreground", on: ["info"] },
  { key: "success-foreground", on: ["success"] },
]

/** The text for a set of colors: the end whose lowest contrast is highest */
export function pickText(colors: string[], ends: TextEnds): { end: TextEnd; ratio: number } {
  const worst = (text: string) => Math.min(...colors.map((c) => contrastRatio(text, c)))
  const light = worst(ends.light)
  const dark = worst(ends.dark)
  return light >= dark ? { end: "light", ratio: light } : { end: "dark", ratio: dark }
}

/** The text on a TEXT_ON entry in a mode, with what you've changed */
export function textOn(entry: (typeof TEXT_ON)[number], mode: ColorMode, overrides: ColorOverrides, ends: TextEnds) {
  return pickText(entry.on.map((k) => colorValue(testerByKey.get(k)!, mode, overrides)), ends)
}

/** Has its own light value when one of its colors has */
export const textHasLight = (entry: (typeof TEXT_ON)[number]) => entry.on.some((k) => testerByKey.get(k)!.light)

const textChanged = (entry: (typeof TEXT_ON)[number], overrides: ColorOverrides) => entry.on.some((k) => overrides[k])

// Hover and active follow primary: 15% and 30% further from its text, so
// their contrast only grows. Light text: darker, as on the site today. Dark
// text: lighter.
export const STATE_STEPS = { "primary-hover": 0.15, "primary-active": 0.3 } as const

export function primaryStates(primary: string, ends: TextEnds): Record<keyof typeof STATE_STEPS, string> {
  const toward = pickText([primary], ends).end === "light" ? "#000000" : "#ffffff"
  const mix = (amount: number) =>
    "#" +
    [1, 3, 5]
      .map((i) => {
        const a = parseInt(primary.slice(i, i + 2), 16)
        const b = parseInt(toward.slice(i, i + 2), 16)
        return Math.round(a + (b - a) * amount).toString(16).padStart(2, "0")
      })
      .join("")
  return { "primary-hover": mix(STATE_STEPS["primary-hover"]), "primary-active": mix(STATE_STEPS["primary-active"]) }
}

/** The TEXT_ON entry a color leads (primary, highlight, error and the rest) */
export const textLedBy = (key: string) => TEXT_ON.find((t) => t.on[0] === key)
/** The TEXT_ON entry a color belongs to */
export const textFor = (key: string) => TEXT_ON.find((t) => t.on.includes(key))

/** Changed colors only: key → dark and/or light value */
export type ColorOverrides = Record<string, { dark?: string; light?: string }>

// The value a color has in a mode, with the overrides
export function colorValue(color: TesterColor, mode: ColorMode, overrides: ColorOverrides) {
  const o = overrides[color.key]
  if (mode === "light" && color.light) return o?.light ?? color.light
  return o?.dark ?? color.dark
}

// Sets the changed colors on a document (the page or an example iframe) for
// its mode. Colors without their own light value use the dark one in both.
// Text on a changed color is picked again for it.
export function applyColorOverrides(doc: Document, overrides: ColorOverrides | null, mode: ColorMode, ends: TextEnds = textEnds()) {
  const root = doc.documentElement
  for (const color of TESTER_COLORS) {
    const changed = overrides?.[color.key]
    if (changed && (changed.dark || changed.light)) root.style.setProperty(`--color-${color.key}`, colorValue(color, mode, overrides!))
    else root.style.removeProperty(`--color-${color.key}`)
  }
  for (const entry of TEXT_ON) {
    if (overrides && textChanged(entry, overrides)) root.style.setProperty(`--color-${entry.key}`, textVar(textOn(entry, mode, overrides, ends).end))
    else root.style.removeProperty(`--color-${entry.key}`)
  }
  // The cables and the photo read the colors again
  notifyColorChange(doc)
}

export const COLOR_STORAGE_KEY = "askmax-color-tester"

export function loadColorOverrides(): ColorOverrides | null {
  try {
    const saved = JSON.parse(localStorage.getItem(COLOR_STORAGE_KEY) ?? "null")
    return saved && typeof saved === "object" && Object.keys(saved).length ? saved : null
  } catch {
    return null
  }
}

export function saveColorOverrides(overrides: ColorOverrides | null) {
  try {
    if (overrides && Object.keys(overrides).length) localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(overrides))
    else localStorage.removeItem(COLOR_STORAGE_KEY)
  } catch {
    // No storage: it still works, just isn't remembered
  }
}

// WCAG contrast ratio between two hex colors
export function contrastRatio(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v)

// For styles/globals.css: the dark values for @theme, the light ones for the
// [data-theme="light"] block. Only what was changed.
export function colorOverridesCss(overrides: ColorOverrides, ends: TextEnds = textEnds()) {
  const dark: string[] = []
  const light: string[] = []
  for (const color of TESTER_COLORS) {
    const o = overrides[color.key]
    if (!o) continue
    if (o.dark) dark.push(`  --color-${color.key}: ${o.dark};`)
    if (o.light && color.light) light.push(`  --color-${color.key}: ${o.light};`)
  }
  for (const entry of TEXT_ON) {
    if (!textChanged(entry, overrides)) continue
    dark.push(`  --color-${entry.key}: ${textVar(textOn(entry, "dark", overrides, ends).end)};`)
    if (textHasLight(entry)) light.push(`  --color-${entry.key}: ${textVar(textOn(entry, "light", overrides, ends).end)};`)
  }
  return [
    dark.length ? `@theme static {\n${dark.join("\n")}\n}` : "",
    light.length ? `:root[data-theme="light"] {\n${light.join("\n")}\n}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
}

// For a person: every color, dark and light, changed ones marked
export function colorOverridesSummary(overrides: ColorOverrides, ends: TextEnds = textEnds()) {
  const text = (entry: (typeof TEXT_ON)[number], mode: ColorMode) => {
    const t = textOn(entry, mode, overrides, ends)
    return `gray-${TEXT_STEPS[t.end]} (${t.ratio.toFixed(1)}:1)`
  }
  const texts = TEXT_ON.map((e) =>
    textHasLight(e) ? `  ${e.key}: dark ${text(e, "dark")}, light ${text(e, "light")}` : `  ${e.key}: ${text(e, "dark")}`
  )
  return COLOR_GROUPS.flatMap((g) => [
    `${g.title}:`,
    ...g.colors.map((c) => {
      const dark = colorValue(c, "dark", overrides)
      const changed = overrides[c.key] ? " (changed)" : ""
      return c.light ? `  ${c.key}: dark ${dark}, light ${colorValue(c, "light", overrides)}${changed}` : `  ${c.key}: ${dark}${changed}`
    }),
  ])
    .concat(["Text on them, by contrast:", ...texts])
    .join("\n")
}
