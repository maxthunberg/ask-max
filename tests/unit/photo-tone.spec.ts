import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { TONE_STEPS, hexToRgb, toneLut, tonePixels } from '../../design-system/lib/photo-tone';

const root = join(__dirname, '../..');
const css = readFileSync(join(root, 'styles/globals.css'), 'utf8');
const cssSteps = TONE_STEPS.map((step) => ({ step, rgb: hexToRgb(css.match(new RegExp(`--color-gray-${step}:\\s*(#[0-9a-f]{6})`, 'i'))![1]) }));
const lum = ([r, g, b]: number[]) => 0.3 * r + 0.59 * g + 0.11 * b;

test('toning keeps the lightness and gives each gray step its own color', () => {
  const lut = toneLut(cssSteps);
  for (let l = 0; l < 256; l += 5) expect(Math.abs(lum([lut[l * 3], lut[l * 3 + 1], lut[l * 3 + 2]]) - l)).toBeLessThan(1.5);
  for (const { step, rgb } of cssSteps) {
    const l = Math.round(lum(rgb));
    const toned = [lut[l * 3], lut[l * 3 + 1], lut[l * 3 + 2]];
    toned.forEach((v, i) => expect(Math.abs(v - rgb[i]), `gray-${step}`).toBeLessThanOrEqual(3));
  }
});

for (const mode of ['dark', 'light']) test(`the ${mode} mode photo on the site is toned for the gray scale in the CSS (else: npm run photo:tone)`, async () => {
  const read = (file: string) => sharp(join(root, file)).toColourspace('srgb').ensureAlpha().raw().toBuffer();
  const [gray, site] = await Promise.all([read(`scripts/photo/max-profile-${mode}.png`), read(`public/images/max-profile-${mode}.webp`)]);
  tonePixels(gray, toneLut(cssSteps));
  let diff = 0;
  let n = 0;
  for (let i = 0; i < gray.length; i += 4 * 101) {
    if (gray[i + 3] < 250) continue;
    for (let c = 0; c < 3; c++) diff += Math.abs(gray[i + c] - site[i + c]);
    n += 3;
  }
  // WebP is lossy: a few levels off on average, a changed gray scale is far more
  expect(diff / n).toBeLessThan(4);
});
