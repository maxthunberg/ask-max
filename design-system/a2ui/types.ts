// The A2UI v1.0 wire format: what an agent sends to build UI, and what the
// site sends back when the visitor does something. Field names follow
// https://a2ui.org/specification/v1.0-a2ui/ exactly.

export const A2UI_VERSION = '1.0'

// ---------------------------------------------------------------------------
// Values: a prop is either a literal, a pointer into the surface's data
// model, or a call to a catalog function
// ---------------------------------------------------------------------------

/** RFC 6901 JSON Pointer. Absolute ("/user/name") or, inside a template, relative ("name") */
export type DataBinding = { '@path': string }
export type FunctionCall = { '@call': string; args?: Record<string, unknown> }
export type Dynamic<T> = T | DataBinding | FunctionCall

/** The id of another component in the same surface */
export type ComponentId = string
/** Explicit ids, or one template repeated for every item of a list in the data model */
export type ChildList = ComponentId[] | { path: string; componentId: ComponentId }

export type Action = {
  event: {
    name: string
    userMessage?: string
    context?: Record<string, Dynamic<unknown>>
  }
}

/** One component in a surface. Props sit directly on the object, not under "props" */
export type ComponentInstance = {
  id: ComponentId
  component: string
  '@catalogId'?: string
  [prop: string]: unknown
}

// ---------------------------------------------------------------------------
// Agent → site
// ---------------------------------------------------------------------------

export type CreateSurface = {
  surfaceId: string
  catalogId?: string
  sendDataModel?: boolean
  components?: ComponentInstance[]
  dataModel?: Record<string, unknown>
  metadata?: Record<string, unknown>
}
export type UpdateComponents = { surfaceId: string; components: ComponentInstance[] }
export type UpdateDataModel = { surfaceId: string; path?: string; value: unknown }
export type DeleteSurface = { surfaceId: string }

export type ServerMessage =
  | { version: string; createSurface: CreateSurface }
  | { version: string; updateComponents: UpdateComponents }
  | { version: string; updateDataModel: UpdateDataModel }
  | { version: string; deleteSurface: DeleteSurface }

// ---------------------------------------------------------------------------
// Site → agent
// ---------------------------------------------------------------------------

export type ActionMessage = {
  version: string
  action: {
    name: string
    surfaceId: string
    sourceComponentId: string
    /** ISO 8601 */
    timestamp: string
    context: Record<string, unknown>
    userMessage?: string
  }
}

export type ErrorCode = 'INTEGRITY_ERROR' | 'VALIDATION_FAILED' | 'EXPRESSION_ERROR' | 'INVALID_MESSAGE'

export type ErrorMessage = {
  version: string
  error: { code: ErrorCode; message: string; surfaceId?: string; path?: string }
}

export type ClientMessage = ActionMessage | ErrorMessage
