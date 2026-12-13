import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { TESTER_COLORS, colorOverridesCss, colorValue, contrastRatio } from '../../design-system/tools/color-tester';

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
    '@theme static {\n  --color-primary: #2266cc;\n}\n\n:root[data-theme="light"] {\n  --color-link: #003399;\n}',
  );
});

test('contrast ratio', () => {
  expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
});
