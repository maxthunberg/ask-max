import { expect, test } from '@playwright/test';
import { catalogByName } from '../../design-system/a2ui/catalog';
import { safeHref } from '../../design-system/a2ui/data';
import { patterns, usage } from '../../design-system/a2ui/guidelines';
import { applyMessages } from '../../design-system/a2ui/surface';

// The guidelines follow the catalog: every component has usage advice, and
// every pattern example is a surface the agent could send today.

test.describe('A2UI guidelines', () => {
  test('every catalog component has usage advice, and only those', () => {
    expect(Object.keys(usage).sort()).toEqual(Object.keys(catalogByName).sort());
  });

  for (const pattern of patterns) {
    test(`pattern "${pattern.id}": a valid surface with components available now`, () => {
      const { components } = pattern.example;
      if (components.length === 0) return;
      expect(components.length).toBeLessThanOrEqual(12);
      for (const c of components) expect(usage[c.component]?.availability, c.component).toBe('now');
      const { state, errors } = applyMessages({}, [{ version: '1.0', createSurface: { surfaceId: pattern.id, catalogId: 'ask-max:v1', components } }]);
      expect(errors).toEqual([]);
      expect(state[pattern.id].components.root).toBeTruthy();
      for (const c of components) if (c.component === 'LinkCard') expect(safeHref(String(c.url)), String(c.url)).not.toBeNull();
    });
  }
});
