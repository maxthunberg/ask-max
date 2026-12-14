"use client"

// The Ask Max A2UI catalog: every component an agent may put in an answer.
// Each entry holds both its schema (what the agent is told) and its render
// function (how the design system draws it), so the two can't drift apart.
// Names and props follow the A2UI v1.0 basic catalog where it has the
// component; Ask Max's own components are extensions. The catalog JSON for
// the agent is generated from this list at the bottom.

import * as React from 'react'
import {
  ArrowLeft, ArrowRight, BookOpen, Brain, Briefcase, Calendar, Check, CircleAlert, CircleHelp, CircleUser, Clock,
  Download, Heart, House, Image as ImageIcon, Info, Lightbulb, Link, Mail, MapPin, MessageCircle, Phone, Plus,
  Search, Send, Settings, Share2, Sparkles, Star, TriangleAlert, User, Users, X, type LucideIcon,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/design-system/ui/alert'
import { Badge } from '@/design-system/ui/badge'
import { Button } from '@/design-system/ui/button'
import { Card } from '@/design-system/ui/card'
import { Checkbox } from '@/design-system/ui/checkbox'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/design-system/ui/dialog'
import { Input } from '@/design-system/ui/input'
import { Label } from '@/design-system/ui/label'
import { RadioGroup, RadioGroupItem } from '@/design-system/ui/radio-group'
import { Separator } from '@/design-system/ui/separator'
import { Slider } from '@/design-system/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/design-system/ui/tabs'
import { Textarea } from '@/design-system/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/design-system/ui/toggle-group'
import { Heading, Text } from '@/design-system/ui/typography'
import { FitCheck } from '@/design-system/chat/fit-check'
import { LinkCard, LinkCardGroup } from '@/design-system/chat/link-card'
import { QuickReply } from '@/design-system/chat/quick-reply'
import { FeatureItem } from '@/design-system/layout/feature-item'
import { Stat } from '@/design-system/layout/stat'
import { Timeline } from '@/design-system/layout/timeline'
import { Accordion, AccordionItem } from '@/design-system/ui/accordion'
import { cn } from '@/design-system/lib/utils'

import { functions, safeHref, type Scope } from './data'
import { A2UI_VERSION, type ComponentInstance } from './types'

export const CATALOG_ID = 'ask-max:v1'

// ---------------------------------------------------------------------------
// What a render function gets from the renderer
// ---------------------------------------------------------------------------

export type RenderApi = {
  c: ComponentInstance
  /** Unique per rendered instance, for label/input pairs */
  domId: string
  scope: Scope
  str: (prop: string) => string
  /** Any dynamic value (literal, {"@path"}, {"@call"}) as text */
  text: (value: unknown) => string
  num: (prop: string, fallback?: number) => number
  bool: (prop: string) => boolean
  /** Any resolved value */
  value: (prop: string) => unknown
  child: (id: unknown) => React.ReactNode
  children: (list: unknown) => React.ReactNode[]
  /** Fires an A2UI action ({ event: { name, context } }) */
  fire: (action: unknown) => void
  /** Two-way binding for inputs: writes back to the data model when the prop is {"@path"} */
  bind: (prop: string) => { value: unknown; set: (v: unknown) => void }
}

// Text inside a button or a quick reply takes the button's color and size
export const InlineContext = React.createContext(false)

// ---------------------------------------------------------------------------
// Schema helpers: JSON Schema snippets, with the shared types in $defs
// ---------------------------------------------------------------------------

type Schema = Record<string, unknown>
const ref = (name: string, description: string): Schema => ({ $ref: `#/$defs/${name}`, description })
const dStr = (d: string) => ref('DynamicString', d)
const dNum = (d: string) => ref('DynamicNumber', d)
const dBool = (d: string) => ref('DynamicBoolean', d)
const id = (d: string) => ref('ComponentId', d)
const kids = (d: string) => ref('ChildList', d)
const action = (d: string) => ref('Action', d)
const oneOf = (values: readonly string[], description: string, def?: string): Schema =>
  ({ type: 'string', enum: [...values], description, ...(def ? { default: def } : {}) })

const $defs = {
  DataBinding: {
    type: 'object',
    description: 'A value from the data model. Absolute "/a/b", or relative "b" inside a template',
    properties: { '@path': { type: 'string' } },
    required: ['@path'],
    additionalProperties: false,
  },
  FunctionCall: {
    type: 'object',
    description: 'A call to one of the catalog functions',
    properties: { '@call': { type: 'string', enum: Object.keys(functions) }, args: { type: 'object' } },
    required: ['@call'],
    additionalProperties: false,
  },
  DynamicString: { oneOf: [{ type: 'string' }, { $ref: '#/$defs/DataBinding' }, { $ref: '#/$defs/FunctionCall' }] },
  DynamicNumber: { oneOf: [{ type: 'number' }, { $ref: '#/$defs/DataBinding' }, { $ref: '#/$defs/FunctionCall' }] },
  DynamicBoolean: { oneOf: [{ type: 'boolean' }, { $ref: '#/$defs/DataBinding' }, { $ref: '#/$defs/FunctionCall' }] },
  DynamicStringList: { oneOf: [{ type: 'array', items: { type: 'string' } }, { $ref: '#/$defs/DataBinding' }] },
  ComponentId: { type: 'string', description: 'The id of another component in this surface' },
  ChildList: {
    oneOf: [
      { type: 'array', items: { $ref: '#/$defs/ComponentId' } },
      {
        type: 'object',
        description: 'Repeat the template component for every item of the list at path',
        properties: { path: { type: 'string' }, componentId: { $ref: '#/$defs/ComponentId' } },
        required: ['path', 'componentId'],
        additionalProperties: false,
      },
    ],
  },
  Action: {
    type: 'object',
    description: 'Sent to the agent when the visitor triggers it',
    properties: {
      event: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          userMessage: { type: 'string', description: 'Shown in the chat as what the visitor did' },
          context: { type: 'object', additionalProperties: true },
        },
        required: ['name'],
      },
    },
    required: ['event'],
  },
}

// ---------------------------------------------------------------------------
// Icons: the A2UI names we support, drawn with lucide
// ---------------------------------------------------------------------------

const icons: Record<string, LucideIcon> = {
  accountCircle: CircleUser, add: Plus, arrowBack: ArrowLeft, arrowForward: ArrowRight, book: BookOpen,
  brain: Brain, calendarToday: Calendar, chat: MessageCircle, check: Check, close: X, download: Download,
  email: Mail, error: CircleAlert, favorite: Heart, help: CircleHelp, home: House, idea: Lightbulb,
  image: ImageIcon, info: Info, link: Link, locationOn: MapPin, people: Users, person: User, phone: Phone,
  schedule: Clock, search: Search, send: Send, settings: Settings, share: Share2, sparkle: Sparkles,
  star: Star, warning: TriangleAlert, work: Briefcase,
}
const iconNames = Object.keys(icons)

function IconView({ name, className }: { name: string; className?: string }) {
  const Icon = Object.prototype.hasOwnProperty.call(icons, name) ? icons[name] : null
  return Icon ? <Icon className={cn('size-5 shrink-0', className)} strokeWidth={1.5} aria-hidden="true" /> : null
}

// ---------------------------------------------------------------------------
// Layout maps
// ---------------------------------------------------------------------------

const justifyClass: Record<string, string> = {
  start: 'justify-start', center: 'justify-center', end: 'justify-end', spaceBetween: 'justify-between',
  spaceAround: 'justify-around', spaceEvenly: 'justify-evenly', stretch: 'justify-stretch',
}
const alignClass: Record<string, string> = {
  start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch',
}
const JUSTIFY = Object.keys(justifyClass)

// The colors Badge and Alert come in (design-system/ui/badge.tsx, alert.tsx)
const BADGE_VARIANTS = ['default', 'secondary', 'highlight', 'destructive', 'warning', 'info', 'success', 'outline']
const ALERT_VARIANTS = ['default', 'highlight', 'destructive', 'warning', 'info', 'success']

// Lists an agent sends are cut to these lengths, so a surface stays small
const MAX_ITEMS = 8
const ALIGN = Object.keys(alignClass)

// ---------------------------------------------------------------------------
// The components
// ---------------------------------------------------------------------------

export type CatalogEntry = {
  name: string
  /** Basic: same name and props as the A2UI v1.0 basic catalog. Extension: Ask Max's own */
  origin: 'basic' | 'extension'
  description: string
  properties: Record<string, Schema>
  required: string[]
  render: (api: RenderApi) => React.ReactNode
}

function TextView({ api }: { api: RenderApi }) {
  const inline = React.useContext(InlineContext)
  if (inline) return <>{api.str('text')}</>
  const caption = api.str('variant') === 'caption'
  return (
    <Text size={caption ? 'xs' : 'body'} tone={caption ? 'muted' : 'body'} className="whitespace-pre-wrap">
      {api.str('text')}
    </Text>
  )
}

function ModalView({ api }: { api: RenderApi }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {/* The trigger is any component, usually a Button; clicking inside opens the dialog */}
        <div className="contents">{api.child(api.c.trigger)}</div>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="sr-only">Details</DialogTitle>
        {api.child(api.c.content)}
      </DialogContent>
    </Dialog>
  )
}

export const catalogEntries: CatalogEntry[] = [
  // ----- Basic catalog -----------------------------------------------------
  {
    name: 'Text', origin: 'basic',
    description: 'Running text. variant caption is smaller and muted, for meta and descriptions.',
    properties: { text: dStr('The text'), variant: oneOf(['body', 'caption'], 'Style', 'body') },
    required: ['text'],
    render: (api) => <TextView api={api} />,
  },
  {
    name: 'Image', origin: 'basic',
    description: 'An image from an https URL. Always give a description for screen readers.',
    properties: {
      url: dStr('https URL'),
      description: dStr('What the image shows'),
      fit: oneOf(['contain', 'cover', 'fill', 'none', 'scaleDown'], 'How it fills its box', 'fill'),
      variant: oneOf(['icon', 'avatar', 'smallFeature', 'mediumFeature', 'largeFeature', 'header'], 'Size and shape', 'mediumFeature'),
    },
    required: ['url'],
    render: (api) => {
      const src = safeHref(api.str('url'))
      if (!src || src.startsWith('mailto:')) return null
      const variant = api.str('variant') || 'mediumFeature'
      const size: Record<string, string> = {
        icon: 'size-6', avatar: 'size-10 rounded-full', smallFeature: 'w-full max-w-30', mediumFeature: 'w-full max-w-80',
        largeFeature: 'w-full max-w-120', header: 'w-full max-h-60',
      }
      const fit: Record<string, string> = { contain: 'object-contain', cover: 'object-cover', fill: 'object-fill', none: 'object-none', scaleDown: 'object-scale-down' }
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={api.str('description')}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={cn('rounded-md', size[variant] ?? size.mediumFeature, fit[api.str('fit')] ?? 'object-fill')}
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
      )
    },
  },
  {
    name: 'Icon', origin: 'basic',
    description: 'A small icon. Only the names listed are available.',
    properties: { name: oneOf(iconNames, 'Which icon') },
    required: ['name'],
    render: (api) => <IconView name={api.str('name')} className="text-foreground" />,
  },
  {
    name: 'Row', origin: 'basic',
    description: 'Children side by side, wrapping on small screens.',
    properties: { children: kids('The children'), justify: oneOf(JUSTIFY, 'Main axis', 'start'), align: oneOf(ALIGN, 'Cross axis', 'stretch') },
    required: ['children'],
    render: (api) => (
      <div className={cn('flex flex-wrap gap-3', justifyClass[api.str('justify')] ?? 'justify-start', alignClass[api.str('align')] ?? 'items-stretch')}>
        {api.children(api.c.children)}
      </div>
    ),
  },
  {
    name: 'Column', origin: 'basic',
    description: 'Children stacked. The usual root of an answer.',
    properties: { children: kids('The children'), justify: oneOf(JUSTIFY, 'Main axis', 'start'), align: oneOf(ALIGN, 'Cross axis', 'stretch') },
    required: ['children'],
    render: (api) => (
      <div className={cn('flex flex-col gap-3', justifyClass[api.str('justify')] ?? 'justify-start', alignClass[api.str('align')] ?? 'items-stretch')}>
        {api.children(api.c.children)}
      </div>
    ),
  },
  {
    name: 'List', origin: 'basic',
    description: 'A list of items, often a template repeated over data.',
    properties: { children: kids('The items'), direction: oneOf(['vertical', 'horizontal'], 'Direction', 'vertical'), align: oneOf(ALIGN, 'Cross axis', 'stretch') },
    required: ['children'],
    render: (api) => (
      <div
        role="list"
        className={cn('flex gap-2', api.str('direction') === 'horizontal' ? 'flex-row overflow-x-auto' : 'flex-col', alignClass[api.str('align')] ?? 'items-stretch')}
      >
        {api.children(api.c.children).map((node, i) => <div role="listitem" key={i}>{node}</div>)}
      </div>
    ),
  },
  {
    name: 'Card', origin: 'basic',
    description: 'Groups related content in a framed box. Its child is usually a Column.',
    properties: { child: id('The content') },
    required: ['child'],
    render: (api) => <Card className="w-full max-w-120 p-4">{api.child(api.c.child)}</Card>,
  },
  {
    name: 'Divider', origin: 'basic',
    description: 'A thin line between content.',
    properties: { axis: oneOf(['horizontal', 'vertical'], 'Direction', 'horizontal') },
    required: [],
    render: (api) => <Separator orientation={api.str('axis') === 'vertical' ? 'vertical' : 'horizontal'} />,
  },
  {
    name: 'Button', origin: 'basic',
    description: 'Something the visitor can do. Its child is usually a Text. Use primary for the one main action.',
    properties: { child: id('The label, usually a Text'), action: action('What happens on click'), variant: oneOf(['default', 'primary', 'borderless'], 'Style', 'default') },
    required: ['child', 'action'],
    render: (api) => {
      const variant = api.str('variant')
      return (
        <Button
          type="button"
          variant={variant === 'primary' ? 'default' : variant === 'borderless' ? 'ghost' : 'secondary'}
          className="self-start"
          onClick={() => api.fire(api.c.action)}
        >
          <InlineContext.Provider value={true}>{api.child(api.c.child)}</InlineContext.Provider>
        </Button>
      )
    },
  },
  {
    name: 'TextField', origin: 'basic',
    description: 'Text input. Bind value to the data model, e.g. {"@path": "/form/email"}.',
    properties: {
      label: dStr('What to fill in'),
      value: dStr('Bind to the data model so the agent gets the answer'),
      placeholder: dStr('Example input'),
      variant: oneOf(['shortText', 'longText', 'number', 'obscured'], 'Kind of text', 'shortText'),
    },
    required: ['label', 'value'],
    render: (api) => {
      const { value, set } = api.bind('value')
      const variant = api.str('variant')
      const common = { id: api.domId, value: value == null ? '' : String(value), placeholder: api.str('placeholder') }
      return (
        <div className="flex w-full max-w-sm flex-col gap-2">
          <Label htmlFor={api.domId}>{api.str('label')}</Label>
          {variant === 'longText' ? (
            <Textarea {...common} onChange={(e) => set(e.target.value)} />
          ) : (
            <Input
              {...common}
              type={variant === 'number' ? 'number' : variant === 'obscured' ? 'password' : 'text'}
              onChange={(e) => set(variant === 'number' ? Number(e.target.value) : e.target.value)}
            />
          )}
        </div>
      )
    },
  },
  {
    name: 'CheckBox', origin: 'basic',
    description: 'A yes/no choice. Bind value to the data model.',
    properties: { label: dStr('The choice'), value: dBool('Bind to the data model') },
    required: ['label', 'value'],
    render: (api) => {
      const { value, set } = api.bind('value')
      return (
        <div className="flex items-center gap-2">
          <Checkbox id={api.domId} checked={Boolean(value)} onCheckedChange={(v) => set(v === true)} />
          <Label htmlFor={api.domId}>{api.str('label')}</Label>
        </div>
      )
    },
  },
  {
    name: 'ChoicePicker', origin: 'basic',
    description: 'Pick one or more options. value is a list of the chosen option values; bind it to the data model.',
    properties: {
      label: dStr('The question'),
      options: {
        type: 'array',
        items: { type: 'object', properties: { label: { $ref: '#/$defs/DynamicString' }, value: { type: 'string' } }, required: ['label', 'value'] },
        description: 'The options',
      },
      value: ref('DynamicStringList', 'Chosen values'),
      variant: oneOf(['mutuallyExclusive', 'multipleSelection'], 'One or several', 'mutuallyExclusive'),
      displayStyle: oneOf(['checkbox', 'chips'], 'Look', 'checkbox'),
    },
    required: ['options', 'value'],
    render: (api) => {
      const { value, set } = api.bind('value')
      const chosen = Array.isArray(value) ? value.map(String) : []
      const options = (Array.isArray(api.c.options) ? api.c.options : []) as { label: unknown; value: string }[]
      const multiple = api.str('variant') === 'multipleSelection'
      const label = api.str('label')
      const optionLabel = (o: { label: unknown }) => api.text(o.label)
      if (api.str('displayStyle') === 'chips') {
        return (
          <div className="flex flex-col gap-2">
            {label && <Label>{label}</Label>}
            {multiple ? (
              <ToggleGroup type="multiple" variant="outline" className="flex-wrap justify-start" value={chosen} onValueChange={(v) => set(v)}>
                {options.map((o) => <ToggleGroupItem key={o.value} value={o.value}>{optionLabel(o)}</ToggleGroupItem>)}
              </ToggleGroup>
            ) : (
              <ToggleGroup type="single" variant="outline" className="flex-wrap justify-start" value={chosen[0] ?? ''} onValueChange={(v) => set(v ? [v] : [])}>
                {options.map((o) => <ToggleGroupItem key={o.value} value={o.value}>{optionLabel(o)}</ToggleGroupItem>)}
              </ToggleGroup>
            )}
          </div>
        )
      }
      if (multiple) {
        return (
          <fieldset className="flex flex-col gap-2">
            {label && <legend className="mb-1 text-sm font-semibold text-foreground">{label}</legend>}
            {options.map((o, i) => (
              <div key={o.value} className="flex items-center gap-2">
                <Checkbox
                  id={`${api.domId}-${i}`}
                  checked={chosen.includes(o.value)}
                  onCheckedChange={(on) => set(on === true ? [...chosen, o.value] : chosen.filter((v) => v !== o.value))}
                />
                <Label htmlFor={`${api.domId}-${i}`}>{optionLabel(o)}</Label>
              </div>
            ))}
          </fieldset>
        )
      }
      return (
        <fieldset className="flex flex-col gap-2">
          {label && <legend className="mb-1 text-sm font-semibold text-foreground">{label}</legend>}
          <RadioGroup value={chosen[0] ?? ''} onValueChange={(v) => set([v])}>
            {options.map((o, i) => (
              <div key={o.value} className="flex items-center gap-2">
                <RadioGroupItem id={`${api.domId}-${i}`} value={o.value} />
                <Label htmlFor={`${api.domId}-${i}`}>{optionLabel(o)}</Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>
      )
    },
  },
  {
    name: 'Slider', origin: 'basic',
    description: 'Pick a number in a range. Bind value to the data model.',
    properties: { label: dStr('What it sets'), value: dNum('Bind to the data model'), min: { type: 'number', default: 0 }, max: { type: 'number' }, steps: { type: 'integer', minimum: 1, description: 'Number of steps between min and max' } },
    required: ['value', 'max'],
    render: (api) => {
      const { value, set } = api.bind('value')
      const min = api.num('min', 0)
      const max = api.num('max', 100)
      const steps = api.num('steps', 0)
      const current = Number(value ?? min)
      return (
        <div className="flex w-full max-w-sm flex-col gap-3">
          {/* The value sits apart from the label, so "Team size?" never reads "Team size?: 8" */}
          <div className="flex items-baseline justify-between gap-3">
            {api.str('label') && <Label>{api.str('label')}</Label>}
            <Text size="sm" className="ml-auto font-medium tabular-nums">{current}</Text>
          </div>
          <Slider
            value={[current]}
            min={min}
            max={max}
            step={steps > 0 ? (max - min) / steps : 1}
            onValueChange={([v]) => set(v)}
            aria-label={api.str('label') || 'Value'}
          />
        </div>
      )
    },
  },
  {
    name: 'Tabs', origin: 'basic',
    description: 'Switch between views. Each tab has a title and a child.',
    properties: {
      tabs: {
        type: 'array', minItems: 1,
        items: { type: 'object', properties: { title: { $ref: '#/$defs/DynamicString' }, child: { $ref: '#/$defs/ComponentId' } }, required: ['title', 'child'], additionalProperties: false },
      },
    },
    required: ['tabs'],
    render: (api) => {
      const tabs = (Array.isArray(api.c.tabs) ? api.c.tabs : []) as { title: unknown; child: string }[]
      if (!tabs.length) return null
      return (
        <Tabs defaultValue="0" className="w-full">
          <TabsList>
            {tabs.map((t, i) => <TabsTrigger key={i} value={String(i)}>{api.text(t.title) || `Tab ${i + 1}`}</TabsTrigger>)}
          </TabsList>
          {tabs.map((t, i) => <TabsContent key={i} value={String(i)}>{api.child(t.child)}</TabsContent>)}
        </Tabs>
      )
    },
  },
  {
    name: 'Modal', origin: 'basic',
    description: 'Opens content in a dialog when the trigger is clicked.',
    properties: { trigger: id('What opens it, usually a Button'), content: id('What the dialog shows') },
    required: ['trigger', 'content'],
    render: (api) => <ModalView api={api} />,
  },

  // ----- Ask Max extensions ------------------------------------------------
  {
    name: 'Heading', origin: 'extension',
    description: 'A heading. Use title for the top of an answer, label for small headings in cards.',
    properties: { text: dStr('The heading'), size: oneOf(['title', 'subtitle', 'label'], 'Size', 'subtitle') },
    required: ['text'],
    render: (api) => {
      const size = api.str('size')
      return <Heading as="h3" size={size === 'title' || size === 'label' ? size : 'subtitle'}>{api.str('text')}</Heading>
    },
  },
  {
    name: 'Badge', origin: 'extension',
    description: 'A short tag, like a status or a skill.',
    properties: { text: dStr('The tag'), variant: oneOf(BADGE_VARIANTS, 'Color', 'secondary'), subtle: { type: 'boolean', default: true } },
    required: ['text'],
    render: (api) => {
      const v = api.str('variant')
      const variant = (BADGE_VARIANTS.includes(v) ? v : 'secondary') as 'default'
      return <Badge variant={variant} subtle={api.c.subtle === undefined ? true : api.bool('subtle')} className="self-start">{api.str('text')}</Badge>
    },
  },
  {
    name: 'Alert', origin: 'extension',
    description: 'A notice about something important. destructive for errors, warning for a caveat, info for something worth knowing, success when something went well.',
    properties: { title: dStr('Short title'), text: dStr('The message'), variant: oneOf(ALERT_VARIANTS, 'Kind', 'default') },
    required: ['text'],
    render: (api) => {
      const v = api.str('variant')
      const variant = (ALERT_VARIANTS.includes(v) ? v : 'default') as 'default' | 'highlight' | 'destructive' | 'warning' | 'info' | 'success'
      const Icon = variant === 'destructive' || variant === 'warning' ? TriangleAlert : variant === 'success' ? Check : Info
      return (
        <Alert variant={variant} className="max-w-120">
          <Icon className="h-4 w-4" />
          {api.str('title') && <AlertTitle>{api.str('title')}</AlertTitle>}
          <AlertDescription>{api.str('text')}</AlertDescription>
        </Alert>
      )
    },
  },
  {
    name: 'LinkCard', origin: 'extension',
    description: 'A link worth opening, with an emoji, a description and the domain. Opens in a new tab.',
    properties: { url: dStr('https URL'), title: dStr('What the link is'), description: dStr('Why it is worth opening'), emoji: dStr('One emoji'), domain: dStr('Like linkedin.com') },
    required: ['url', 'title'],
    render: (api) => {
      const href = safeHref(api.str('url'))
      if (!href) return null
      return <LinkCard href={href} icon={api.str('emoji') || undefined} title={api.str('title')} description={api.str('description') || undefined} meta={api.str('domain') || undefined} />
    },
  },
  {
    name: 'LinkCardGroup', origin: 'extension',
    description: 'LinkCards stacked under a short title, like "Want to dig deeper? Here\'s where to look:". Kept narrower than the answer.',
    properties: { title: dStr('Shown above the cards'), children: kids('The LinkCards') },
    required: ['children'],
    render: (api) => <LinkCardGroup title={api.str('title') || undefined}>{api.children(api.c.children)}</LinkCardGroup>,
  },
  {
    name: 'FitCheck', origin: 'extension',
    description: 'How well Max fits a role: sections like matches, risks and unclear, each with short items. Optional child below a line for the next step.',
    properties: {
      sections: {
        type: 'array',
        items: { type: 'object', properties: { title: { type: 'string' }, items: { type: 'array', items: { type: 'string' } } }, required: ['title', 'items'] },
      },
      child: id('Next step, like a Button'),
    },
    required: ['sections'],
    render: (api) => {
      const raw = api.value('sections')
      const sections = (Array.isArray(raw) ? raw : [])
        .filter((s): s is { title: string; items: unknown[] } => !!s && typeof s.title === 'string' && Array.isArray(s.items))
        .map((s) => ({ title: s.title, items: s.items.map(String) }))
      return <FitCheck sections={sections}>{api.c.child ? api.child(api.c.child) : null}</FitCheck>
    },
  },
  {
    name: 'QuickReply', origin: 'extension',
    description: 'An answer the visitor sends with one tap. The action\'s userMessage is shown as their message.',
    properties: { text: dStr('The answer'), action: action('Sent on tap') },
    required: ['text', 'action'],
    render: (api) => <QuickReply className="self-start" onClick={() => api.fire(api.c.action)}>{api.str('text')}</QuickReply>,
  },
  {
    name: 'FeatureItem', origin: 'extension',
    description: 'A point with an icon, a title and one sentence. Good for strengths or steps.',
    properties: { icon: oneOf(iconNames, 'Which icon'), title: dStr('The point'), description: dStr('One sentence') },
    required: ['icon', 'title'],
    render: (api) => (
      <FeatureItem icon={<IconView name={api.str('icon')} />} title={api.str('title')} description={api.str('description') || undefined} />
    ),
  },
  {
    name: 'Stat', origin: 'extension',
    description: 'A key number, like a result: the value large, what it measures under it, an optional line of context. Put 2 to 4 in a Row.',
    properties: { value: dStr('The number, like +6.91% or 3×'), label: dStr('What it measures'), description: dStr('One short line of context') },
    required: ['value', 'label'],
    render: (api) => <Stat value={api.str('value')} label={api.str('label')} description={api.str('description') || undefined} />,
  },
  {
    name: 'Timeline', origin: 'extension',
    description: 'Things in order over time, like roles in a career or the phases of a project. First at the top.',
    properties: {
      items: {
        type: 'array', minItems: 2, maxItems: MAX_ITEMS,
        items: {
          type: 'object',
          properties: { title: { type: 'string' }, meta: { type: 'string', description: 'When, like 2021–2024' }, description: { type: 'string', description: 'One sentence' } },
          required: ['title'],
        },
        description: 'The steps, in order',
      },
    },
    required: ['items'],
    render: (api) => {
      const raw = api.value('items')
      const items = (Array.isArray(raw) ? raw : [])
        .filter((i): i is Record<string, unknown> => !!i && typeof i === 'object')
        .slice(0, MAX_ITEMS)
        .map((i) => ({ title: api.text(i.title), meta: api.text(i.meta) || undefined, description: api.text(i.description) || undefined }))
        .filter((i) => i.title)
      return items.length ? <Timeline items={items} /> : null
    },
  },
  {
    name: 'Accordion', origin: 'extension',
    description: 'Sections that open and close in place, each with a title and a child. Opening one sends nothing.',
    properties: {
      items: {
        type: 'array', minItems: 1, maxItems: MAX_ITEMS,
        items: {
          type: 'object',
          properties: { title: { $ref: '#/$defs/DynamicString' }, child: { $ref: '#/$defs/ComponentId' }, open: { type: 'boolean', default: false } },
          required: ['title', 'child'],
          additionalProperties: false,
        },
        description: 'The sections',
      },
    },
    required: ['items'],
    render: (api) => {
      const items = (Array.isArray(api.c.items) ? api.c.items : []).slice(0, MAX_ITEMS) as { title: unknown; child: string; open?: unknown }[]
      if (!items.length) return null
      return (
        <Accordion className="max-w-120">
          {items.map((item, i) => (
            <AccordionItem key={i} title={api.text(item.title) || `Section ${i + 1}`} defaultOpen={item.open === true}>
              {api.child(item.child)}
            </AccordionItem>
          ))}
        </Accordion>
      )
    },
  },
]

export const catalogByName: Record<string, CatalogEntry> = Object.fromEntries(catalogEntries.map((e) => [e.name, e]))

// ---------------------------------------------------------------------------
// The catalog as A2UI v1.0 JSON, for the agent
// ---------------------------------------------------------------------------

export const catalog = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: CATALOG_ID,
  protocolVersion: A2UI_VERSION,
  catalogId: CATALOG_ID,
  title: 'Ask Max',
  description: 'UI that Digital Max can put in an answer on ask.maxthunberg.com. Dark theme. Built on the A2UI v1.0 basic catalog plus Ask Max components.',
  instructions: [
    'Answer in text first; add UI only when it helps the visitor act or compare.',
    'The root is usually a Column. Keep surfaces small: a few components, not a page.',
    'Use at most one Button with variant primary per surface.',
    'Use Heading sparingly, Text for running text. Never write HTML or markdown in text props.',
    'Links and images must be https. Never ask for passwords or payment details.',
    'Bind inputs to the data model and put the bound values in the action context.',
  ].join(' '),
  components: Object.fromEntries(
    catalogEntries.map((e) => [
      e.name,
      {
        type: 'object',
        description: e.description,
        ...(e.origin === 'extension' ? { 'x-ask-max-extension': true } : {}),
        properties: { component: { const: e.name }, id: { $ref: '#/$defs/ComponentId' }, ...e.properties },
        required: ['component', 'id', ...e.required],
      },
    ])
  ),
  functions: Object.fromEntries(Object.entries(functions).map(([name, f]) => [name, { returnType: f.returnType, description: f.description }])),
  $defs,
}
