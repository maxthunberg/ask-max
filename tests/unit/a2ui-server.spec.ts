import { expect, test } from '@playwright/test';
import { applyMessages } from '../../design-system/a2ui/surface';
import { catalogByName } from '../../design-system/a2ui/catalog';
import { rendererCapabilities } from '../../design-system/a2ui/use-a2ui';
import { answerSurface, canRenderA2ui, linkCardsSurface, newSurfaceId, sanitizeAgentUi } from '../../supabase/functions/make-server-2b0a7158/a2ui';
import { AGENT_GUIDE } from '../../supabase/functions/make-server-2b0a7158/agent-guide';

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

  const limits = {
    components: Object.keys(AGENT_GUIDE.components),
    linkUrls: ['https://example.com/case'],
    imageUrls: ['https://example.com/image.png'],
  };

  test('model UI: a good pattern goes through untouched and renders', () => {
    for (const pattern of AGENT_GUIDE.patterns) {
      if (pattern.example.components.length === 0) continue;
      const allowed = { ...limits, linkUrls: pattern.example.components.flatMap((c) => ('url' in c ? [String(c.url)] : [])) };
      const result = sanitizeAgentUi(pattern.example.components, allowed);
      expect(result?.dropped, pattern.id).toEqual([]);
      expect(result?.components).toEqual(pattern.example.components);
      expect(applyMessages({}, answerSurface('s', result!.components)).errors).toEqual([]);
    }
  });

  test('model UI: unknown components, made-up links and loose ends are taken out', () => {
    const result = sanitizeAgentUi([
      { id: 'root', component: 'Column', children: ['ok', 'fake', 'button', 'missing', 'card'] },
      { id: 'ok', component: 'LinkCardGroup', title: 'Links', children: ['good', 'made_up'] },
      { id: 'good', component: 'LinkCard', url: 'https://example.com/case', title: 'Case' },
      { id: 'made_up', component: 'LinkCard', url: 'https://example.com/made-up', title: 'Made up' },
      { id: 'fake', component: 'Marquee', text: 'x' },
      { id: 'button', component: 'Button', child: 'ok' },
      { id: 'card', component: 'Card', child: 'img' },
      { id: 'img', component: 'Image', url: 'https://tracker.example/pixel.gif' },
    ], limits);
    expect(result!.components.map((c) => c.id)).toEqual(['root', 'ok', 'good']);
    expect(result!.components[0].children).toEqual(['ok']);
    expect(result!.components[1].children).toEqual(['good']);
    expect(result!.dropped).toEqual(expect.arrayContaining(['link not in the library', 'unknown component Marquee', 'unknown component Button', 'image not in the library']));
  });

  test('model UI: nothing usable gives null', () => {
    expect(sanitizeAgentUi(null, limits)).toBeNull();
    expect(sanitizeAgentUi([], limits)).toBeNull();
    expect(sanitizeAgentUi([{ id: 'a', component: 'Text', text: 'no root' }], limits)).toBeNull();
    expect(sanitizeAgentUi([{ id: 'root', component: 'Column', children: { path: '/x', componentId: 't' } }], limits)).toBeNull();
    expect(sanitizeAgentUi(Array.from({ length: 20 }, (_, i) => ({ id: i ? 't' + i : 'root', component: 'Text', text: 'x' })), limits)!.components).toHaveLength(12);
  });
});
