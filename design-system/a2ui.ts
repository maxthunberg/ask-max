// The A2UI catalog for Ask Max, generated from the registry. An agent can only
// send components listed here; each has a JSON Schema for its props. Host UI
// (the prompt field, the navbar, the decor) is left out: the site renders
// that itself. Functions become actions in A2UI and are left out of the props.

import { components, type ComponentEntry, type PropSpec } from './registry'

type JsonSchema = Record<string, unknown>

function propSchema(spec: PropSpec): JsonSchema | null {
  const base: JsonSchema = { description: spec.description }
  if (spec.default !== undefined) base.default = spec.default
  switch (spec.type) {
    case 'function':
      return null
    case 'node':
      // Text, or the id of a child component in the A2UI surface
      return { ...base, type: 'string' }
    case 'string[]':
      return { ...base, type: 'array', items: { type: 'string' } }
    case 'object[]':
      return { ...base, type: 'array', items: { type: 'object' } }
    default:
      return spec.enum ? { ...base, type: spec.type, enum: [...spec.enum] } : { ...base, type: spec.type }
  }
}

function componentSchema(entry: ComponentEntry): JsonSchema {
  const properties: Record<string, JsonSchema> = {}
  const required: string[] = []
  for (const [name, spec] of Object.entries(entry.props)) {
    const schema = propSchema(spec)
    if (!schema) continue
    properties[name] = schema
    if (spec.required) required.push(name)
  }
  return {
    type: 'object',
    description: entry.description,
    ...(entry.a2ui ? { 'x-a2ui-basic': entry.a2ui } : {}),
    properties,
    ...(required.length ? { required } : {}),
    additionalProperties: false,
  }
}

/** Components an agent may send */
export const agentComponents = components.filter((c) => !c.hostOnly && c.group !== 'decor')

export const catalog = {
  catalogId: 'ask-max/v1',
  description: 'Ask Max design system. Dark theme only. Built on shadcn/ui; maps to the A2UI v1.0 basic catalog where x-a2ui-basic is set.',
  components: Object.fromEntries(agentComponents.map((c) => [toPascal(c.id), componentSchema(c)])),
}

function toPascal(id: string) {
  return id.replace(/(^|-)(\w)/g, (_, __, ch: string) => ch.toUpperCase())
}
