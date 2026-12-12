#!/usr/bin/env node
// Keeps the site on the design system. Run with `npm run lint:ds`.
//
// 1. Outside design-system/ and styles/: no hardcoded colors, font sizes,
//    line heights, radii, z-indexes, durations or easings, no scale on press.
//    Use the tokens (bg-primary, text-caption, rounded-lg, z-(--z-modal),
//    duration-base) and the components instead. Layout sizes in px (a photo
//    that is 526px wide) are fine.
// 2. design-system/tokens.ts describes the same colors as the @theme block in
//    styles/globals.css, with the same values, and the light mode values as
//    the [data-theme="light"] block.
//
// A line can opt out with a comment containing "ds-allow" and the reason.

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(import.meta.url), '..', '..')
const scanDirs = ['app', 'components', 'utils']
const skip = [join('app', 'design-system')] // the design system's own page

const rules = [
  { name: 'hex color', re: /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![\w-])/, hint: 'use a color token, like text-foreground or var(--color-primary)' },
  { name: 'rgb color', re: /\brgba?\(\s*\d/, hint: 'use a color token, with /opacity if needed (bg-primary/60)' },
  { name: 'arbitrary color', re: /\b(?:bg|text|border|ring|fill|stroke|from|to|via)-\[(?:#|rgb|hsl)/, hint: 'use a color token' },
  { name: 'arbitrary font size', re: /\btext-\[\d+(?:\.\d+)?px\]/, hint: 'use Text/Heading or text-xs…2xl, text-caption, text-display' },
  { name: 'arbitrary line height', re: /\bleading-\[\d+(?:\.\d+)?px\]/, hint: 'use the line height of the type style, or leading-4.5 etc.' },
  { name: 'arbitrary radius', re: /\brounded(?:-[trblse]{1,2})?-\[/, hint: 'use rounded-xs…xl' },
  { name: 'arbitrary z-index', re: /\bz-\[\d+\]|zIndex:\s*\d/, hint: 'use a layer, like z-(--z-modal)' },
  { name: 'numeric duration', re: /\bduration-\d+\b/, hint: 'use duration-fast/base/slow/slower' },
  { name: 'easing literal', re: /ease:\s*\[\s*0\.4/, hint: "use ease from '@/design-system/motion'" },
  { name: 'scale on press', re: /\bactive:scale-/, hint: 'pressed states change color, not size' },
  { name: 'font size outside the scale', re: /\btext-(?:caption|7xl|8xl|9xl)\b|fontSize\s*:/, hint: 'sizes are 12, 14, 16, 18, 20 (text) and up to 24, 32, 40, 48, 64 (headings): text-xs…6xl, text-display' },
  { name: 'focus ring without focus-visible', re: /\bfocus:ring\b|\bfocus:ring-\d/, hint: 'use focus-visible:ring-*' },
]

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      if (name === 'node_modules' || name.startsWith('.')) continue
      yield* files(path)
    } else if (/\.(tsx?|css)$/.test(name)) {
      yield path
    }
  }
}

const problems = []
for (const dir of scanDirs) {
  let entries
  try { entries = [...files(join(root, dir))] } catch { continue }
  for (const file of entries) {
    const rel = relative(root, file)
    if (skip.some((s) => rel === s || rel.startsWith(s + sep))) continue
    const lines = readFileSync(file, 'utf8').split(/\r?\n/)
    lines.forEach((line, i) => {
      if (line.includes('ds-allow')) return
      for (const rule of rules) {
        if (rule.re.test(line)) problems.push(`${rel}:${i + 1}  ${rule.name}: ${rule.hint}\n    ${line.trim().slice(0, 140)}`)
      }
    })
  }
}

// Font sizes in globals.css: only the scale
const allowedSizes = new Set([...readFileSync(join(root, 'design-system', 'tokens.ts'), 'utf8').matchAll(/\{ px: (\d+), className/g)].map((m) => m[1]))
const themeForSizes = readFileSync(join(root, 'styles', 'globals.css'), 'utf8')
for (const m of themeForSizes.matchAll(/--text-([a-z0-9]+):\s*(\d+)px/g)) {
  if (!allowedSizes.has(m[2])) problems.push(`styles/globals.css  --text-${m[1]} is ${m[2]}px, not in the type scale (${[...allowedSizes].join(', ')})`)
}

// tokens.ts against globals.css
const css = readFileSync(join(root, 'styles', 'globals.css'), 'utf8')
const theme = css.slice(css.indexOf('@theme static {'), css.indexOf('\n}', css.indexOf('@theme static {')))
const cssColors = new Map([...theme.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], norm(m[2])]))
const tokensTs = readFileSync(join(root, 'design-system', 'tokens.ts'), 'utf8')
const described = new Map([
  ...[...tokensTs.matchAll(/c\('[^']*', '([a-z0-9-]+)', '[a-z]+', '([^']+)'/g)].map((m) => [m[1], norm(m[2])]),
  ...[...tokensTs.matchAll(/\['(\d+)', '(#[0-9a-fA-F]+)'\]/g)].map((m) => [`metal-${m[1]}`, norm(m[2])]),
])
function norm(v) { return v.trim().toLowerCase().replace(/\s+/g, ' ') }

for (const [name, value] of described) {
  if (!cssColors.has(name)) problems.push(`design-system/tokens.ts  --color-${name} is described but missing from styles/globals.css`)
  else if (cssColors.get(name) !== value) problems.push(`design-system/tokens.ts  --color-${name} is ${value} but ${cssColors.get(name)} in styles/globals.css`)
}
for (const name of cssColors.keys()) {
  // Foreground pairs (card-foreground, ...) and secondary follow their surface
  if (name.endsWith('-foreground') && !['muted-foreground', 'subtle-foreground'].includes(name)) continue
  if (name === 'secondary') continue
  if (!described.has(name)) problems.push(`styles/globals.css  --color-${name} is missing from design-system/tokens.ts`)
}

// Light mode: the [data-theme="light"] block against the light values in tokens.ts
const lightStart = css.indexOf(':root[data-theme="light"] {')
const lightCss = lightStart < 0 ? '' : css.slice(lightStart, css.indexOf('\n}', lightStart))
const lightColors = new Map([...lightCss.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], norm(m[2])]))
const describedLight = new Map(
  [...tokensTs.matchAll(/c\('[^']*', '([a-z0-9-]+)', '[a-z]+', '[^']+', '[^']*', '([^']+)'\)/g)].map((m) => [m[1], norm(m[2])])
)
for (const [name, value] of describedLight) {
  if (lightColors.get(name) !== value) problems.push(`design-system/tokens.ts  light --color-${name} is ${value} but ${lightColors.get(name) ?? 'missing'} in the light block of styles/globals.css`)
}
for (const name of lightColors.keys()) {
  if (name.endsWith('-foreground') && !['muted-foreground', 'subtle-foreground'].includes(name)) continue
  if (!describedLight.has(name)) problems.push(`styles/globals.css  light --color-${name} has no light value in design-system/tokens.ts`)
}

if (problems.length) {
  console.error(`Design system check: ${problems.length} problem(s)\n`)
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`Design system check: OK (${cssColors.size} colors, ${lightColors.size} in light mode, ${scanDirs.join(', ')} scanned)`)
