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
  /** Dark mode, the default */
  value: string
  /** Light mode, when it differs */
  light?: string
  usage: string
}

const c = (name: string, key: string, util: string, value: string, usage: string, light?: string): ColorToken => ({
  name,
  cssVar: `--color-${key}`,
  tailwind: `${util}-${key}`,
  value,
  ...(light ? { light } : {}),
  usage,
})

// The gray scale's steps, as % darkness: 0 is white, 100 black
export const graySteps = [0, 3, 5, 10, 15, 20, 50, 80, 85, 90, 95, 97, 100] as const

export const colorGroups: { title: string; description?: string; tokens: ColorToken[] }[] = [
  {
    title: 'Gray scale',
    description: 'Named by how dark they are: gray-0 is white, gray-100 black. Orange toward both ends, built like in Figma: a neutral gray with an orange layer on top (hue 32, saturation 100) in blend mode Color, so each step keeps the lightness of its gray. Layer opacity 80% at 3 and 97, 50% at 5 and 95, 35% at 10 and 90, 20% at 15 and 85, 17% at 20 and 80, 10% at 50. Every background comes from here. The tokens below point to a step, a different one in light mode.',
    tokens: [
      c('Gray 0', 'gray-0', 'bg', '#ffffff', 'Pure white. Kept in the scale, but not used: 3 is the lightest in use'),
      c('Gray 3', 'gray-3', 'bg', '#fdf6ee', 'Dark mode: headings, text, text on green. Light mode: page'),
      c('Gray 5', 'gray-5', 'bg', '#f9f1e8', 'Light mode: dialogs, subtle cards'),
      c('Gray 10', 'gray-10', 'bg', '#eee4d7', 'Light mode: cards, menus'),
      c('Gray 15', 'gray-15', 'bg', '#e0d7cd', 'Light mode: hover'),
      c('Gray 20', 'gray-20', 'bg', '#d5cabe', 'Dark mode: running and secondary text. Light mode: pressed'),
      c('Gray 50', 'gray-50', 'bg', '#877e73', 'The middle'),
      c('Gray 80', 'gray-80', 'bg', '#38322a', 'Dark mode: pressed. Light mode: running and secondary text'),
      c('Gray 85', 'gray-85', 'bg', '#2b251f', 'Dark mode: hover'),
      c('Gray 90', 'gray-90', 'bg', '#1f1811', 'Dark mode: cards, menus'),
      c('Gray 95', 'gray-95', 'bg', '#110c06', 'Dark mode: dialogs, subtle cards. Light mode: text'),
      c('Gray 97', 'gray-97', 'bg', '#0b0702', 'Dark mode: page, shadows. Light mode: headings'),
      c('Gray 100', 'gray-100', 'bg', '#000000', 'Pure black. Kept in the scale, but not used: 97 is the darkest in use'),
    ],
  },
  {
    title: 'Page and text',
    tokens: [
      c('Background', 'background', 'bg', 'var(--color-gray-97)', 'Page background', 'var(--color-gray-3)'),
      c('Background top', 'background-top', 'bg', 'var(--color-gray-97)', 'Top of the page gradient, the same for now: the page is flat', 'var(--color-gray-3)'),
      c('Foreground', 'foreground', 'text', 'var(--color-gray-3)', 'Bold text, labels', 'var(--color-gray-95)'),
      c('Heading', 'heading', 'text', 'var(--color-gray-3)', 'Headings and titles: Heading, dialog, card and section titles', 'var(--color-gray-97)'),
      c('Body', 'body', 'text', 'var(--color-gray-20)', 'Running text, like chat answers. Bold inside it is foreground and font-bold', 'var(--color-gray-80)'),
      c('Muted foreground', 'muted-foreground', 'text', 'var(--color-gray-20)', 'Body copy, descriptions', 'var(--color-gray-80)'),
      c('Subtle foreground', 'subtle-foreground', 'text', 'color-mix(in srgb, var(--color-foreground) 65%, var(--color-background))', 'Captions, placeholders, meta'),
    ],
  },
  {
    title: 'Surfaces',
    tokens: [
      c('Card', 'card', 'bg', 'var(--color-gray-90)', 'Cards, fields, secondary buttons', 'var(--color-gray-10)'),
      c('Card subtle', 'card-subtle', 'bg', 'var(--color-gray-95)', 'Quieter cards, closer to the page: <Card variant="subtle">', 'var(--color-gray-5)'),
      c('Muted', 'muted', 'bg', 'var(--color-gray-85)', 'Hover on surfaces', 'var(--color-gray-15)'),
      c('Pressed', 'pressed', 'bg', 'var(--color-gray-80)', 'Surfaces while pressed (:active)', 'var(--color-gray-20)'),
      c('Accent', 'accent', 'bg', 'var(--color-gray-85)', 'Hovered or selected row in menus', 'var(--color-gray-15)'),
      c('Popover', 'popover', 'bg', 'var(--color-gray-90)', 'Menus, tooltips', 'var(--color-gray-10)'),
      c('Dialog', 'dialog', 'bg', 'var(--color-gray-95)', 'Dialogs and banners above the page', 'var(--color-gray-5)'),
      c('Input background', 'input-background', 'bg', 'color-mix(in srgb, var(--color-foreground) 5%, transparent)', 'Text fields'),
    ],
  },
  {
    title: 'Brand',
    tokens: [
      c('Primary', 'primary', 'bg', '#0f8055', 'Primary actions, active states, focus ring'),
      c('Primary hover', 'primary-hover', 'bg', '#0d6d48', 'Primary on hover'),
      c('Primary active', 'primary-active', 'bg', '#0b5a3c', 'Primary while pressed'),
      c('Highlight', 'highlight', 'bg', '#ebd421', 'Beta tag, listening, link hover. Use sparingly', '#735b00'),
      c('Link', 'link', 'text', '#8fd1a6', 'Inline links in text', '#1a6942'),
    ],
  },
  {
    title: 'Favorites',
    description: 'Max’s favorite colors, purple and orange. Content, not UI: the Swatch in answers shows them, and lets the visitor try the site in them for a while. gray-3 text on them passes (6.5:1 and 5.3:1).',
    tokens: [
      c('Favorite purple', 'favorite-purple', 'bg', '#7c3aed', 'Max’s favorite purple. Swatch only'),
      c('Favorite orange', 'favorite-orange', 'bg', '#c2410c', 'Max’s favorite orange. Swatch only'),
    ],
  },
  {
    title: 'Feedback and lines',
    tokens: [
      c('Error', 'error', 'text', '#ff9a9a', 'Errors: something went wrong', '#b42318'),
      c('Warning', 'warning', 'text', '#f5b056', 'Needs care before going on', '#9a4d00'),
      c('Info', 'info', 'text', '#8cc4ff', 'Neutral notices worth knowing', '#1d5fa8'),
      c('Success', 'success', 'text', '#7dd69a', 'Something went well, is done or saved', '#17703a'),
      c('Destructive', 'destructive', 'text', 'var(--color-error)', 'Irreversible actions, like delete. The error color'),
      c('Border', 'border', 'border', 'color-mix(in srgb, var(--color-foreground) 20%, transparent)', 'Card and button outlines'),
      c('Border subtle', 'border-subtle', 'border', 'color-mix(in srgb, var(--color-foreground) 10%, transparent)', 'Dividers'),
      c('Border guide', 'border-guide', 'border', 'color-mix(in srgb, var(--color-foreground) 15%, transparent)', 'Dashed guide lines around the page'),
      c('Input', 'input', 'border', 'color-mix(in srgb, var(--color-foreground) 20%, transparent)', 'Field outlines'),
      c('Ring', 'ring', 'ring', '#4fae7c', 'Keyboard focus', '#1f7a4d'),
    ],
  },
  {
    title: 'Decor',
    description: 'Only for the illustrations: the cables, the jack and the glowing eyes. Not for UI.',
    tokens: [
      c('Signal', 'signal', 'fill', '#d6f2df', 'Light travelling along the cables'),
      c('Shadow', 'shadow', 'fill', 'var(--color-gray-97)', 'Deep shadows, scrims behind dialogs'),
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
  { name: 'dev', value: 400, usage: 'Tools over the site: color tester, design system link' },
]
