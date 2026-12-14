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
import { GRAY_SCALE_DEFAULTS, grayScale } from '../../design-system/tools/gray-scale';
import { PRESETS, isPresetActive, nextExampleName, parseSavedExamples } from '../../design-system/tools/presets';
import { studioReturnPath } from '../../design-system/tools/paths';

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

test('the CSS follows the rule: text on primary, highlight and the feedback colors is the gray with the most contrast, at least 4.5:1', () => {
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

test('Examples: Current first and as in the CSS, Lemon and magenta gives its exact colors', () => {
  expect(PRESETS[0]).toMatchObject({ id: 'current', gray: null, colors: {} });
  expect(isPresetActive(PRESETS[0], null, {})).toBe(true);
  expect(isPresetActive(PRESETS[0], GRAY_SCALE_DEFAULTS, {})).toBe(true);

  const favorite = PRESETS.find((p) => p.id === 'lemon-magenta')!;
  expect(grayScale(favorite.gray!)).toMatchObject({
    3: '#fcffc2', 5: '#f7fbb8', 10: '#ebeea7', 15: '#dde1a3', 20: '#cfd1a9', 50: '#818173',
    80: '#34342a', 85: '#27281d', 90: '#1a1b11', 95: '#0d0e04', 97: '#080900',
  });
  // Hover and active are what the tester itself makes from the primary
  const states = primaryStates(favorite.colors.primary.dark!, textEnds(favorite.gray!));
  expect(favorite.colors['primary-hover'].dark).toBe(states['primary-hover']);
  expect(favorite.colors['primary-active'].dark).toBe(states['primary-active']);
  expect(isPresetActive(favorite, favorite.gray, favorite.colors)).toBe(true);
  expect(isPresetActive(favorite, null, favorite.colors)).toBe(false);
});

test('Examples: Blue and teal gives its exact colors, dark text on its primary', () => {
  const favorite = PRESETS.find((p) => p.id === 'blue-teal')!;
  expect(PRESETS.map((p) => p.id)).toEqual(['current', 'lemon-magenta', 'blue-teal']);
  expect(grayScale(favorite.gray!)).toMatchObject({
    3: '#f5f8fc', 5: '#f0f3f7', 10: '#e2e6ed', 15: '#d5d9e0', 20: '#c8cdd5', 50: '#79808c',
    80: '#2a3444', 85: '#1f2735', 90: '#121b29', 95: '#080d17', 97: '#030811',
  });
  const ends = textEnds(favorite.gray!);
  const states = primaryStates(favorite.colors.primary.dark!, ends);
  expect(favorite.colors['primary-hover'].dark).toBe(states['primary-hover']);
  expect(favorite.colors['primary-active'].dark).toBe(states['primary-active']);
  const text = textOn(TEXT_ON[0], 'dark', favorite.colors, ends);
  expect(text.end).toBe('dark');
  expect(text.ratio).toBeCloseTo(10.7, 1);
});

test('Examples you add: only what fits is read back, and a new one gets a name not in use', () => {
  const ok = { id: 'saved-1', name: 'Mine', gray: PRESETS[1].gray, colors: { primary: { dark: '#123456' } } };
  const plain = { id: 'saved-2', name: 'Plain', gray: null, colors: {} };
  expect(parseSavedExamples([ok, plain])).toEqual([ok, plain]);
  expect(parseSavedExamples(null)).toEqual([]);
  expect(parseSavedExamples({ ok })).toEqual([]);
  expect(parseSavedExamples([ok, { id: 3, name: 'x', gray: null, colors: {} }, { ...ok, gray: { hue: 1 } }, { ...ok, colors: [] }, null])).toEqual([ok]);

  expect(nextExampleName([])).toBe('My example 1');
  expect(nextExampleName([{ ...plain, name: 'My example 1' }, { ...plain, name: 'My example 3' }])).toBe('My example 2');
});

test('Examples you add: colors that are not hex are not read back', () => {
  const base = { id: 'saved-1', name: 'Mine', gray: null };
  expect(parseSavedExamples([{ ...base, colors: { primary: { dark: 'red; background: url(x)' } } }])).toEqual([]);
  expect(parseSavedExamples([{ ...base, colors: { primary: { other: '#123456' } } }])).toEqual([]);
  expect(parseSavedExamples([{ ...base, colors: { primary: '#123456' } }])).toEqual([]);
  expect(parseSavedExamples([{ ...base, colors: { ring: { dark: '#8cbce8', light: '#325d86' } } }])).toHaveLength(1);
});

test('closing the full screen tester goes back only to a page on this site', () => {
  const back = (from: string) => studioReturnPath(`?from=${encodeURIComponent(from)}`);
  expect(back('/?who=volvo#top')).toBe('/?who=volvo#top');
  expect(back('/design-system')).toBe('/design-system');
  for (const away of ['//evil.com', '/\\evil.com', '/\t/evil.com', 'https://evil.com', 'javascript:alert(1)', '/design-system/color-tester?from=/']) {
    expect(back(away), away).toBe('/design-system#color-tester');
  }
  expect(studioReturnPath('')).toBe('/design-system#color-tester');
});
