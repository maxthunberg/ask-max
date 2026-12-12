import { expect, test } from '@playwright/test';

import { absolutePath, getAt, resolve, resolveString, safeHref, setAt } from '../../design-system/a2ui/data';
import { safeUrl } from '../../design-system/lib/safe-url';
import { applyMessage, applyMessages, LIMITS } from '../../design-system/a2ui/surface';
import { catalog, catalogByName } from '../../design-system/a2ui/catalog';
import { examples } from '../../design-system/a2ui/examples';
import { components } from '../../design-system/registry';

// The A2UI protocol logic, without a browser

const create = (extra: Record<string, unknown> = {}) => ({
  version: '1.0',
  createSurface: { surfaceId: 's1', catalogId: 'ask-max:v1', ...extra },
});

test.describe('surfaces', () => {
  test('createSurface with inline components and data', () => {
    const { state, errors } = applyMessage({}, create({
      dataModel: { name: 'Ada' },
      components: [{ id: 'root', component: 'Text', text: { '@path': '/name' } }],
    }));
    expect(errors).toEqual([]);
    expect(state.s1.components.root.component).toBe('Text');
    expect(state.s1.dataModel).toEqual({ name: 'Ada' });
  });

  test('a second createSurface with the same id is an INTEGRITY_ERROR', () => {
    const { errors } = applyMessages({}, [create(), create()]);
    expect(errors.map((e) => e.error.code)).toEqual(['INTEGRITY_ERROR']);
  });

  test('updateComponents replaces a component with the same id', () => {
    const { state } = applyMessages({}, [
      create({ components: [{ id: 'root', component: 'Text', text: 'one' }] }),
      { version: '1.0', updateComponents: { surfaceId: 's1', components: [{ id: 'root', component: 'Text', text: 'two' }] } },
    ]);
    expect(state.s1.components.root.text).toBe('two');
  });

  test('updateDataModel sets, deletes with null and replaces at /', () => {
    let { state } = applyMessages({}, [
      create({ dataModel: { a: 1, b: 2 } }),
      { version: '1.0', updateDataModel: { surfaceId: 's1', path: '/c/d', value: 3 } },
      { version: '1.0', updateDataModel: { surfaceId: 's1', path: '/a', value: null } },
    ]);
    expect(state.s1.dataModel).toEqual({ b: 2, c: { d: 3 } });
    ({ state } = applyMessage(state, { version: '1.0', updateDataModel: { surfaceId: 's1', path: '/', value: { x: 1 } } }));
    expect(state.s1.dataModel).toEqual({ x: 1 });
  });

  test('updateDataModel without value is rejected', () => {
    const { errors } = applyMessages({}, [create(), { version: '1.0', updateDataModel: { surfaceId: 's1', path: '/a' } }]);
    expect(errors[0].error.code).toBe('VALIDATION_FAILED');
  });

  test('deleteSurface removes it', () => {
    const { state } = applyMessages({}, [create(), { version: '1.0', deleteSurface: { surfaceId: 's1' } }]);
    expect(state).toEqual({});
  });

  test('wrong version, unknown messages and unknown surfaces are errors, not crashes', () => {
    expect(applyMessage({}, { version: '0.8', createSurface: {} }).errors[0].error.code).toBe('INVALID_MESSAGE');
    expect(applyMessage({}, { version: '1.0', somethingElse: {} }).errors[0].error.code).toBe('INVALID_MESSAGE');
    expect(applyMessage({}, null).errors[0].error.code).toBe('INVALID_MESSAGE');
    expect(applyMessage({}, { version: '1.0', updateComponents: { surfaceId: 'nope', components: [] } }).errors[0].error.code).toBe('INTEGRITY_ERROR');
  });

  test('components without id or type are skipped and reported', () => {
    const { state, errors } = applyMessage({}, create({ components: [{ component: 'Text' }, { id: 'ok', component: 'Text', text: 'x' }] }));
    expect(Object.keys(state.s1.components)).toEqual(['ok']);
    expect(errors).toHaveLength(1);
  });

  test('a surface holds at most LIMITS.componentsPerSurface components', () => {
    const many = Array.from({ length: LIMITS.componentsPerSurface + 5 }, (_, i) => ({ id: `c${i}`, component: 'Text', text: '' }));
    const { state, errors } = applyMessage({}, create({ components: many }));
    expect(Object.keys(state.s1.components)).toHaveLength(LIMITS.componentsPerSurface);
    expect(errors).toHaveLength(1);
  });
});

test.describe('data', () => {
  test('JSON Pointers, with escapes and relative paths in templates', () => {
    const model = { 'a/b': { 'c~d': 1 }, list: [{ name: 'x' }] };
    expect(getAt(model, '/a~1b/c~0d')).toBe(1);
    expect(getAt(model, absolutePath('name', '/list/0'))).toBe('x');
    expect(getAt(model, '/missing/deep')).toBeUndefined();
  });

  test('prototype keys are never read or written', () => {
    expect(getAt({}, '/__proto__')).toBeUndefined();
    expect(getAt({}, '/constructor')).toBeUndefined();
    const before = setAt({}, '/__proto__/polluted', true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(before).toEqual({});
  });

  test('values: literal, binding, function call and coercion to text', () => {
    const scope = { model: { user: { name: 'Ada', n: 2 } } };
    expect(resolve('plain', scope)).toBe('plain');
    expect(resolve({ '@path': '/user/name' }, scope)).toBe('Ada');
    expect(resolve({ '@call': 'formatString', args: { value: 'Hi ${/user/name}' } }, scope)).toBe('Hi Ada');
    expect(resolve({ '@call': 'pluralize', args: { value: { '@path': '/user/n' }, one: 'item', other: 'items' } }, scope)).toBe('items');
    expect(resolve({ '@call': 'and', args: { values: [true, { '@path': '/user/name' }] } }, scope)).toBe(true);
    expect(resolve({ '@call': 'notAFunction' }, scope)).toBeUndefined();
    expect(resolveString({ '@path': '/user' }, scope)).toBe('{"name":"Ada","n":2}');
    expect(resolveString({ '@path': '/nothing' }, scope)).toBe('');
  });

  test('only https and mailto links', () => {
    expect(safeHref('https://example.com')).toBe('https://example.com');
    expect(safeHref('mailto:a@example.com')).toBe('mailto:a@example.com');
    expect(safeHref('javascript:alert(1)')).toBeNull();
    expect(safeHref('http://example.com')).toBeNull();
    expect(safeHref('data:text/html,x')).toBeNull();
  });

  test('chat links also allow http, chat images never mailto', () => {
    expect(safeUrl('http://example.com', { http: true })).toBe('http://example.com');
    expect(safeUrl(' javascript:alert(1)', { http: true })).toBeNull();
    expect(safeUrl('mailto:a@example.com', { http: true, mail: false })).toBeNull();
  });
});

test.describe('catalog', () => {
  test('every registry entry that names an A2UI component points at one in the catalog', () => {
    const missing = components.filter((c) => c.a2ui && !catalogByName[c.a2ui]).map((c) => `${c.id} → ${c.a2ui}`);
    expect(missing).toEqual([]);
  });

  test('every catalog component has a schema with component and id required', () => {
    for (const [name, schema] of Object.entries(catalog.components)) {
      expect((schema.properties.component as { const: string }).const).toBe(name);
      expect(schema.required).toEqual(expect.arrayContaining(['component', 'id']));
    }
    expect(JSON.parse(JSON.stringify(catalog)).catalogId).toBe('ask-max:v1');
  });

  test('the examples only use catalog components and apply without errors, except the broken one', () => {
    for (const example of examples) {
      const { state, errors } = applyMessages({}, example.messages);
      const types = Object.values(state).flatMap((s) => Object.values(s.components).map((c) => c.component));
      if (example.id === 'broken') {
        expect(errors.map((e) => e.error.code)).toContain('INVALID_MESSAGE');
        continue;
      }
      expect(errors).toEqual([]);
      expect(types.filter((t) => !catalogByName[t])).toEqual([]);
    }
  });
});
