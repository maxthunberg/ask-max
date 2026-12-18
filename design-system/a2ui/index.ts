// A2UI v1.0 for Ask Max: an agent describes UI as JSON, the site draws it
// with the design system. Start with useA2ui and SurfaceView; the catalog is
// what the agent is told it may use.
//
//   types.ts     the wire format (agent → site, site → agent)
//   data.ts      data model, JSON Pointers, bindings and catalog functions
//   surface.ts   applies agent messages to the surfaces (pure, testable)
//   catalog.tsx  every allowed component: schema + how it's drawn
//   renderer.tsx draws a surface, with guards against bad input
//   use-a2ui.ts  the React hook that ties it together
//   actions.ts   what a visitor can do in the agent's UI, checked on both ends
//   library.ts   what the agent may name by id: photos, cases, polls, quotes
//   host.tsx     what the page offers the UI: language, votes, the site's color

export * from './types'
export { catalog, catalogEntries, CATALOG_ID } from './catalog'
export { SurfaceView, type SurfaceViewProps } from './renderer'
export { applyMessage, applyMessages, createdSurfaceIds, LIMITS, type Surface, type Surfaces } from './surface'
export { rendererCapabilities, useA2ui, type Outgoing } from './use-a2ui'
export { AGENT_ACTIONS, isAgentAction, submitMessage, submittedFields, type VisitorAction } from './actions'
export { A2uiHostProvider, useA2uiHost, type A2uiHost, type PollCounts } from './host'
