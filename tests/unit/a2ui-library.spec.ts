import { expect, test } from '@playwright/test';
import {
  LIBRARY_CASES, LIBRARY_COMPARISONS, LIBRARY_IMAGES, LIBRARY_POLLS, LIBRARY_QUOTES, PREVIEW_TOKENS, SWATCH_TOKENS, libraryImage,
} from '../../design-system/a2ui/library';
import { applyMessages } from '../../design-system/a2ui/surface';
import { answerSurface, sanitizeAgentUi } from '../../supabase/functions/make-server-2b0a7158/a2ui';
import { AGENT_GUIDE } from '../../supabase/functions/make-server-2b0a7158/agent-guide';

// The library is what the agent names by id. It has to hang together, and the
// server has to drop anything that isn't in it.

test.describe('A2UI library', () => {
  test('ids are unique and everything points at something that exists', () => {
    for (const list of [LIBRARY_IMAGES, LIBRARY_CASES, LIBRARY_COMPARISONS, LIBRARY_POLLS, LIBRARY_QUOTES]) {
      const ids = list.map((item) => item.id);
      expect(new Set(ids).size, ids.join(', ')).toBe(ids.length);
    }
    for (const c of LIBRARY_CASES) if (c.imageId) expect(libraryImage(c.imageId), c.id).toBeTruthy();
    for (const pair of LIBRARY_COMPARISONS) {
      expect(libraryImage(pair.before.imageId), pair.id).toBeTruthy();
      expect(libraryImage(pair.after.imageId), pair.id).toBeTruthy();
    }
    for (const image of LIBRARY_IMAGES) {
      expect(image.url, image.id).toMatch(/^https:\/\//);
      expect(image.alt.en && image.alt.sv, image.id).toBeTruthy();
    }
    for (const poll of LIBRARY_POLLS) expect(poll.options.length).toBeGreaterThanOrEqual(2);
    for (const token of PREVIEW_TOKENS) expect(SWATCH_TOKENS as readonly string[]).toContain(token);
  });

  const limits = { components: Object.keys(AGENT_GUIDE.components), linkUrls: [], imageUrls: [] };

  test('server: things named by id that the library lacks are dropped', () => {
    const result = sanitizeAgentUi([
      { id: 'root', component: 'Column', children: ['case', 'fake_case', 'poll', 'fake_poll', 'pair', 'fake_pair'] },
      { id: 'case', component: 'CaseCard', caseId: 'checkout' },
      { id: 'fake_case', component: 'CaseCard', caseId: 'made-up', description: 'Never shown' },
      { id: 'poll', component: 'Poll', pollId: 'pasta' },
      { id: 'fake_poll', component: 'Poll', pollId: 'made-up' },
      { id: 'pair', component: 'BeforeAfter', comparisonId: 'size-comparison' },
      { id: 'fake_pair', component: 'BeforeAfter', comparisonId: 'https://example.com/a.png' },
    ], limits);
    expect(result?.components.map((c) => c.id)).toEqual(['root', 'case', 'poll', 'pair']);
    expect(result?.components[0].children).toEqual(['case', 'poll', 'pair']);
    expect(result?.dropped).toHaveLength(3);
  });

  test('server: galleries keep library images, photos not in it come off, unknown colors go', () => {
    const result = sanitizeAgentUi([
      { id: 'root', component: 'Column', children: ['gallery', 'thin', 'me', 'swatch', 'grey'] },
      { id: 'gallery', component: 'Gallery', imageIds: ['sendify-parcel', 'https://evil.example/x.png', 'sendify-pallet'] },
      { id: 'thin', component: 'Gallery', imageIds: ['sendify-parcel', 'made-up'] },
      { id: 'me', component: 'ProfileCard', name: 'Max', imageId: 'someone-else' },
      { id: 'swatch', component: 'Swatch', colors: [{ token: 'favorite-purple', label: 'Lila' }, { token: 'red', label: 'Röd' }] },
      { id: 'grey', component: 'Swatch', colors: [{ token: 'gray-50', label: 'Grå' }] },
    ], limits);
    const byId = Object.fromEntries(result!.components.map((c) => [c.id, c]));
    expect(byId.gallery.imageIds).toEqual(['sendify-parcel', 'sendify-pallet']);
    expect(byId.thin).toBeUndefined();
    expect(byId.me).toEqual({ id: 'me', component: 'ProfileCard', name: 'Max' });
    expect(byId.swatch.colors).toEqual([{ token: 'favorite-purple', label: 'Lila' }]);
    expect(byId.grey).toBeUndefined();
  });

  test('server: a tile keeps itself but loses an action it may not have', () => {
    const result = sanitizeAgentUi([
      { id: 'root', component: 'Grid', children: ['ok', 'bad'] },
      { id: 'ok', component: 'Tile', label: 'Golf', action: { event: { name: 'reply', userMessage: 'Tell me about golf' } } },
      { id: 'bad', component: 'Tile', label: 'Pasta', action: { event: { name: 'openUrl', context: { url: 'https://evil.example' } } } },
    ], limits);
    const byId = Object.fromEntries(result!.components.map((c) => [c.id, c]));
    expect(byId.ok.action).toBeTruthy();
    expect(byId.bad).toEqual({ id: 'bad', component: 'Tile', label: 'Pasta' });
  });

  test('server: the pattern goes along as metadata, if it looks like one', () => {
    const components = [{ id: 'root', component: 'Poll', pollId: 'pasta' }];
    const [message] = answerSurface('s', components, 'poll');
    expect(message.createSurface.metadata).toEqual({ pattern: 'poll' });
    const [odd] = answerSurface('t', components, '<script>');
    expect(odd.createSurface.metadata).toBeUndefined();
    const { state, errors } = applyMessages({}, answerSurface('u', components, 'poll'));
    expect(errors).toEqual([]);
    expect(state.u.metadata).toEqual({ pattern: 'poll' });
  });

  test('the agent is told what is in the library', () => {
    expect(AGENT_GUIDE.library.cases.map((c) => c.id)).toEqual(LIBRARY_CASES.map((c) => c.id));
    expect(AGENT_GUIDE.library.images.length).toBe(LIBRARY_IMAGES.length);
    // No quotes yet, so the agent isn't offered Quote
    if (LIBRARY_QUOTES.length === 0) expect(Object.keys(AGENT_GUIDE.components)).not.toContain('Quote');
  });
});
