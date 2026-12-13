// The color tester's other colors: primary and support. Each is a token from
// design-system/tokens.ts with a dark mode value and, when it differs, a
// light mode value. Overrides are what you've changed; the rest stays as in
// styles/globals.css. No React here, so the tester and tests can share it.

import { colorGroups, type ColorToken } from "../tokens"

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

export const COLOR_GROUPS: { id: "primary" | "support"; title: string; colors: TesterColor[] }[] = [
  {
    id: "primary",
    title: "Primary",
    colors: [tester("primary", "text-on"), tester("primary-hover", "text-on"), tester("primary-active", "text-on"), tester("ring", "on-page", 3)],
  },
  {
    id: "support",
    title: "Support",
    colors: [
      tester("highlight", "on-page"),
      tester("link", "on-page"),
      tester("destructive", "on-page"),
      tester("gold", "on-page", 3),
      tester("signal", "on-page", 3),
    ],
  },
]

export const TESTER_COLORS = COLOR_GROUPS.flatMap((g) => g.colors)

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
export function applyColorOverrides(doc: Document, overrides: ColorOverrides | null, mode: ColorMode) {
  const root = doc.documentElement
  for (const color of TESTER_COLORS) {
    const changed = overrides?.[color.key]
    if (changed && (changed.dark || changed.light)) root.style.setProperty(`--color-${color.key}`, colorValue(color, mode, overrides!))
    else root.style.removeProperty(`--color-${color.key}`)
  }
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
export function colorOverridesCss(overrides: ColorOverrides) {
  const dark: string[] = []
  const light: string[] = []
  for (const color of TESTER_COLORS) {
    const o = overrides[color.key]
    if (!o) continue
    if (o.dark) dark.push(`  --color-${color.key}: ${o.dark};`)
    if (o.light && color.light) light.push(`  --color-${color.key}: ${o.light};`)
  }
  return [
    dark.length ? `@theme static {\n${dark.join("\n")}\n}` : "",
    light.length ? `:root[data-theme="light"] {\n${light.join("\n")}\n}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
}

// For a person: every color, dark and light, changed ones marked
export function colorOverridesSummary(overrides: ColorOverrides) {
  return COLOR_GROUPS.flatMap((g) => [
    `${g.title}:`,
    ...g.colors.map((c) => {
      const dark = colorValue(c, "dark", overrides)
      const changed = overrides[c.key] ? " (changed)" : ""
      return c.light ? `  ${c.key}: dark ${dark}, light ${colorValue(c, "light", overrides)}${changed}` : `  ${c.key}: ${dark}${changed}`
    }),
  ]).join("\n")
}
