import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { GRAY_SCALE_DEFAULTS, GRAY_STEPS, grayScale, hsbToHex, luminosity } from '../../design-system/tools/gray-scale';

// The gray scale editor starts from GRAY_SCALE_DEFAULTS; the site uses the
// values in styles/globals.css. They must be the same scale.

test('the editor defaults give the gray scale in globals.css', () => {
  const css = readFileSync(join(__dirname, '..', '..', 'styles', 'globals.css'), 'utf8');
  const scale = grayScale(GRAY_SCALE_DEFAULTS);
  for (const step of GRAY_STEPS) {
    const match = css.match(new RegExp(`--color-gray-${step}: (#[0-9a-f]{6});`));
    expect(match?.[1], `gray-${step}`).toBe(scale[step]);
  }
});

test('HSB like Figma', () => {
  expect(hsbToHex(0, 0, 100)).toBe('#ffffff');
  expect(hsbToHex(0, 100, 100)).toBe('#ff0000');
  expect(hsbToHex(30, 100, 100)).toBe('#ff8000');
  expect(hsbToHex(120, 100, 50)).toBe('#008000');
  expect(hsbToHex(390, 100, 100)).toBe('#ff8000');
});

test('blend mode Color: every step keeps the lightness of its neutral gray, whatever the hue', () => {
  for (const hue of [0, 30, 120, 240, 330]) {
    const scale = grayScale({ ...GRAY_SCALE_DEFAULTS, hue });
    for (const step of GRAY_STEPS) {
      const rgb = [1, 3, 5].map((i) => parseInt(scale[step].slice(i, i + 2), 16) / 255) as [number, number, number];
      expect(Math.abs(luminosity(rgb) - (1 - step / 100)), `hue ${hue}, gray-${step}`).toBeLessThan(0.006);
    }
  }
});
