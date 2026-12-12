"use client"

// Connects A2UI to a page: feed it the agent's messages, render the surfaces
// it holds, and get back the messages to send to the agent (actions and
// errors). It doesn't know how messages travel; the chat API decides that.

import { useCallback, useRef, useState } from 'react'

import { CATALOG_ID } from './catalog'
import { applyMessages, writeData, type Surfaces } from './surface'
import type { SurfaceViewProps } from './renderer'
import { A2UI_VERSION, type ClientMessage } from './types'

/** What the site tells the agent it can render (sent as transport metadata) */
export const rendererCapabilities = {
  a2uiRendererCapabilities: { [A2UI_VERSION]: { supportedCatalogIds: [CATALOG_ID] } },
}

export type Outgoing = {
  message: ClientMessage
  /** With sendDataModel: the surface's data, sent as transport metadata */
  metadata?: { a2uiRendererDataModel: Record<string, unknown> }
}

export function useA2ui({ send }: { send?: (out: Outgoing) => void } = {}) {
  const [surfaces, setSurfaces] = useState<Surfaces>({})
  // The latest state, so messages arriving in one tick build on each other
  const current = useRef<Surfaces>({})
  const sendRef = useRef(send)
  sendRef.current = send

  const commit = (next: Surfaces) => {
    current.current = next
    setSurfaces(next)
  }

  /** Apply one message or a list of them, in order */
  const receive = useCallback((messages: unknown) => {
    const list = Array.isArray(messages) ? messages : [messages]
    const { state, errors } = applyMessages(current.current, list)
    commit(state)
    for (const message of errors) sendRef.current?.({ message })
    return errors
  }, [])

  const reset = useCallback(() => commit({}), [])

  /** Props for <SurfaceView> for one surface */
  const viewProps = useCallback(
    (surfaceId: string): Omit<SurfaceViewProps, 'surface'> => ({
      onAction: ({ name, context, userMessage, sourceComponentId }) => {
        const surface = current.current[surfaceId]
        sendRef.current?.({
          message: {
            version: A2UI_VERSION,
            action: {
              name,
              surfaceId,
              sourceComponentId,
              timestamp: new Date().toISOString(),
              context,
              ...(userMessage ? { userMessage } : {}),
            },
          },
          ...(surface?.sendDataModel ? { metadata: { a2uiRendererDataModel: surface.dataModel } } : {}),
        })
      },
      onDataChange: (path, value) => commit(writeData(current.current, surfaceId, path, value)),
      onProblem: (message) =>
        sendRef.current?.({ message: { version: A2UI_VERSION, error: { code: 'VALIDATION_FAILED', message, surfaceId } } }),
    }),
    []
  )

  return { surfaces, receive, reset, viewProps }
}
