import { useEffect, useState } from "react"

// Where the color tools live, and how they come and go. All local tools.

// Full screen: the example website in dark and light mode behind the controls
export const STUDIO_PATH = "/design-system/color-tester"
// The example website itself (lorem ipsum, design system components)
export const SAMPLE_PATH = "/design-system/sample"

// Where the tester's close button goes: the page it was opened from (?from=),
// only a path on this site, else the gray scale editor on the design system page
const FALLBACK_RETURN = "/design-system#gray-scale-editor"
export function studioReturnPath(search: string) {
  const from = new URLSearchParams(search).get("from")
  return from && from.startsWith("/") && !from.startsWith("//") && !from.startsWith(STUDIO_PATH) ? from : FALLBACK_RETURN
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
