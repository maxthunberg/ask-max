"use client"

// What the page around the agent's UI offers it: the visitor's language, and
// the few things a component can't do on its own, like counting votes on the
// server or trying the site in another color. Each is optional; without it
// the component does the most it can locally (the design system page counts
// votes in memory, for example).

import * as React from 'react'

export type PollCounts = Record<string, number>

export type A2uiHost = {
  language: 'en' | 'sv'
  /** Sends a vote and returns the counts after it */
  vote?: (pollId: string, option: string) => Promise<PollCounts>
  /** The counts so far, without voting */
  pollCounts?: (pollId: string) => Promise<PollCounts>
  /** Tries the site in a color token for now, null goes back */
  previewAccent?: (token: string | null) => void
  /** The token the site is tried in, if any */
  accent?: string | null
}

const HostContext = React.createContext<A2uiHost>({ language: 'en' })

export function A2uiHostProvider({ value, children }: { value: A2uiHost; children: React.ReactNode }) {
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>
}

export const useA2uiHost = () => React.useContext(HostContext)
