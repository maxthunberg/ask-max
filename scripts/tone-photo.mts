// Writes the hero photos toned with the gray scale in styles/globals.css, one
// for each mode: scripts/photo/max-profile-{dark,light}.png (the photo's
// lightness, no color; the light one is cut out for a light page) in,
// public/images/max-profile-{dark,light}.webp out. Run after changing the
// gray scale or a photo: npm run photo:tone
//
// The same toning as the site does live while you try colors in the color
// tester (design-system/decor/gray-scale-photo.tsx), so with the colors in
// the CSS the two look the same and nothing changes when the page loads.

import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { TONE_STEPS, hexToRgb, toneLut, tonePixels } from '../design-system/lib/photo-tone.ts'

const css = readFileSync('styles/globals.css', 'utf8')
const steps = TONE_STEPS.map((step) => {
  const hex = css.match(new RegExp(`--color-gray-${step}:\\s*(#[0-9a-fA-F]{6})`))?.[1]
  if (!hex) throw new Error(`No --color-gray-${step} in styles/globals.css`)
  return { step, rgb: hexToRgb(hex) }
})
const lut = toneLut(steps)

for (const mode of ['dark', 'light']) {
  const { data, info } = await sharp(`scripts/photo/max-profile-${mode}.png`)
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  tonePixels(data, lut)
  const out = `public/images/max-profile-${mode}.webp`
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    // Sharp enough at twice the size it's shown
    .webp({ quality: 92, alphaQuality: 100, effort: 6 })
    .toFile(out)
  console.log(`${out}: ${info.width}x${info.height}, toned with the gray scale in the CSS`)
}
