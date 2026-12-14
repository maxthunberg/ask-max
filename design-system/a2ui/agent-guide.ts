// What Digital Max is told about building UI: the components it may use now
// (schema + when to use and avoid), the rules and the patterns with examples.
// Built from catalog.tsx and guidelines.ts, written to the edge function as
// supabase/functions/make-server-2b0a7158/agent-guide.ts by `npm run a2ui:guide`
// (tests/unit/agent-guide.spec.ts fails when that file is out of date).

import { ACTION_LIMITS, AGENT_ACTIONS } from './actions'
import { catalog, CATALOG_ID } from './catalog'
import { patterns, rules, usage, writing } from './guidelines'
import { A2UI_VERSION } from './types'

export function buildAgentGuide() {
  const available = Object.entries(usage).filter(([, u]) => u.availability === 'now').map(([name]) => name)
  return {
    catalogId: CATALOG_ID,
    version: A2UI_VERSION,
    rules,
    // How to word buttons, labels, options and headings
    writing,
    // What Buttons and QuickReplies may do: nothing else gets through
    actions: AGENT_ACTIONS,
    actionLimits: { userMessage: ACTION_LIMITS.userMessage, fields: ACTION_LIMITS.fields },
    patterns: patterns.map(({ id, name, when, structure, example }) => ({ id, name, when, structure, example })),
    components: Object.fromEntries(
      available.map((name) => {
        const schema = catalog.components[name] as { description: string; properties: Record<string, unknown>; required: string[] }
        return [name, { description: schema.description, use: usage[name].use, avoid: usage[name].avoid, properties: schema.properties, required: schema.required }]
      })
    ),
    $defs: catalog.$defs,
  }
}

export type AgentGuide = ReturnType<typeof buildAgentGuide>
