import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import {
  TESTER_COLORS,
  TEXT_ON,
  colorOverridesCss,
  colorValue,
  contrastRatio,
  pickText,
  primaryStates,
  textEnds,
  textHasLight,
  textOn,
  textVar,
} from '../../design-system/tools/color-tester';

const css = readFileSync(join(__dirname, '../../styles/globals.css'), 'utf8');
const byKey = (key: string) => TESTER_COLORS.find((c) => c.key === key)!;

test('the tester starts from the colors in the CSS, dark and light', () => {
  const light = css.slice(css.indexOf(':root[data-theme="light"]'));
  for (const color of TESTER_COLORS) {
    expect(css).toContain(`--color-${color.key}: ${color.dark};`);
    if (color.light) expect(light).toContain(`--color-${color.key}: ${color.light};`);
  }
});

test('a color without its own light value uses the dark one in both modes', () => {
  const primary = byKey('primary');
  expect(primary.light).toBeUndefined();
  expect(colorValue(primary, 'light', { primary: { dark: '#2266cc' } })).toBe('#2266cc');

  const link = byKey('link');
  const changed = { link: { light: '#003399' } };
  expect(colorValue(link, 'light', changed)).toBe('#003399');
  expect(colorValue(link, 'dark', changed)).toBe(link.dark);
});

test('Copy CSS gives only what was changed, light values in the light block', () => {
  expect(colorOverridesCss({})).toBe('');
  expect(colorOverridesCss({ primary: { dark: '#2266cc' }, link: { light: '#003399' } })).toBe(
    '@theme static {\n  --color-primary: #2266cc;\n  --color-primary-foreground: var(--color-gray-3);\n}\n\n:root[data-theme="light"] {\n  --color-link: #003399;\n}',
  );
});

test('contrast ratio', () => {
  expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
});

test('text on a color: light on dark colors, dark on light ones, whichever has more contrast', () => {
  const ends = textEnds();
  expect(pickText(['#1f7a4d'], ends).end).toBe('light');
  expect(pickText(['#9be3b8'], ends).end).toBe('dark');
  expect(pickText(['#ffffff'], ends).end).toBe('dark');
  expect(pickText(['#000000'], ends).end).toBe('light');
  // One text for primary, hover and active: the best on the worst of them
  const primary = TEXT_ON.find((t) => t.key === 'primary-foreground')!;
  const light = textOn(primary, 'dark', { primary: { dark: '#7fd4a3' }, 'primary-hover': { dark: '#5fbf88' }, 'primary-active': { dark: '#3f9c66' } }, ends);
  expect(light.end).toBe('dark');
  expect(light.ratio).toBeCloseTo(Math.min(...['#7fd4a3', '#5fbf88', '#3f9c66'].map((c) => contrastRatio(ends.dark, c))), 5);
});

test('the CSS follows the rule: text on primary, highlight and destructive is the gray with the most contrast, at least 4.5:1', () => {
  const lightBlock = css.slice(css.indexOf(':root[data-theme="light"]'));
  const ends = textEnds();
  for (const entry of TEXT_ON) {
    const dark = textOn(entry, 'dark', {}, ends);
    expect(css, entry.key).toContain(`--color-${entry.key}: ${textVar(dark.end)};`);
    expect(dark.ratio, entry.key).toBeGreaterThanOrEqual(4.5);
    if (textHasLight(entry)) {
      const light = textOn(entry, 'light', {}, ends);
      expect(lightBlock, entry.key + ' light').toContain(`--color-${entry.key}: ${textVar(light.end)};`);
      expect(light.ratio, entry.key + ' light').toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('hover and active follow primary, away from its text, so their contrast only grows', () => {
  const ends = textEnds();
  // Dark primary, light text: darker states
  expect(primaryStates('#1f7a4d', ends)).toEqual({ 'primary-hover': '#1a6841', 'primary-active': '#165536' });
  // Light primary, dark text: lighter states
  expect(primaryStates('#9be3b8', ends)).toEqual({ 'primary-hover': '#aae7c3', 'primary-active': '#b9ebcd' });
  for (const primary of ['#1f7a4d', '#9be3b8', '#2266cc', '#e4be3a', '#777777']) {
    const text = ends[pickText([primary], ends).end];
    const states = Object.values(primaryStates(primary, ends));
    for (const s of states) expect(contrastRatio(text, s)).toBeGreaterThanOrEqual(contrastRatio(text, primary));
  }
});
