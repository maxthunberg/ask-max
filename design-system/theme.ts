import { useCallback, useSyncExternalStore } from 'react'

import { THEME_EVENT, THEME_STORAGE_KEY } from './theme-script'

// Dark or light mode. Dark is the default. The choice is data-theme="light"
// on <html>, which switches the tokens in styles/globals.css, and it's saved
// in localStorage. theme-script.ts sets it before the page is drawn.

export type Theme = 'dark' | 'light'

export function getTheme(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function setTheme(theme: Theme) {
  if (theme === 'light') document.documentElement.dataset.theme = 'light'
  else delete document.documentElement.dataset.theme
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Private mode without storage: it still switches, just isn't remembered
  }
  window.dispatchEvent(new Event(THEME_EVENT))
}

// Calls back when the mode changes, or the colors (the color tester), for
// drawing that reads colors once (canvas can't use CSS variables)
export function onThemeChange(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback)
  return () => window.removeEventListener(THEME_EVENT, callback)
}

export function useTheme() {
  const theme = useSyncExternalStore(onThemeChange, getTheme, () => 'dark' as Theme)
  const toggle = useCallback(() => setTheme(getTheme() === 'light' ? 'dark' : 'light'), [])
  return { theme, setTheme, toggle }
}
