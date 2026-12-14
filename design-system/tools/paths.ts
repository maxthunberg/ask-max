import { useEffect, useState } from "react"

// Where the color tools live, and how they come and go. All local tools.

// Full screen: the example website in dark and light mode behind the controls
export const STUDIO_PATH = "/design-system/color-tester"
// The example website itself (lorem ipsum, design system components)
export const SAMPLE_PATH = "/design-system/sample"

// Where the tester's close button goes: the page it was opened from (?from=),
// only a path on this site, else the gray scale editor on the design system page.
// Read the way the browser reads it, so tricks like /\evil.com or a tab in
// //evil.com, which a browser takes as another site, never leave this one
const FALLBACK_RETURN = "/design-system#color-tester"
const RETURN_BASE = "https://return.invalid"
export function studioReturnPath(search: string) {
  const from = new URLSearchParams(search).get("from")
  if (!from?.startsWith("/")) return FALLBACK_RETURN
  try {
    const url = new URL(from, RETURN_BASE)
    if (url.origin !== RETURN_BASE || url.pathname.startsWith(STUDIO_PATH)) return FALLBACK_RETURN
    return url.pathname + url.search + url.hash
  } catch {
    return FALLBACK_RETURN
  }
}

// Opens the tester, remembering the page you're on to come back to
export function openStudio() {
  const here = window.location.pathname + window.location.search + window.location.hash
  window.location.href = `${STUDIO_PATH}?from=${encodeURIComponent(here)}`
}

// Inside an example iframe the tools stay out of the way
export function useInPreview() {
  const [inPreview, setInPreview] = useState(false)
  useEffect(() => setInPreview(window.self !== window.top), [])
  return inPreview
}
