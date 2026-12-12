// Reading and writing a surface's data model, and turning prop values
// (literal, {"@path"} or {"@call"}) into plain values. Everything an agent
// sends is untrusted: nothing here evaluates code, and the functions are a
// fixed list of pure helpers.

import type { DataBinding, FunctionCall } from './types'

export type DataModel = Record<string, unknown>

// ---------------------------------------------------------------------------
// JSON Pointer (RFC 6901)
// ---------------------------------------------------------------------------

function tokens(pointer: string): string[] {
  if (pointer === '' || pointer === '/') return []
  return pointer
    .replace(/^\//, '')
    .split('/')
    .map((t) => t.replace(/~1/g, '/').replace(/~0/g, '~'))
}

/** "name" inside the template for /people/2 → "/people/2/name" */
export function absolutePath(path: string, base = ''): string {
  if (path.startsWith('/')) return path
  return `${base.replace(/\/$/, '')}/${path}`
}

export function getAt(model: unknown, pointer: string): unknown {
  let node = model
  for (const key of tokens(pointer)) {
    if (node == null || typeof node !== 'object') return undefined
    // Own keys only, so "__proto__" and friends never resolve
    if (!Object.prototype.hasOwnProperty.call(node, key)) return undefined
    node = (node as Record<string, unknown>)[key]
  }
  return node
}

const FORBIDDEN = new Set(['__proto__', 'prototype', 'constructor'])

/** Returns a new model with value at pointer. null deletes the key; "/" replaces everything */
export function setAt(model: DataModel, pointer: string, value: unknown): DataModel {
  const keys = tokens(pointer)
  if (keys.length === 0) return value && typeof value === 'object' && !Array.isArray(value) ? (value as DataModel) : {}
  if (keys.some((k) => FORBIDDEN.has(k))) return model

  const write = (node: unknown, i: number): unknown => {
    const key = keys[i]
    const container: Record<string, unknown> | unknown[] =
      Array.isArray(node) ? [...node] : node && typeof node === 'object' ? { ...(node as object) } : /^\d+$/.test(key) ? [] : {}
    const record = container as Record<string, unknown>
    if (i === keys.length - 1) {
      if (value === null) {
        if (Array.isArray(container)) container.splice(Number(key), 1)
        else delete record[key]
      } else {
        record[key] = value
      }
    } else {
      record[key] = write(record[key], i + 1)
    }
    return container
  }
  return write(model, 0) as DataModel
}

// ---------------------------------------------------------------------------
// Resolving values
// ---------------------------------------------------------------------------

export type Scope = { model: DataModel; base?: string }

export const isBinding = (v: unknown): v is DataBinding =>
  !!v && typeof v === 'object' && typeof (v as DataBinding)['@path'] === 'string'
export const isCall = (v: unknown): v is FunctionCall =>
  !!v && typeof v === 'object' && typeof (v as FunctionCall)['@call'] === 'string'

export function resolve(value: unknown, scope: Scope): unknown {
  if (isBinding(value)) return getAt(scope.model, absolutePath(value['@path'], scope.base))
  if (isCall(value)) return callFunction(value, scope)
  return value
}

/** As text, the way A2UI coerces: null → "", objects → JSON */
export function resolveString(value: unknown, scope: Scope): string {
  const v = resolve(value, scope)
  if (v == null) return ''
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

export function resolveNumber(value: unknown, scope: Scope, fallback = 0): number {
  const n = Number(resolve(value, scope))
  return Number.isFinite(n) ? n : fallback
}

export function resolveBoolean(value: unknown, scope: Scope): boolean {
  return Boolean(resolve(value, scope))
}

/** Resolves every value in an object, like an action's context */
export function resolveRecord(record: Record<string, unknown> | undefined, scope: Scope): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(record ?? {})) out[k] = resolve(v, scope)
  return out
}

// ---------------------------------------------------------------------------
// Catalog functions: the ones from the basic catalog that make sense here
// ---------------------------------------------------------------------------

type Fn = (args: Record<string, unknown>, scope: Scope) => unknown

const arg = (args: Record<string, unknown>, name: string, scope: Scope) => resolve(args[name], scope)

export const functions: Record<string, { returnType: string; description: string; run: Fn }> = {
  formatString: {
    returnType: 'string',
    description: 'Text with ${/path} (or ${path} in a template) replaced by values from the data model',
    run: (args, scope) =>
      String(arg(args, 'value', scope) ?? '').replace(/\\?\$\{([^}]*)\}/g, (match, path: string) =>
        match.startsWith('\\') ? match.slice(1) : resolveString({ '@path': path.trim() }, scope)
      ),
  },
  formatNumber: {
    returnType: 'string',
    description: 'A number with grouping and decimals for the visitor\'s locale',
    run: (args, scope) => {
      const decimals = args.decimals == null ? undefined : Number(arg(args, 'decimals', scope))
      return new Intl.NumberFormat(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: args.grouping == null ? true : Boolean(arg(args, 'grouping', scope)),
      }).format(Number(arg(args, 'value', scope)) || 0)
    },
  },
  formatCurrency: {
    returnType: 'string',
    description: 'An amount in an ISO 4217 currency, like SEK',
    run: (args, scope) => {
      try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency: String(arg(args, 'currency', scope)) })
          .format(Number(arg(args, 'value', scope)) || 0)
      } catch {
        return String(arg(args, 'value', scope) ?? '')
      }
    },
  },
  pluralize: {
    returnType: 'string',
    description: 'Picks zero, one or other by the count in value',
    run: (args, scope) => {
      const n = Number(arg(args, 'value', scope))
      if (n === 0 && args.zero != null) return resolveString(args.zero, scope)
      if (n === 1 && args.one != null) return resolveString(args.one, scope)
      return resolveString(args.other, scope)
    },
  },
  not: { returnType: 'boolean', description: 'Logical not', run: (args, scope) => !arg(args, 'value', scope) },
  and: {
    returnType: 'boolean',
    description: 'True when every value is true',
    run: (args, scope) => (Array.isArray(args.values) ? args.values.every((v) => Boolean(resolve(v, scope))) : false),
  },
  or: {
    returnType: 'boolean',
    description: 'True when any value is true',
    run: (args, scope) => (Array.isArray(args.values) ? args.values.some((v) => Boolean(resolve(v, scope))) : false),
  },
  required: {
    returnType: 'boolean',
    description: 'Check: the value is not empty',
    run: (args, scope) => {
      const v = arg(args, 'value', scope)
      return !(v == null || v === '' || (Array.isArray(v) && v.length === 0))
    },
  },
  email: {
    returnType: 'boolean',
    description: 'Check: the value looks like an email address',
    run: (args, scope) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(arg(args, 'value', scope) ?? '')),
  },
  length: {
    returnType: 'boolean',
    description: 'Check: text or list length within min and max',
    run: (args, scope) => {
      const v = arg(args, 'value', scope)
      const len = Array.isArray(v) ? v.length : String(v ?? '').length
      const min = args.min == null ? 0 : Number(args.min)
      const max = args.max == null ? Infinity : Number(args.max)
      return len >= min && len <= max
    },
  },
}

export function callFunction(call: FunctionCall, scope: Scope): unknown {
  const fn = Object.prototype.hasOwnProperty.call(functions, call['@call']) ? functions[call['@call']] : undefined
  if (!fn) return undefined
  try {
    return fn.run(call.args ?? {}, scope)
  } catch {
    return undefined
  }
}

/** Only links that open a web page or an email, never javascript: and the like */
export function safeHref(value: string): string | null {
  const v = value.trim()
  return /^https:\/\//i.test(v) || /^mailto:/i.test(v) ? v : null
}
