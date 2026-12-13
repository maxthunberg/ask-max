// The design system pages are internal: not linked from the site, kept out of
// search, and only there in development, unless a build sets
// NEXT_PUBLIC_SHOW_DESIGN_SYSTEM=true (read at build time).
export const designSystemVisible =
  process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_SHOW_DESIGN_SYSTEM === 'true';
