"use client"

// Draws one A2UI surface with the design system. Starts at the component
// with id "root" and follows child ids. Guards against what a broken or
// hostile agent can send: cycles, very deep trees, unknown component types,
// and components that throw. Missing children show a placeholder, so a
// surface can stream in piece by piece.

import * as React from 'react'

import { Skeleton } from '@/design-system/ui/skeleton'

import { catalogByName, type RenderApi } from './catalog'
import { absolutePath, getAt, isBinding, resolve, resolveRecord, resolveString, type Scope } from './data'
import type { Surface } from './surface'
import type { ChildList, ComponentInstance } from './types'

const MAX_DEPTH = 24

export type SurfaceViewProps = {
  surface: Surface
  /** The visitor triggered an action: name, resolved context, the component that fired */
  onAction: (event: { name: string; context: Record<string, unknown>; userMessage?: string; sourceComponentId: string }) => void
  /** The visitor changed a bound input */
  onDataChange: (path: string, value: unknown) => void
  /** Called once per problem, like an unknown component type */
  onProblem?: (message: string) => void
  className?: string
}

class Boundary extends React.Component<{ id: string; onProblem?: (m: string) => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    this.props.onProblem?.(`component "${this.props.id}" failed to render: ${error instanceof Error ? error.message : String(error)}`)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function SurfaceView({ surface, onAction, onDataChange, onProblem, className }: SurfaceViewProps) {
  const reported = React.useRef(new Set<string>())
  const problem = React.useCallback(
    (message: string) => {
      if (reported.current.has(message)) return
      reported.current.add(message)
      onProblem?.(message)
    },
    [onProblem]
  )

  const render = (id: unknown, base: string, trail: string[], key?: React.Key): React.ReactNode => {
    if (typeof id !== 'string') return null
    if (trail.includes(id)) {
      problem(`cycle: "${id}" contains itself`)
      return null
    }
    if (trail.length > MAX_DEPTH) {
      problem(`tree deeper than ${MAX_DEPTH} levels`)
      return null
    }
    const c: ComponentInstance | undefined = surface.components[id]
    if (!c) return <Skeleton key={key} className="h-5 w-32" aria-hidden="true" />
    const entry = Object.prototype.hasOwnProperty.call(catalogByName, c.component) ? catalogByName[c.component] : undefined
    if (!entry) {
      problem(`unknown component type "${c.component}" (id "${id}")`)
      return null
    }

    const scope: Scope = { model: surface.dataModel, base }
    const path = [...trail, id]
    const api: RenderApi = {
      c,
      domId: `a2ui-${surface.surfaceId}-${base.replace(/\W/g, '_')}-${id}`,
      scope,
      str: (prop) => resolveString(c[prop], scope),
      text: (value) => resolveString(value, scope),
      num: (prop, fallback = 0) => {
        const n = Number(resolve(c[prop], scope))
        return Number.isFinite(n) ? n : fallback
      },
      bool: (prop) => Boolean(resolve(c[prop], scope)),
      value: (prop) => resolve(c[prop], scope),
      child: (childId) => render(childId, base, path),
      children: (list) => renderChildren(list as ChildList, base, path),
      fire: (action) => {
        const event = (action as { event?: { name?: unknown; context?: Record<string, unknown>; userMessage?: unknown } })?.event
        if (!event || typeof event.name !== 'string') {
          problem(`component "${id}" has an action without event.name`)
          return
        }
        onAction({
          name: event.name,
          context: resolveRecord(event.context, scope),
          userMessage: typeof event.userMessage === 'string' ? event.userMessage : undefined,
          sourceComponentId: id,
        })
      },
      bind: (prop) => {
        const raw = c[prop]
        const value = resolve(raw, scope)
        return {
          value,
          // Only a bound value can change; a literal stays as the agent sent it
          set: (next) => {
            if (isBinding(raw)) onDataChange(absolutePath(raw['@path'], base), next)
          },
        }
      },
    }
    return (
      <Boundary key={key ?? id} id={id} onProblem={problem}>
        {entry.render(api)}
      </Boundary>
    )
  }

  const renderChildren = (list: ChildList | undefined, base: string, trail: string[]): React.ReactNode[] => {
    if (Array.isArray(list)) return list.map((childId, i) => render(childId, base, trail, `${childId}-${i}`))
    if (list && typeof list === 'object' && typeof list.path === 'string' && typeof list.componentId === 'string') {
      // A template: one copy per item of the list in the data model
      const listPath = absolutePath(list.path, base)
      const items = getAt(surface.dataModel, listPath)
      if (!Array.isArray(items)) return []
      return items.slice(0, 100).map((_, i) => render(list.componentId, `${listPath}/${i}`, trail, `${list.componentId}-${i}`))
    }
    return []
  }

  return (
    <div className={className} data-name="A2UI surface" data-surface-id={surface.surfaceId}>
      {render('root', '', [])}
    </div>
  )
}
