// The part of design-system/theme.ts that the server layout needs, without
// React: the storage key and the script that sets light mode before the page
// is painted, so a light visitor never sees a dark flash.

export const THEME_STORAGE_KEY = 'askmax-theme'

// Runs in <head> (app/layout.tsx)
export const themeScript = `try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='light')document.documentElement.dataset.theme='light'}catch(e){}`
