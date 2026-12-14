// Every component in the design system: what it is for, where it lives, its
// props, and its name in the A2UI catalog. The design system page renders
// from this. The A2UI catalog itself (what agents may send, with schemas)
// lives in design-system/a2ui/catalog.tsx, next to the code that draws it.
// Add a component here when you add it to design-system/, or the page won't
// know of it; add it to the catalog too if agents should be able to send it.

export type PropSpec = {
  type: 'string' | 'number' | 'boolean' | 'node' | 'function' | 'string[]' | 'object[]'
  description: string
  enum?: readonly string[]
  default?: string | number | boolean
  required?: boolean
}

export type ComponentGroup = 'base' | 'chat' | 'layout' | 'decor'

export type ComponentEntry = {
  id: string
  // base: shadcn building blocks and type. chat: conversation. layout: the
  // page frame and navigation. decor: the illustrations around the photo
  group: ComponentGroup
  name: string
  /** Path under design-system/, without extension */
  file: string
  /** Named exports to import */
  exports: string[]
  description: string
  props: Record<string, PropSpec>
  // Its name in the Ask Max A2UI catalog (design-system/a2ui/catalog.tsx),
  // or null when agents can't send it
  a2ui: string | null
  a2uiNote?: string
  /** Host UI: rendered by the site itself, never sent by an agent */
  hostOnly?: boolean
}

export const groups: { id: ComponentGroup; title: string; intro: string }[] = [
  { id: 'chat', title: 'Conversation', intro: 'What a conversation with Digital Max is made of. Agents compose answers from these.' },
  { id: 'base', title: 'Components', intro: 'The shadcn/ui building blocks, restyled to the site, plus headings and text.' },
  { id: 'layout', title: 'Layout and navigation', intro: 'The page frame: navbar, mobile menu, guides and the photo caption.' },
  { id: 'decor', title: 'Decor', intro: 'The illustrations: cables, jack and glowing eyes. Colored from the decor and metal tokens.' },
]

const children: PropSpec = { type: 'node', description: 'Content' }
const disabled: PropSpec = { type: 'boolean', description: 'Turns the control off', default: false }
const onClick: PropSpec = { type: 'function', description: 'Called on click or tap' }

export const components: ComponentEntry[] = [
  // Base
  {
    id: 'button', group: 'base', name: 'Button', file: 'ui/button', exports: ['Button'],
    description: 'Actions. One primary button per view; the rest secondary, outline or ghost. Pressing changes the color, nothing scales.',
    props: {
      variant: { type: 'string', enum: ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'], default: 'default', description: 'default is the primary action' },
      size: { type: 'string', enum: ['default', 'sm', 'xs', 'lg', 'icon', 'icon-md', 'icon-lg'], default: 'default', description: 'default and icon-lg are 44px, the minimum touch target. xs (28px) only in dense tools like the color tester. Icons are 16px; xs 14px, icon-md 20px, icon-lg 24px' },
      asChild: { type: 'boolean', description: 'Render the child (like a link) with button styling', default: false },
      disabled, onClick, children,
    },
    a2ui: 'Button', a2uiNote: 'variant: primary | borderless',
  },
  {
    id: 'badge', group: 'base', name: 'Badge', file: 'ui/badge', exports: ['Badge'],
    description: 'Short labels and tags. Each color comes solid or subtle (tinted, like the Beta tag), in two sizes.',
    props: {
      variant: { type: 'string', enum: ['default', 'secondary', 'highlight', 'destructive', 'warning', 'info', 'success', 'outline'], default: 'default', description: 'Color. destructive is the error color' },
      subtle: { type: 'boolean', default: false, description: 'Colored text on a faint tint instead of a solid fill' },
      size: { type: 'string', enum: ['sm', 'md'], default: 'sm', description: 'sm for status in cards, md inline with 14-16px text' },
      children,
    },
    a2ui: 'Badge', a2uiNote: 'Ask Max extension',
  },
  {
    id: 'heading', group: 'base', name: 'Heading', file: 'ui/typography', exports: ['Heading'],
    description: 'Headings in the type scale. Use instead of font sizes on raw elements.',
    props: {
      size: { type: 'string', enum: ['display', 'title', 'subtitle', 'label'], default: 'title', description: 'display (40) is the hero, title 24, subtitle 20, label 16 for small headings in cards' },
      as: { type: 'string', enum: ['h1', 'h2', 'h3', 'h4', 'p'], default: 'h2', description: 'Element, for the document outline' },
      children: { type: 'node', required: true, description: 'The heading' },
    },
    a2ui: 'Heading', a2uiNote: 'Ask Max extension; basic Text has no headings',
  },
  {
    id: 'text', group: 'base', name: 'Text', file: 'ui/typography', exports: ['Text'],
    description: 'Running text in the type scale and the text colors.',
    props: {
      size: { type: 'string', enum: ['xl', 'lg', 'body', 'sm', 'xs'], default: 'body', description: 'Running text is 12-20px: body (16) for chat, sm (14) in cards, xs (12) for descriptions and meta' },
      tone: { type: 'string', enum: ['body', 'default', 'muted', 'subtle', 'link', 'highlight', 'destructive', 'inherit'], default: 'body', description: 'body is running text (gray-20, gray-80 in light mode), default is foreground (gray-3). Bold inside is always foreground' },
      weight: { type: 'string', enum: ['regular', 'medium', 'semibold'], default: 'regular', description: 'Weight' },
      as: { type: 'string', enum: ['p', 'span', 'div', 'li', 'label'], default: 'p', description: 'Element' },
      children: { type: 'node', required: true, description: 'The text' },
    },
    a2ui: 'Text', a2uiNote: 'basic; variant body | caption',
  },
  {
    id: 'card', group: 'base', name: 'Card', file: 'ui/card', exports: ['Card', 'CardHeader', 'CardTitle', 'CardDescription', 'CardContent', 'CardFooter'],
    description: 'Groups related content. The base for the chat cards.',
    props: {
      variant: { type: 'string', enum: ['default', 'subtle'], default: 'default', description: 'subtle: quieter, closer to the page' },
      children,
    },
    a2ui: 'Card',
  },
  {
    id: 'input', group: 'base', name: 'Input', file: 'ui/input', exports: ['Input'],
    description: 'Single-line text entry.',
    props: {
      type: { type: 'string', enum: ['text', 'email', 'number', 'password', 'url'], default: 'text', description: 'Kind of text' },
      placeholder: { type: 'string', description: 'Hint shown while empty' },
      value: { type: 'string', description: 'Current text' },
      disabled,
    },
    a2ui: 'TextField', a2uiNote: 'variant: shortText | number | obscured',
  },
  {
    id: 'textarea', group: 'base', name: 'Textarea', file: 'ui/textarea', exports: ['Textarea'],
    description: 'Multi-line text entry.',
    props: { placeholder: { type: 'string', description: 'Hint shown while empty' }, value: { type: 'string', description: 'Current text' }, disabled },
    a2ui: 'TextField', a2uiNote: 'variant: longText',
  },
  {
    id: 'label', group: 'base', name: 'Label', file: 'ui/label', exports: ['Label'],
    description: 'Names a form control. Always pair with a control.',
    props: { htmlFor: { type: 'string', description: 'id of the control', required: true }, children },
    a2ui: null, a2uiNote: 'label prop on the control',
  },
  {
    id: 'checkbox', group: 'base', name: 'Checkbox', file: 'ui/checkbox', exports: ['Checkbox'],
    description: 'On/off choice in a form or list.',
    props: { checked: { type: 'boolean', description: 'Checked or not' }, onCheckedChange: { type: 'function', description: 'Called with the new value' }, disabled },
    a2ui: 'CheckBox',
  },
  {
    id: 'switch', group: 'base', name: 'Switch', file: 'ui/switch', exports: ['Switch'],
    description: 'On/off setting that takes effect at once.',
    props: { checked: { type: 'boolean', description: 'On or off' }, onCheckedChange: { type: 'function', description: 'Called with the new value' }, disabled },
    a2ui: 'CheckBox', a2uiNote: 'rendered as a switch',
  },
  {
    id: 'radio-group', group: 'base', name: 'Radio group', file: 'ui/radio-group', exports: ['RadioGroup', 'RadioGroupItem'],
    description: 'Pick one of a few visible options.',
    props: { value: { type: 'string', description: 'Chosen option' }, onValueChange: { type: 'function', description: 'Called with the chosen value' } },
    a2ui: 'ChoicePicker', a2uiNote: 'single choice',
  },
  {
    id: 'select', group: 'base', name: 'Select', file: 'ui/select', exports: ['Select', 'SelectTrigger', 'SelectValue', 'SelectContent', 'SelectItem'],
    description: 'Pick one of many options.',
    props: { value: { type: 'string', description: 'Chosen option' }, onValueChange: { type: 'function', description: 'Called with the chosen value' } },
    a2ui: 'ChoicePicker', a2uiNote: 'single choice, dropdown',
  },
  {
    id: 'toggle-group', group: 'base', name: 'Toggle group', file: 'ui/toggle-group', exports: ['ToggleGroup', 'ToggleGroupItem'],
    description: 'Pick one or more as chips. Good for quick replies.',
    props: { type: { type: 'string', enum: ['single', 'multiple'], required: true, description: 'One or several' }, value: { type: 'string', description: 'Chosen value(s)' } },
    a2ui: 'ChoicePicker', a2uiNote: 'chips',
  },
  {
    id: 'toggle', group: 'base', name: 'Toggle', file: 'ui/toggle', exports: ['Toggle'],
    description: 'A button that stays pressed.',
    props: { pressed: { type: 'boolean', description: 'Pressed or not' }, onPressedChange: { type: 'function', description: 'Called with the new value' }, children },
    a2ui: null,
  },
  {
    id: 'slider', group: 'base', name: 'Slider', file: 'ui/slider', exports: ['Slider'],
    description: 'Pick a value in a range.',
    props: { min: { type: 'number', default: 0, description: 'Lowest value' }, max: { type: 'number', default: 100, description: 'Highest value' }, step: { type: 'number', default: 1, description: 'Step' } },
    a2ui: 'Slider',
  },
  {
    id: 'tabs', group: 'base', name: 'Tabs', file: 'ui/tabs', exports: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'],
    description: 'Switch between views of the same content.',
    props: { defaultValue: { type: 'string', description: 'Tab shown first' } },
    a2ui: 'Tabs',
  },
  {
    id: 'accordion', group: 'base', name: 'Accordion', file: 'ui/accordion', exports: ['Accordion', 'AccordionItem'],
    description: 'Sections that open and close in place, for details that would crowd the page. Built on <details>: keyboard and screen readers work without script.',
    props: {
      title: { type: 'node', required: true, description: 'AccordionItem: what the section is about, always visible' },
      defaultOpen: { type: 'boolean', default: false, description: 'AccordionItem: open from the start' },
      children,
    },
    a2ui: 'Accordion', a2uiNote: 'Ask Max extension',
  },
  {
    id: 'dialog', group: 'base', name: 'Dialog', file: 'ui/dialog', exports: ['Dialog', 'DialogTrigger', 'DialogContent', 'DialogHeader', 'DialogTitle', 'DialogDescription', 'DialogFooter', 'DialogClose'],
    description: 'Focused task on top of the page. Escape and the backdrop close it.',
    props: {
      open: { type: 'boolean', description: 'Controlled open state' },
      onOpenChange: { type: 'function', description: 'Called when it opens or closes' },
      showCloseButton: { type: 'boolean', default: true, description: 'DialogContent: the X in the corner' },
    },
    a2ui: 'Modal',
  },
  {
    id: 'sheet', group: 'base', name: 'Sheet', file: 'ui/sheet', exports: ['Sheet', 'SheetTrigger', 'SheetContent', 'SheetTitle', 'SheetDescription', 'SheetClose'],
    description: 'A panel that slides in from the edge, like the mobile menu. Keeps focus inside, Escape closes it.',
    props: {
      open: { type: 'boolean', description: 'Controlled open state' },
      side: { type: 'string', enum: ['right', 'left'], default: 'right', description: 'SheetContent: edge it slides in from' },
      fullScreen: { type: 'boolean', default: false, description: 'SheetContent: cover the whole screen' },
    },
    a2ui: null, a2uiNote: 'Agents use Dialog (A2UI Modal)', hostOnly: true,
  },
  {
    id: 'context-menu', group: 'base', name: 'Context menu', file: 'ui/context-menu', exports: ['ContextMenu', 'ContextMenuTrigger', 'ContextMenuContent', 'ContextMenuItem'],
    description: 'Menu on right-click or long press. Reachable with the keyboard, closes on Escape and outside clicks.',
    props: { variant: { type: 'string', enum: ['default', 'destructive'], default: 'default', description: 'ContextMenuItem: color' }, onSelect: { type: 'function', description: 'ContextMenuItem: called when chosen' } },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'separator', group: 'base', name: 'Separator', file: 'ui/separator', exports: ['Separator'],
    description: 'Divides content.',
    props: { orientation: { type: 'string', enum: ['horizontal', 'vertical'], default: 'horizontal', description: 'Direction' } },
    a2ui: 'Divider',
  },
  {
    id: 'tooltip', group: 'base', name: 'Tooltip', file: 'ui/tooltip', exports: ['TooltipProvider', 'Tooltip', 'TooltipTrigger', 'TooltipContent'],
    description: 'Short hint on hover or focus. Never the only place for key info.',
    props: { children },
    a2ui: null,
  },
  {
    id: 'alert', group: 'base', name: 'Alert', file: 'ui/alert', exports: ['Alert', 'AlertTitle', 'AlertDescription'],
    description: 'Message about the state of the page or a task. Size sm is the one-line notice under the prompt field.',
    props: {
      variant: { type: 'string', enum: ['default', 'destructive', 'warning', 'info', 'success', 'highlight'], default: 'default', description: 'default a quiet notice, destructive errors, warning needs care, info worth knowing, success went well, highlight something going on (listening)' },
      size: { type: 'string', enum: ['default', 'sm'], default: 'default', description: 'sm: one line with the icon inline' },
      children,
    },
    a2ui: 'Alert', a2uiNote: 'Ask Max extension',
  },
  {
    id: 'skeleton', group: 'base', name: 'Skeleton and Shimmer', file: 'ui/skeleton', exports: ['Skeleton', 'Shimmer'],
    description: 'Skeleton: placeholder while content loads. Shimmer: a sweep in the primary color over text being swapped.',
    props: { className: { type: 'string', description: 'Size of the skeleton' } },
    a2ui: null, hostOnly: true,
  },

  // Conversation
  {
    id: 'prompt-input', group: 'chat', name: 'Prompt input', file: 'chat/prompt-input', exports: ['PromptInput'],
    description: 'The field visitors talk to Digital Max in. Grows with the text, Enter sends. Extra buttons like voice go in actions.',
    props: {
      value: { type: 'string', required: true, description: 'Current text' },
      onValueChange: { type: 'function', required: true, description: 'Called on every change' },
      onSubmit: { type: 'function', required: true, description: 'Called on Enter or the send button' },
      loading: { type: 'boolean', default: false, description: 'A message is being sent' },
      actions: { type: 'node', description: 'Buttons left of send, like voice' },
      overlay: { type: 'node', description: 'Drawn over the field, like a Shimmer' },
      submitLabel: { type: 'string', default: 'Send message', description: 'Accessible name of the send button' },
      placeholder: { type: 'string', description: 'Hint shown while empty' },
    },
    a2ui: null, a2uiNote: 'Host UI, never sent by the agent', hostOnly: true,
  },
  {
    id: 'chat-message', group: 'chat', name: 'Chat message', file: 'chat/chat-message', exports: ['ChatMessage', 'ChatLink', 'ChatImage'],
    description: 'One message: the visitor in a bubble, Digital Max as plain text, errors in red. ChatLink and ChatImage for links and images inside.',
    props: {
      from: { type: 'string', enum: ['user', 'assistant', 'error'], default: 'assistant', description: 'Who wrote it' },
      children: { type: 'node', required: true, description: 'The message' },
    },
    a2ui: 'Text', a2uiNote: 'answer text; the message itself is host UI',
  },
  {
    id: 'link-card', group: 'chat', name: 'Link card', file: 'chat/link-card', exports: ['LinkCard', 'LinkCardGroup'],
    description: 'A link Digital Max suggests, with emoji, description and domain. Opens in a new tab. LinkCardGroup puts several under a heading.',
    props: {
      href: { type: 'string', required: true, description: 'https URL' },
      title: { type: 'string', required: true, description: 'What the link is' },
      description: { type: 'string', description: 'Why it is worth opening' },
      icon: { type: 'string', description: 'An emoji' },
      meta: { type: 'string', description: 'Domain, like linkedin.com' },
    },
    a2ui: 'LinkCard', a2uiNote: 'Ask Max extension. Several under a title: LinkCardGroup',
  },
  {
    id: 'thinking-indicator', group: 'chat', name: 'Thinking indicator', file: 'chat/thinking-indicator', exports: ['ThinkingIndicator', 'ThinkingSpinner'],
    description: 'Shown while Digital Max writes: a spinner and status lines that swap every two seconds.',
    props: {
      lines: { type: 'string[]', required: true, description: 'Status lines, shown in order' },
      interval: { type: 'number', default: 2000, description: 'Milliseconds per line' },
    },
    a2ui: null, a2uiNote: 'Host UI', hostOnly: true,
  },
  {
    id: 'fit-check', group: 'chat', name: 'Fit check', file: 'chat/fit-check', exports: ['FitCheck'],
    description: 'How well Max fits a role: matches, risks and what is unclear. The next step goes below a line.',
    props: {
      sections: { type: 'object[]', required: true, description: '{ title, items[] } per section' },
      children: { type: 'node', description: 'Next step, below a line' },
    },
    a2ui: 'FitCheck', a2uiNote: 'Ask Max extension',
  },
  {
    id: 'quick-reply', group: 'chat', name: 'Quick reply', file: 'chat/quick-reply', exports: ['QuickReply'],
    description: 'An answer the visitor sends with one tap.',
    props: { children: { type: 'string', required: true, description: 'The text that gets sent' }, onClick },
    a2ui: 'QuickReply', a2uiNote: 'Ask Max extension',
  },
  {
    id: 'prompt-card', group: 'chat', name: 'Prompt card', file: 'chat/prompt-card', exports: ['PromptCard', 'PromptCardIcon'],
    description: 'A ready-made question under the prompt field, to start or continue a conversation.',
    props: {
      icon: { type: 'node', required: true, description: 'Logo, or an emoji in PromptCardIcon' },
      title: { type: 'string', required: true, description: 'The question' },
      description: { type: 'string', description: 'What the answer gives' },
      onClick, disabled,
    },
    a2ui: null, a2uiNote: 'Host UI', hostOnly: true,
  },

  // Layout
  {
    id: 'nav', group: 'layout', name: 'Navigation', file: 'layout/nav', exports: ['NavBrand', 'NavLink', 'MenuItem'],
    description: 'NavBrand: the name that leads home. NavLink: links in the navbar. MenuItem: rows in the mobile menu.',
    props: {
      external: { type: 'boolean', default: false, description: 'NavLink, MenuItem: opens another site, shows an arrow' },
      asChild: { type: 'boolean', default: false, description: 'NavBrand, MenuItem: render a link instead of a button' },
      onClick, children,
    },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'theme-toggle', group: 'layout', name: 'Theme toggle', file: 'layout/theme-toggle', exports: ['ThemeToggle'],
    description: 'Switches dark and light mode, in the navbar. Dark is the default; the choice is remembered. useTheme() in design-system/theme gives the mode to code that needs it.',
    props: { className: { type: 'string', description: 'Extra classes, like md:hidden' } },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'skip-link', group: 'layout', name: 'Skip link', file: 'layout/skip-link', exports: ['SkipLink'],
    description: 'First stop for keyboard users: hidden until focused, then jumps past the navigation.',
    props: { href: { type: 'string', default: '#main-content', description: 'Where it jumps' } },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'guides', group: 'layout', name: 'Guides', file: 'layout/guides', exports: ['Guides'],
    description: 'The dashed guide lines that frame the page, like a sketch. Covers its positioned parent.',
    props: { sides: { type: 'string', enum: ['x', 'bottom', 'all'], default: 'x', description: 'Edges that get a line' } },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'photo-caption', group: 'layout', name: 'Photo caption', file: 'layout/photo-caption', exports: ['PhotoCaption'],
    description: 'Name and title next to the hero photo, with the hand-drawn swoosh pointing at it in the primary color.',
    props: { title: { type: 'string', required: true, description: 'Name' }, subtitle: { type: 'string', description: 'Role' } },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'feature-item', group: 'layout', name: 'Feature item', file: 'layout/feature-item', exports: ['FeatureItem', 'IconTile'],
    description: 'A feature or plan: icon in a framed tile, title and a short description.',
    props: {
      icon: { type: 'node', required: true, description: 'A lucide icon' },
      title: { type: 'string', required: true, description: 'Name of the feature' },
      description: { type: 'string', description: 'One sentence' },
    },
    a2ui: 'FeatureItem', a2uiNote: 'Ask Max extension',
  },
  {
    id: 'stat', group: 'layout', name: 'Stat', file: 'layout/stat', exports: ['Stat', 'StatGroup'],
    description: 'A key number, like a result from a case: the value large, what it measures and a line of context. StatGroup puts a few side by side, wrapping on narrow screens.',
    props: {
      value: { type: 'string', required: true, description: 'The number, like +6.91%' },
      label: { type: 'string', required: true, description: 'What it measures' },
      description: { type: 'string', description: 'One line of context' },
    },
    a2ui: 'Stat', a2uiNote: 'Ask Max extension',
  },
  {
    id: 'timeline', group: 'layout', name: 'Timeline', file: 'layout/timeline', exports: ['Timeline'],
    description: 'Things in order over time, like roles in a career or the phases of a project. A dot and a line down the side.',
    props: {
      items: { type: 'object[]', required: true, description: '{ title, meta?, description? } in order, first at the top. meta is when' },
    },
    a2ui: 'Timeline', a2uiNote: 'Ask Max extension',
  },

  // Decor
  {
    id: 'head-cable', group: 'decor', name: 'Head cable', file: 'decor/head-cable', exports: ['HeadCable'],
    description: 'The cable from the head in the photo to the prompt field, with light travelling along it. Canvas.',
    props: {
      route: { type: 'string', enum: ['all', 'field', 'chat'], default: 'all', description: 'From the head, from the filaments, or the short piece in chat' },
      started: { type: 'boolean', default: true, description: 'Signals run' },
    },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'head-jack', group: 'decor', name: 'Head jack', file: 'decor/head-jack', exports: ['HeadJack', 'JACK_TOP'],
    description: 'The metal jack the cable comes out of. Hovers, then plugs in.',
    props: { phase: { type: 'string', enum: ['waiting', 'plugging', 'plugged'], default: 'plugged', description: 'Where in the plug-in animation' } },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'luminous-filaments', group: 'decor', name: 'Luminous filaments', file: 'decor/luminous-filaments', exports: ['LuminousFilaments'],
    description: 'Glowing filaments fanning up from the head. WebGL. Off on the site for now.',
    props: { opacity: { type: 'number', default: 0.8, description: 'Strength' } },
    a2ui: null, hostOnly: true,
  },
  {
    id: 'eye-glow', group: 'decor', name: 'Eye glow', file: 'decor/eye-glow', exports: ['EyeGlow'],
    description: 'Green glow in the eyes of the photo. Off on the site for now.',
    props: {},
    a2ui: null, hostOnly: true,
  },
  {
    id: 'gray-scale-photo', group: 'decor', name: 'Gray scale photo', file: 'decor/gray-scale-photo', exports: ['GrayScalePhoto'],
    description: 'The hero photo, toned with the gray scale like a gradient map. The file is toned for the CSS colors (npm run photo:tone); while the color tester changes the gray scale it is toned again live.',
    props: { src: { type: 'string', description: 'A photo toned by npm run photo:tone, or { dark, light }: one for each mode' }, alt: { type: 'string', description: 'As on an img; other img props pass through' } },
    a2ui: null, hostOnly: true,
  },
]
