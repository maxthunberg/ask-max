// Tones a photo with the gray scale, like a gradient map: each pixel gets the
// gray scale's color for its lightness. The scale's own color layer is in
// blend mode Color (design-system/tools/gray-scale.ts), so lightness decides
// everything and a photo toned once can be toned again from its own pixels.
// Strongest toward black and white, faint in the middle, like the scale.
//
// Plain TypeScript without imports: the site runs it in the browser
// (decor/gray-scale-photo.tsx) and scripts/tone-photo.ts runs it in Node to
// write the photo for the colors in styles/globals.css.

export type Rgb = [number, number, number]

/** The gray scale's steps, 0 (white) to 100 (black), and their colors (0-255) */
export type ToneSteps = { step: number; rgb: Rgb }[]

export const TONE_STEPS = [0, 3, 5, 10, 15, 20, 50, 80, 85, 90, 95, 97, 100]

// Luminosity as blend mode Color sees it (W3C compositing), 0-255
const luminosity = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b

/** For each lightness 0-255, the color to give it: r, g, b after each other */
export function toneLut(steps: ToneSteps): Uint8ClampedArray {
  // From dark to light, each with how far its color is from a neutral gray
  const stops = steps
    .map(({ rgb }) => {
      const l = luminosity(...rgb)
      return { l, offset: rgb.map((v) => v - l) as Rgb }
    })
    .sort((a, b) => a.l - b.l)
  const lut = new Uint8ClampedArray(256 * 3)
  for (let l = 0; l < 256; l++) {
    let i = 0
    while (i < stops.length - 2 && stops[i + 1].l < l) i++
    const a = stops[i]
    const b = stops[i + 1]
    const t = b.l === a.l ? 0 : Math.min(1, Math.max(0, (l - a.l) / (b.l - a.l)))
    // The tint moves smoothly between the steps, the lightness stays
    for (let c = 0; c < 3; c++) lut[l * 3 + c] = Math.round(l + a.offset[c] + (b.offset[c] - a.offset[c]) * t)
  }
  return lut
}

/** Tones RGBA pixels in place. Transparent pixels keep their alpha */
export function tonePixels(pixels: Uint8ClampedArray | Uint8Array, lut: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    const l = Math.round(luminosity(pixels[i], pixels[i + 1], pixels[i + 2]))
    pixels[i] = lut[l * 3]
    pixels[i + 1] = lut[l * 3 + 1]
    pixels[i + 2] = lut[l * 3 + 2]
  }
}

export const hexToRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
