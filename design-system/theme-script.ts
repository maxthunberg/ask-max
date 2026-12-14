// The part of design-system/theme.ts that the server layout needs, without
// React: the storage key and the script that sets light mode before the page
// is painted, so a light visitor never sees a dark flash.

export const THEME_STORAGE_KEY = 'askmax-theme'

// Sent on a window when its mode or its colors change (the color tester), for
// drawing that reads colors once: canvas and WebGL can't use CSS variables.
// Listen with onThemeChange in theme.ts
export const THEME_EVENT = 'askmax-themechange'

// Tells the drawing on a page (the site, or an example in the color tester)
// that its colors changed
export function notifyColorChange(doc: Document) {
  doc.defaultView?.dispatchEvent(new Event(THEME_EVENT))
}

// A photo for each mode (decor/gray-scale-photo.tsx): preloads the one for
// this visitor's mode, first thing, so nobody waits for or downloads the
// other. Runs in <head> after themeScript
export function photoPreloadScript(photo: { dark: string; light: string }) {
  return `(function(){var l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.href=document.documentElement.dataset.theme==='light'?${JSON.stringify(photo.light)}:${JSON.stringify(photo.dark)};document.head.appendChild(l)})()`
}

// Runs in <head> (app/layout.tsx)
export const themeScript = `try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='light')document.documentElement.dataset.theme='light'}catch(e){}`
