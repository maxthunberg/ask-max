import { expect, test } from '@playwright/test';
import { applyMessages } from '../../design-system/a2ui/surface';
import { catalogByName } from '../../design-system/a2ui/catalog';
import { rendererCapabilities } from '../../design-system/a2ui/use-a2ui';
import { canRenderA2ui, linkCardsSurface, newSurfaceId } from '../../supabase/functions/make-server-2b0a7158/a2ui';

// What the server sends has to work in the site's renderer: the server's
// A2UI builders run through the same code the chat uses.

test.describe('server A2UI', () => {
  test('only pages that say they can draw the Ask Max catalog get A2UI', () => {
    expect(canRenderA2ui({ message: 'x', ...rendererCapabilities })).toBe(true);
    expect(canRenderA2ui({ message: 'x' })).toBe(false);
    expect(canRenderA2ui({ a2uiRendererCapabilities: { '1.0': { supportedCatalogIds: ['other:v1'] } } })).toBe(false);
    expect(canRenderA2ui(null)).toBe(false);
  });

  test('link cards: a valid surface from catalog components only', () => {
    const messages = linkCardsSurface('links-test', [
      { label: 'Example case', description: 'Example description', url: 'https://example.com', emoji: '📁', domain: 'example.com' },
      { label: 'Example profile', url: 'https://example.com/profile' },
    ]);
    const { state, errors } = applyMessages({}, messages);
    expect(errors).toEqual([]);
    const surface = state['links-test'];
    expect(surface.catalogId).toBe('ask-max:v1');
    expect(surface.components.root).toMatchObject({ component: 'LinkCardGroup', children: ['link_0', 'link_1'] });
    expect(surface.components.link_1).toEqual({ id: 'link_1', component: 'LinkCard', url: 'https://example.com/profile', title: 'Example profile' });
    for (const component of Object.values(surface.components)) expect(catalogByName[component.component]).toBeTruthy();
  });

  test('every surface gets its own id', () => {
    const a = newSurfaceId('links');
    expect(a).toMatch(/^links-[0-9a-f]{8}$/);
    expect(newSurfaceId('links')).not.toBe(a);
  });
});
