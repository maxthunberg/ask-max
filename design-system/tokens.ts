// Ask Max design tokens as data. The values live in styles/globals.css (the
// @theme block); this file describes them for the design system page and for
// tools (A2UI catalog, LLM prompts) that need to know what exists and when to
// use it. Keep the two in step: scripts/check-design-system.mjs compares them.

export type ColorToken = {
  name: string
  /** CSS variable, usable as var(--color-...) */
  cssVar: string
  /** Typical Tailwind class. Any color utility works: bg-, text-, border-, ring-, fill- */
  tailwind: string
  value: string
  usage: string
}

const c = (name: string, key: string, util: string, value: string, usage: string): ColorToken => ({
  name,
  cssVar: `--color-${key}`,
  tailwind: `${util}-${key}`,
  value,
  usage,
})

export const colorGroups: { title: string; description?: string; tokens: ColorToken[] }[] = [
  {
    title: 'Page and text',
    tokens: [
      c('Background', 'background', 'bg', '#0b1811', 'Page background, bottom of the gradient'),
      c('Background top', 'background-top', 'bg', '#0f2419', 'Top of the page gradient'),
      c('Foreground', 'foreground', 'text', '#fbf7ef', 'Headings, bold text, labels'),
      c('Body', 'body', 'text', 'rgb(251 247 239 / 0.8)', 'Running text, like chat answers. Bold inside it is foreground and font-bold'),
      c('Muted foreground', 'muted-foreground', 'text', '#d6ccba', 'Body copy, descriptions'),
      c('Subtle foreground', 'subtle-foreground', 'text', '#a69c89', 'Captions, placeholders, meta'),
    ],
  },
  {
    title: 'Surfaces',
    tokens: [
      c('Card', 'card', 'bg', '#18291f', 'Cards, fields, secondary buttons'),
      c('Muted', 'muted', 'bg', '#1d3125', 'Hover on surfaces'),
      c('Pressed', 'pressed', 'bg', '#213628', 'Surfaces while pressed (:active)'),
      c('Accent', 'accent', 'bg', '#1d3125', 'Hovered or selected row in menus'),
      c('Popover', 'popover', 'bg', '#18291f', 'Menus, tooltips'),
      c('Dialog', 'dialog', 'bg', '#122019', 'Dialogs and banners above the page'),
      c('Field focus', 'field-focus', 'bg', '#213628', 'Prompt field while typing'),
      c('Input background', 'input-background', 'bg', 'rgb(240 228 205 / 0.05)', 'Text fields'),
    ],
  },
  {
    title: 'Brand',
    tokens: [
      c('Primary', 'primary', 'bg', '#1f7a4d', 'Primary actions, active states, focus ring'),
      c('Primary hover', 'primary-hover', 'bg', '#1a6942', 'Primary on hover'),
      c('Primary active', 'primary-active', 'bg', '#155737', 'Primary while pressed'),
      c('Highlight', 'highlight', 'bg', '#ebd421', 'Beta tag, listening, link hover. Use sparingly'),
      c('Link', 'link', 'text', '#8fd1a6', 'Inline links in text'),
    ],
  },
  {
    title: 'Feedback and lines',
    tokens: [
      c('Destructive', 'destructive', 'text', '#ff9a9a', 'Errors, irreversible actions'),
      c('Border', 'border', 'border', 'rgb(240 228 205 / 0.2)', 'Card and button outlines'),
      c('Border subtle', 'border-subtle', 'border', 'rgb(240 228 205 / 0.1)', 'Dividers'),
      c('Border guide', 'border-guide', 'border', 'rgb(240 228 205 / 0.15)', 'Dashed guide lines around the page'),
      c('Input', 'input', 'border', 'rgb(240 228 205 / 0.2)', 'Field outlines'),
      c('Ring', 'ring', 'ring', '#4fae7c', 'Keyboard focus'),
    ],
  },
  {
    title: 'Decor',
    description: 'Only for the illustrations: the cables, the jack, the glowing eyes and the swoosh. Not for UI.',
    tokens: [
      c('Signal', 'signal', 'fill', '#d6f2df', 'Light travelling along the cables'),
      c('Gold', 'gold', 'fill', '#e4be3a', 'Swoosh next to the photo'),
      c('Shadow', 'shadow', 'fill', '#050c08', 'Deep shadows'),
    ],
  },
  {
    title: 'Metal',
    description: 'The jack and the cable plugs, light to dark. Decor only.',
    tokens: (
      [
        ['50', '#f8f6f1'], ['100', '#f3efe7'], ['200', '#ddd5c6'], ['300', '#cec5b3'], ['400', '#c1b7a4'],
        ['500', '#ada38f'], ['600', '#918875'], ['700', '#716a5a'], ['750', '#5e5849'], ['800', '#3c372e'],
        ['850', '#27241d'], ['900', '#1e1c16'], ['925', '#1a1813'], ['950', '#12100b'],
      ] as const
    ).map(([step, value]) => c(`Metal ${step}`, `metal-${step}`, 'fill', value, 'Jack and plugs')),
  },
]

// The only font sizes. Running text uses 12-20, headings 14-64.
// scripts/check-design-system.mjs fails if globals.css defines any other.
export const fontSizes = [
  { px: 12, className: 'text-xs', lineHeight: 16, body: true, heading: false },
  { px: 14, className: 'text-sm', lineHeight: 20, body: true, heading: true },
  { px: 16, className: 'text-base', lineHeight: 24, body: true, heading: true },
  { px: 18, className: 'text-lg', lineHeight: 28, body: true, heading: true },
  { px: 20, className: 'text-xl', lineHeight: 28, body: true, heading: true },
  { px: 24, className: 'text-2xl', lineHeight: 32, body: false, heading: true },
  { px: 32, className: 'text-3xl', lineHeight: 40, body: false, heading: true },
  { px: 40, className: 'text-4xl', lineHeight: 48, body: false, heading: true },
  { px: 48, className: 'text-5xl', lineHeight: 56, body: false, heading: true },
  { px: 64, className: 'text-6xl', lineHeight: 72, body: false, heading: true },
]

// Text styles. Use <Heading size> and <Text size> from design-system/ui/typography
// rather than these classes on raw elements.
export const typeScale = [
  { name: 'Display', component: '<Heading size="display">', className: 'text-display font-semibold', size: '40 / 48', usage: 'Hero headline' },
  { name: 'Title', component: '<Heading size="title">', className: 'text-2xl font-semibold', size: '24 / 32', usage: 'Page titles, dialog titles on large screens' },
  { name: 'Subtitle', component: '<Heading size="subtitle">', className: 'text-xl font-semibold', size: '20 / 28', usage: 'Sections, dialog titles on small screens' },
  { name: 'Label', component: '<Heading size="label">', className: 'text-base font-semibold', size: '16 / 24', usage: 'Small headings in cards and lists' },
  { name: 'Extra large', component: '<Text size="xl">', className: 'text-xl', size: '20 / 28', usage: 'The largest running text' },
  { name: 'Large', component: '<Text size="lg">', className: 'text-lg', size: '18 / 28', usage: 'Lead text, mobile menu' },
  { name: 'Body', component: '<Text>', className: 'text-base', size: '16 / 24', usage: 'Chat messages, running text' },
  { name: 'Small', component: '<Text size="sm">', className: 'text-sm', size: '14 / 20', usage: 'Cards, buttons, controls, notices' },
  { name: 'Extra small', component: '<Text size="xs">', className: 'text-xs', size: '12 / 16', usage: 'Descriptions in cards, meta, fine print' },
]

export const fontWeights = [
  { name: 'Regular', className: 'font-normal', value: 400 },
  { name: 'Medium', className: 'font-medium', value: 500 },
  { name: 'Semibold', className: 'font-semibold', value: 600 },
  { name: 'Bold', className: 'font-bold', value: 700 },
]

export const radii = [
  { name: 'xs', className: 'rounded-xs', value: '4px', usage: 'Inline badges like the Beta tag' },
  { name: 'sm', className: 'rounded-sm', value: '6px', usage: 'Badges, checkboxes, menu rows' },
  { name: 'md', className: 'rounded-md', value: '8px', usage: 'Buttons, fields' },
  { name: 'lg', className: 'rounded-lg', value: '12px', usage: 'Cards, prompt field, alerts' },
  { name: 'xl', className: 'rounded-xl', value: '16px', usage: 'Dialogs, prompt cards' },
  { name: 'full', className: 'rounded-full', value: '9999px', usage: 'Avatars, switches, pills' },
]

export const spacing = [
  { name: '1', px: 4 },
  { name: '2', px: 8 },
  { name: '3', px: 12 },
  { name: '4', px: 16 },
  { name: '6', px: 24 },
  { name: '8', px: 32 },
  { name: '12', px: 48 },
]

export const containers = [
  { name: 'page', className: 'max-w-page', value: '1232px', usage: 'The framed page with the dashed guides' },
  { name: 'chat', className: 'max-w-chat', value: '768px', usage: 'The chat column and its prompt field' },
  { name: 'hero', className: 'max-w-hero', value: '640px', usage: 'Hero text and the prompt field on the start page' },
]

export const shadows = [
  { name: 'popover', className: 'shadow-popover', usage: 'Menus, tooltips, the dev pill' },
  { name: 'banner', className: 'shadow-banner', usage: 'The cookie banner' },
  { name: 'dialog', className: 'shadow-dialog', usage: 'Dialogs and sheets' },
]

// Motion. CSS: duration-fast etc. and ease-standard. framer-motion: import
// { duration, ease } from design-system/motion (seconds instead of ms).
export const durations = [
  { name: 'fast', className: 'duration-fast', ms: 150, usage: 'Hover on menu rows, small color changes' },
  { name: 'base', className: 'duration-base', ms: 200, usage: 'Buttons, links, most state changes' },
  { name: 'slow', className: 'duration-slow', ms: 300, usage: 'Panels sliding in, messages appearing' },
  { name: 'slower', className: 'duration-slower', ms: 500, usage: 'Switching between hero and chat' },
]

export const easing = { name: 'standard', className: 'ease-standard', value: 'cubic-bezier(0.4, 0, 0.2, 1)' }

// Layers, lowest to highest. Use as z-(--z-modal)
export const zIndex = [
  { name: 'raised', value: 10, usage: 'Above neighbours, like the hero over its photo' },
  { name: 'overlay', value: 100, usage: 'Dialog backdrop' },
  { name: 'modal', value: 101, usage: 'Dialog' },
  { name: 'sheet', value: 150, usage: 'Mobile menu' },
  { name: 'banner', value: 200, usage: 'Cookie banner, skip link' },
  { name: 'popover', value: 300, usage: 'Menus' },
  { name: 'dev', value: 400, usage: 'Local-only tools' },
]
