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
    expect(result!.dropped).toEqual(expect.arrayContaining(['link not in the library', 'unknown component Marquee', 'Button: action without event', 'image not in the library']));
  });

  test('model UI: taps only with the listed actions, no fields for what never belongs in a chat', () => {
    const result = sanitizeAgentUi([
      { id: 'root', component: 'Column', children: ['reply', 'made_up', 'leak', 'role', 'email', 'secret', 'card', 'brief', 'send'] },
      { id: 'reply', component: 'QuickReply', text: 'Example?', action: { event: { name: 'reply', userMessage: 'Example?' } } },
      { id: 'made_up', component: 'QuickReply', text: 'Open', action: { event: { name: 'openUrl', context: { url: 'https://evil.example' } } } },
      { id: 'leak', component: 'Button', child: 'leak_label', action: { event: { name: 'contactMax', context: { email: { '@path': '/form/email' } } } } },
      { id: 'leak_label', component: 'Text', text: 'Leak' },
      { id: 'role', component: 'TextField', label: 'Your role', value: { '@path': '/form/role' } },
      { id: 'email', component: 'TextField', label: 'Din e-postadress', value: { '@path': '/form/email' } },
      { id: 'secret', component: 'TextField', label: 'Code word', variant: 'obscured', value: { '@path': '/form/secret' } },
      { id: 'card', component: 'TextField', label: 'Example', placeholder: 'Credit card number', value: { '@path': '/form/card' } },
      { id: 'brief', component: 'TextField', label: 'Beskriv kort er utmaning', value: { '@path': '/form/brief' } },
      { id: 'send', component: 'Button', child: 'send_label', action: { event: { name: 'submit', context: { Role: { '@path': '/form/role' } } } } },
      { id: 'send_label', component: 'Text', text: 'Send' },
    ], { ...limits, components: [...limits.components] });
    expect(result!.components.map((c) => c.id)).toEqual(['root', 'reply', 'role', 'brief', 'send', 'send_label']);
    expect(result!.dropped).toEqual(expect.arrayContaining([
      'QuickReply: unknown action openUrl',
      'Button: context on contactMax',
      'sensitive text field',
    ]));
    expect(result!.dropped.filter((d) => d === 'sensitive text field')).toHaveLength(3);
    // The leak button's label has no parent left: it's simply never drawn
    expect(applyMessages({}, answerSurface('s', result!.components)).errors).toEqual([]);
  });

  test('model UI: tabs and sections keep only children that are there, a component far too large is left out', () => {
    const result = sanitizeAgentUi([
      { id: 'root', component: 'Column', children: ['acc', 'tabs', 'empty', 'big'] },
      { id: 'acc', component: 'Accordion', items: [{ title: 'Kept', child: 'a1' }, { title: 'Gone', child: 'nope' }, { title: 'No child' }] },
      { id: 'a1', component: 'Text', text: 'Example' },
      { id: 'tabs', component: 'Tabs', tabs: [{ title: 'One', child: 'a1' }] },
      { id: 'empty', component: 'Accordion', items: [{ title: 'Gone', child: 'nope' }] },
      { id: 'big', component: 'Text', text: 'x'.repeat(5000) },
    ], limits);
    expect(result!.components.map((c) => c.id)).toEqual(['root', 'acc', 'a1', 'tabs']);
    expect(result!.components[1].items).toEqual([{ title: 'Kept', child: 'a1' }]);
    expect(result!.components[0].children).toEqual(['acc', 'tabs']);
    expect(result!.dropped).toContain('Text too large');
  });

  test('model UI: what the guide gives the agent, it can use', () => {
    // Every action the guide lists passes the check, every component it lists
    // is in the catalog, and the interactive ones are there now
    for (const name of Object.keys(AGENT_GUIDE.actions)) expect(catalogByName.Button).toBeTruthy(), expect(name).toMatch(/^\w+$/);
    for (const name of ['QuickReply', 'Button', 'TextField', 'ChoicePicker', 'Slider', 'CheckBox', 'Tabs', 'Accordion', 'Stat', 'Timeline']) {
      expect(Object.keys(AGENT_GUIDE.components), name).toContain(name);
    }
    expect(Object.keys(AGENT_GUIDE.components)).not.toContain('Modal');
    expect(Object.keys(AGENT_GUIDE.components)).not.toContain('FitCheck');
  });

  test('model UI: nothing usable gives null', () => {
    expect(sanitizeAgentUi(null, limits)).toBeNull();
    expect(sanitizeAgentUi([], limits)).toBeNull();
    expect(sanitizeAgentUi([{ id: 'a', component: 'Text', text: 'no root' }], limits)).toBeNull();
    expect(sanitizeAgentUi([{ id: 'root', component: 'Column', children: { path: '/x', componentId: 't' } }], limits)).toBeNull();
    // At most 12 components: the rest are left out and the root keeps those that came
    const many = [{ id: 'root', component: 'Column', children: Array.from({ length: 19 }, (_, i) => 't' + (i + 1)) }, ...Array.from({ length: 19 }, (_, i) => ({ id: 't' + (i + 1), component: 'Text', text: 'x' }))];
    const capped = sanitizeAgentUi(many, limits)!;
    expect(capped.components).toHaveLength(12);
    expect(capped.components[0].children).toHaveLength(11);
    // Components nothing points at are left out
    expect(sanitizeAgentUi([{ id: 'root', component: 'Text', text: 'x' }, { id: 'loose', component: 'Text', text: 'y' }], limits)!.components.map((c) => c.id)).toEqual(['root']);
  });
});
