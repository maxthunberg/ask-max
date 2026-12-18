// What the site knows about each surface an agent has built, and how agent
// messages change it. A pure function: the same messages in give the same
// state out, so it's easy to test and to replay. Problems never throw; they
// come back as A2UI error messages the site can send to the agent.

import { setAt, type DataModel } from './data'
import {
  A2UI_VERSION,
  type ComponentInstance,
  type ErrorCode,
  type ErrorMessage,
  type ServerMessage,
} from './types'

export type Surface = {
  surfaceId: string
  catalogId?: string
  sendDataModel: boolean
  components: Record<string, ComponentInstance>
  dataModel: DataModel
  /** What the agent said about the surface, like the pattern it used */
  metadata?: Record<string, unknown>
}

export type Surfaces = Record<string, Surface>

// Limits, so a confused or hostile agent can't flood the page
export const LIMITS = { componentsPerSurface: 300, surfaces: 20, idLength: 64 }

const error = (code: ErrorCode, message: string, surfaceId?: string): ErrorMessage => ({
  version: A2UI_VERSION,
  error: { code, message, ...(surfaceId ? { surfaceId } : {}) },
})

function addComponents(surface: Surface, list: unknown, errors: ErrorMessage[]): Surface {
  if (!Array.isArray(list)) {
    errors.push(error('VALIDATION_FAILED', 'components must be an array', surface.surfaceId))
    return surface
  }
  const components = { ...surface.components }
  for (const item of list) {
    const c = item as ComponentInstance
    if (!c || typeof c.id !== 'string' || !c.id || c.id.length > LIMITS.idLength || typeof c.component !== 'string') {
      errors.push(error('VALIDATION_FAILED', 'every component needs a string id (max 64 characters) and a component type', surface.surfaceId))
      continue
    }
    if (!(c.id in components) && Object.keys(components).length >= LIMITS.componentsPerSurface) {
      errors.push(error('VALIDATION_FAILED', `more than ${LIMITS.componentsPerSurface} components`, surface.surfaceId))
      break
    }
    components[c.id] = c
  }
  return { ...surface, components }
}

/** Applies one agent message. Returns the new state and any errors to report */
export function applyMessage(state: Surfaces, message: unknown): { state: Surfaces; errors: ErrorMessage[] } {
  const errors: ErrorMessage[] = []
  const msg = message as Partial<Record<string, unknown>> & { version?: unknown }

  if (!msg || typeof msg !== 'object' || typeof msg.version !== 'string' || !msg.version.startsWith('1.')) {
    return { state, errors: [error('INVALID_MESSAGE', `expected an object with "version": "${A2UI_VERSION}"`)] }
  }
  const m = msg as ServerMessage

  if ('createSurface' in m) {
    const { surfaceId, catalogId, sendDataModel, components, dataModel, metadata } = m.createSurface
    if (typeof surfaceId !== 'string' || !surfaceId) return { state, errors: [error('VALIDATION_FAILED', 'createSurface needs a surfaceId')] }
    if (state[surfaceId]) return { state, errors: [error('INTEGRITY_ERROR', 'surface already exists; delete it first', surfaceId)] }
    if (Object.keys(state).length >= LIMITS.surfaces) return { state, errors: [error('VALIDATION_FAILED', `more than ${LIMITS.surfaces} surfaces`, surfaceId)] }
    // Data first, so bindings resolve on the first render
    let surface: Surface = {
      surfaceId,
      catalogId,
      sendDataModel: !!sendDataModel,
      components: {},
      dataModel: dataModel && typeof dataModel === 'object' ? dataModel : {},
      ...(metadata && typeof metadata === 'object' && !Array.isArray(metadata) ? { metadata } : {}),
    }
    if (components) surface = addComponents(surface, components, errors)
    return { state: { ...state, [surfaceId]: surface }, errors }
  }

  if ('updateComponents' in m) {
    const { surfaceId, components } = m.updateComponents
    const surface = state[surfaceId]
    if (!surface) return { state, errors: [error('INTEGRITY_ERROR', 'no such surface', surfaceId)] }
    return { state: { ...state, [surfaceId]: addComponents(surface, components, errors) }, errors }
  }

  if ('updateDataModel' in m) {
    const { surfaceId, path = '/', value } = m.updateDataModel
    const surface = state[surfaceId]
    if (!surface) return { state, errors: [error('INTEGRITY_ERROR', 'no such surface', surfaceId)] }
    if (value === undefined) return { state, errors: [error('VALIDATION_FAILED', 'updateDataModel needs a value (null deletes)', surfaceId)] }
    return { state: { ...state, [surfaceId]: { ...surface, dataModel: setAt(surface.dataModel, path, value) } }, errors }
  }

  if ('deleteSurface' in m) {
    const { surfaceId } = m.deleteSurface
    if (!state[surfaceId]) return { state, errors }
    const next = { ...state }
    delete next[surfaceId]
    return { state: next, errors }
  }

  return { state, errors: [error('INVALID_MESSAGE', 'unknown message type')] }
}

/** Applies a stream of messages in order, collecting every error */
export function applyMessages(state: Surfaces, messages: unknown[]): { state: Surfaces; errors: ErrorMessage[] } {
  const errors: ErrorMessage[] = []
  for (const message of messages) {
    const result = applyMessage(state, message)
    state = result.state
    errors.push(...result.errors)
  }
  return { state, errors }
}

/** A change the visitor makes in an input, written back to the surface's data */
export function writeData(state: Surfaces, surfaceId: string, path: string, value: unknown): Surfaces {
  const surface = state[surfaceId]
  if (!surface) return state
  return { ...state, [surfaceId]: { ...surface, dataModel: setAt(surface.dataModel, path, value) } }
}

/** The surfaces these messages create, to show each one with the answer it came with */
export function createdSurfaceIds(messages: unknown[]): string[] {
  return messages.flatMap((message) => {
    const id = (message as { createSurface?: { surfaceId?: unknown } } | null)?.createSurface?.surfaceId
    return typeof id === 'string' ? [id] : []
  })
}
