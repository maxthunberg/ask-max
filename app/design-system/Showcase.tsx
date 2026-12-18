'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AudioLines, Bold, BookOpen, Brain, Check, CircleCheck, Copy, Info, Italic, Menu, MicOff, RotateCcw, TriangleAlert, Underline } from 'lucide-react';

import {
  colorGroups, containers, durations, easing, fontSizes, fontWeights, radii, shadows, spacing, typeScale, zIndex,
} from '@/design-system/tokens';
import { components, groups, type ComponentEntry } from '@/design-system/registry';
import { applyMessages, catalog, catalogEntries, SurfaceView, useA2ui } from '@/design-system/a2ui';
import { patterns, rules, usage, writing, type Availability, type Pattern } from '@/design-system/a2ui/guidelines';
import { examples } from '@/design-system/a2ui/examples';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/design-system/ui/context-menu';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/design-system/ui/sheet';
import { Heading, Text } from '@/design-system/ui/typography';
import { MenuItem, NavBrand, NavLink } from '@/design-system/layout/nav';
import { SkipLink } from '@/design-system/layout/skip-link';
import { ThemeToggle } from '@/design-system/layout/theme-toggle';
import { ColorTesterEditor } from '@/design-system/tools/color-tester-studio';
import { Guides } from '@/design-system/layout/guides';
import { PhotoCaption } from '@/design-system/layout/photo-caption';
import { FeatureItem, IconTile } from '@/design-system/layout/feature-item';
import { Stat, StatGroup } from '@/design-system/layout/stat';
import { Timeline } from '@/design-system/layout/timeline';
import { Accordion, AccordionItem } from '@/design-system/ui/accordion';
import { HeadJack } from '@/design-system/decor/head-jack';
import { EyeGlow } from '@/design-system/decor/eye-glow';
import { GrayScalePhoto } from '@/design-system/decor/gray-scale-photo';
import { HERO_PHOTO } from '@/components/home/photos';
import { Alert, AlertDescription, AlertTitle } from '@/design-system/ui/alert';
import { Badge } from '@/design-system/ui/badge';
import { Button } from '@/design-system/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/design-system/ui/card';
import { Checkbox } from '@/design-system/ui/checkbox';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/design-system/ui/dialog';
import { Input } from '@/design-system/ui/input';
import { Label } from '@/design-system/ui/label';
import { RadioGroup, RadioGroupItem } from '@/design-system/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/design-system/ui/select';
import { Separator } from '@/design-system/ui/separator';
import { Shimmer, Skeleton } from '@/design-system/ui/skeleton';
import { Slider } from '@/design-system/ui/slider';
import { Switch } from '@/design-system/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/design-system/ui/tabs';
import { Textarea } from '@/design-system/ui/textarea';
import { Toggle } from '@/design-system/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/design-system/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/design-system/ui/tooltip';
import { PromptInput } from '@/design-system/chat/prompt-input';
import { ChatImage, ChatLink, ChatMessage } from '@/design-system/chat/chat-message';
import { LinkCard, LinkCardGroup } from '@/design-system/chat/link-card';
import { ThinkingIndicator } from '@/design-system/chat/thinking-indicator';
import { FitCheck } from '@/design-system/chat/fit-check';
import { QuickReply } from '@/design-system/chat/quick-reply';
import { PromptCard, PromptCardIcon } from '@/design-system/chat/prompt-card';
import { HelpfulPrompt } from '@/design-system/chat/helpful-prompt';
import { A2uiHostProvider, type A2uiHost } from '@/design-system/a2ui/host';
import { LIBRARY_COMPARISONS, LIBRARY_IMAGES, PREVIEW_TOKENS, libraryImage } from '@/design-system/a2ui/library';
import { BarChart } from '@/design-system/answer/bar-chart';
import { BeforeAfter } from '@/design-system/answer/before-after';
import { CaseCard } from '@/design-system/answer/case-card';
import { Checklist } from '@/design-system/answer/checklist';
import { Countdown } from '@/design-system/answer/countdown';
import { DataTable } from '@/design-system/answer/data-table';
import { Gallery } from '@/design-system/answer/gallery';
import { Matrix } from '@/design-system/answer/matrix';
import { Meter } from '@/design-system/answer/meter';
import { Poll } from '@/design-system/answer/poll';
import { ProfileCard } from '@/design-system/answer/profile-card';
import { Quiz } from '@/design-system/answer/quiz';
import { Quote } from '@/design-system/answer/quote';
import { RevealCard } from '@/design-system/answer/reveal-card';
import { SwatchGroup } from '@/design-system/answer/swatch';
import { Tile } from '@/design-system/answer/tile';
import { TypeTester } from '@/design-system/answer/type-tester';
import { useAgentUiHost } from '@/components/home/useAgentUiHost';

const byId = Object.fromEntries(components.map((c) => [c.id, c])) as Record<string, ComponentEntry>;

// ---------------------------------------------------------------------------
// Page scaffolding
// ---------------------------------------------------------------------------

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Heading>{title}</Heading>
        {intro && <Text tone="muted" className="max-w-2xl">{intro}</Text>}
      </div>
      {children}
    </section>
  );
}

function ComponentDoc({ id, children }: { id: string; children: ReactNode }) {
  const entry = byId[id];
  const props = Object.entries(entry.props);
  return (
    <article id={id} className="scroll-mt-8 flex flex-col gap-4 border-t border-border-subtle pt-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Heading as="h3" size="subtitle">{entry.name}</Heading>
          <Text size="sm" tone="muted">{entry.description}</Text>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {entry.hostOnly && <Badge variant="secondary" subtle>Host UI</Badge>}
          {entry.a2ui ? (
            <Badge>A2UI: {entry.a2ui}</Badge>
          ) : (
            <Badge variant="outline">No A2UI match</Badge>
          )}
          {entry.a2uiNote && <Text as="span" size="xs" tone="subtle">{entry.a2uiNote}</Text>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border-subtle bg-foreground/[0.03] p-6">
        {children}
      </div>
      <code className="text-xs text-subtle-foreground">
        import {'{'} {entry.exports.join(', ')} {'}'} from &quot;@/design-system/{entry.file}&quot;
      </code>
      {props.length > 0 && (
        <details className="group text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Props ({props.length})</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-subtle-foreground">
                <tr>
                  <th className="py-1.5 pr-4 font-semibold">Prop</th>
                  <th className="py-1.5 pr-4 font-semibold">Type</th>
                  <th className="py-1.5 pr-4 font-semibold">Default</th>
                  <th className="py-1.5 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {props.map(([name, p]) => (
                  <tr key={name}>
                    <td className="py-1.5 pr-4 align-top"><code className="text-link">{name}{p.required && '*'}</code></td>
                    <td className="py-1.5 pr-4 align-top text-muted-foreground">
                      <code>{p.enum ? p.enum.join(' | ') : p.type}</code>
                    </td>
                    <td className="py-1.5 pr-4 align-top text-muted-foreground"><code>{p.default !== undefined ? String(p.default) : '–'}</code></td>
                    <td className="py-1.5 align-top text-muted-foreground">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------
// Foundations
// ---------------------------------------------------------------------------

// var(--color-gray-90) reads as gray-90
const shortValue = (v: string) => v.replace(/var\(--color-([a-z0-9-]+)\)/g, '$1');

function Colors() {
  return (
    <div className="flex flex-col gap-8">
      {colorGroups.map((group) => (
        <div key={group.title} className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">{group.title}</h3>
          {group.description && <Text size="sm" tone="muted">{group.description}</Text>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.tokens.map((t) => (
              <div key={t.cssVar} className="flex gap-3 rounded-lg border border-border-subtle p-3">
                <div
                  className="h-14 w-14 shrink-0 rounded-md border border-border"
                  style={{ background: `var(${t.cssVar})` }}
                />
                <div className="flex min-w-0 flex-col gap-0.5 text-sm">
                  <span className="font-semibold">{t.name}</span>
                  <code className="text-xs text-link">{t.tailwind}</code>
                  <code className="text-xs text-subtle-foreground">
                    {t.cssVar} · {t.light ? `dark ${shortValue(t.value)} · light ${shortValue(t.light)}` : shortValue(t.value)}
                  </code>
                  <span className="text-xs text-muted-foreground">{t.usage}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Typography() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">The scale</h3>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          {fontSizes.map((f) => (
            <div key={f.px} className="flex flex-col gap-1">
              <span className={`${f.className} font-semibold text-foreground`}>Aa</span>
              <code className="text-xs text-link">{f.className}</code>
              <span className="text-xs text-subtle-foreground">{f.px}/{f.lineHeight} · {f.body && f.heading ? 'text, headings' : f.body ? 'text' : 'headings'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle">
        {typeScale.map((t) => (
          <div key={t.name} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 px-4 py-4">
            <div className="w-32 shrink-0 text-xs text-subtle-foreground">
              <div className="font-semibold text-muted-foreground">{t.name}</div>
              <div>{t.size} px</div>
            </div>
            <div className={`min-w-0 flex-1 ${t.className}`}>Ask me anything</div>
            <div className="flex w-56 flex-col gap-0.5 text-xs">
              <code className="text-link">{t.component}</code>
              <span className="text-muted-foreground">{t.usage}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-6">
        {fontWeights.map((w) => (
          <div key={w.value} className="flex flex-col gap-1">
            <span className={`text-2xl ${w.className}`}>Gunilla Sans</span>
            <span className="text-xs text-subtle-foreground">
              {w.name} {w.value} · <code>{w.className}</code>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Shape() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">Radius</h3>
        <div className="flex flex-wrap gap-4">
          {radii.map((r) => (
            <div key={r.name} className="flex w-24 flex-col items-center gap-2 text-center">
              <div className={`h-16 w-16 border border-border bg-card ${r.className}`} />
              <code className="text-xs text-link">{r.className}</code>
              <span className="text-xs text-subtle-foreground">{r.value}</span>
              <span className="text-xs text-muted-foreground">{r.usage}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">Spacing (4 px grid)</h3>
        <div className="flex flex-col gap-2">
          {spacing.map((s) => (
            <div key={s.name} className="flex items-center gap-3 text-xs">
              <code className="w-10 text-link">{s.name}</code>
              <div className="h-3 rounded-sm bg-primary" style={{ width: s.px }} />
              <span className="text-subtle-foreground">{s.px}px</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-3 md:col-span-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">Layout widths</h3>
        <div className="flex flex-col gap-2">
          {containers.map((w) => (
            <div key={w.name} className="flex flex-wrap items-center gap-3 text-xs">
              <code className="w-24 text-link">{w.className}</code>
              <div className="h-3 rounded-sm bg-primary/40" style={{ width: `calc(${w.value} / 2)`, maxWidth: '100%' }} />
              <span className="text-subtle-foreground">{w.value}</span>
              <span className="text-muted-foreground">{w.usage}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Effects() {
  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">Shadows</h3>
        {shadows.map((sh) => (
          <div key={sh.name} className={`flex flex-col gap-1 rounded-lg bg-card p-4 text-xs ${sh.className}`}>
            <code className="text-link">{sh.className}</code>
            <span className="text-muted-foreground">{sh.usage}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">Motion</h3>
        <Text size="xs" tone="muted">
          Hover a row. CSS: <code className="text-link">{easing.className}</code>; framer-motion:{' '}
          <code className="text-link">{'{ duration, ease }'}</code> from design-system/motion.
        </Text>
        {durations.map((d) => (
          <div key={d.name} className="group flex flex-col gap-1.5 text-xs">
            <div className="flex items-center justify-between">
              <code className="text-link">{d.className}</code>
              <span className="text-subtle-foreground">{d.ms} ms</span>
            </div>
            <div className="h-2 rounded-full bg-foreground/10">
              <div className={`h-2 w-4 rounded-full bg-primary transition-[width] ease-standard group-hover:w-full ${d.className}`} />
            </div>
            <span className="text-muted-foreground">{d.usage}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-subtle-foreground">Layers</h3>
        <Text size="xs" tone="muted">Lowest to highest. Use as <code className="text-link">z-(--z-modal)</code>.</Text>
        <div className="flex flex-col gap-1.5">
          {zIndex.map((z) => (
            <div key={z.name} className="flex items-baseline gap-3 text-xs">
              <code className="w-28 shrink-0 text-link">--z-{z.name}</code>
              <span className="w-8 shrink-0 text-subtle-foreground">{z.value}</span>
              <span className="text-muted-foreground">{z.usage}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Try new values live: they're set on <html>, so the whole page follows.
// Copy CSS gives the changed tokens to paste into styles/globals.css.
const editableColors = colorGroups
  .filter((g) => g.title !== 'Metal')
  .flatMap((g) => g.tokens)
  .filter((t) => t.value.startsWith('#'));

function ThemeEditor() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    for (const [name, value] of Object.entries(values)) root.style.setProperty(name, value);
  }, [values]);
  useEffect(() => () => {
    // Leaving the page puts everything back
    for (const t of editableColors) document.documentElement.style.removeProperty(t.cssVar);
    for (const r of radii) document.documentElement.style.removeProperty(`--radius-${r.name}`);
  }, []);

  const css = useMemo(
    () => Object.entries(values).map(([name, value]) => `  ${name}: ${value};`).join('\n'),
    [values]
  );

  const reset = () => {
    for (const name of Object.keys(values)) document.documentElement.style.removeProperty(name);
    setValues({});
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {editableColors.map((t) => (
          <label key={t.cssVar} className="flex items-center gap-3 rounded-lg border border-border-subtle p-2 text-xs">
            <input
              type="color"
              value={values[t.cssVar] ?? t.value}
              onChange={(e) => setValues((v) => ({ ...v, [t.cssVar]: e.target.value }))}
              className="h-9 w-9 shrink-0 cursor-pointer rounded-md border border-border bg-transparent"
              aria-label={t.name}
            />
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold text-foreground">{t.name}</span>
              <code className="truncate text-subtle-foreground">{values[t.cssVar] ?? t.value}</code>
            </span>
          </label>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {radii.filter((r) => r.name !== 'full').map((r) => {
          const name = `--radius-${r.name}`;
          const current = parseInt(values[name] ?? r.value, 10);
          return (
            <div key={r.name} className="flex flex-col gap-2 text-xs">
              <div className="flex justify-between">
                <code className="text-link">{r.className}</code>
                <span className="text-subtle-foreground">{current}px</span>
              </div>
              <Slider
                value={[current]}
                min={0}
                max={32}
                step={1}
                onValueChange={([px]) => setValues((v) => ({ ...v, [name]: `${px}px` }))}
                aria-label={`Radius ${r.name}`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={!css}
            onClick={() => {
              navigator.clipboard.writeText(`@theme {\n${css}\n}`).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              });
            }}
          >
            {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy CSS'}
          </Button>
          <Button variant="ghost" size="sm" disabled={!css} onClick={reset}>
            <RotateCcw /> Reset
          </Button>
        </div>
        {css && (
          <pre className="overflow-x-auto rounded-lg border border-border-subtle bg-foreground/5 p-4 text-xs text-muted-foreground">
            {`@theme {\n${css}\n}`}
          </pre>
        )}
      </div>
    </div>
  );
}

function Catalog() {
  const json = useMemo(() => JSON.stringify(catalog, null, 2), []);
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {catalogEntries.map((e) => (
          <Badge key={e.name} variant={e.origin === 'basic' ? 'secondary' : 'default'} subtle>{e.name}</Badge>
        ))}
        <Text as="span" size="xs" tone="subtle">Grey: from the A2UI standard catalog. Green: Ask Max’s own. The colour only says where a component comes from, all of them work the same.</Text>
      </div>
      <div className="flex">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigator.clipboard.writeText(json).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
        >
          {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy catalog JSON'}
        </Button>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show JSON</summary>
        <pre className="mt-3 max-h-120 overflow-auto rounded-lg border border-border-subtle bg-foreground/5 p-4 text-xs text-muted-foreground">{json}</pre>
      </details>
    </div>
  );
}

// How the agent should use the catalog: rules, patterns with their example
// drawn, and when to use each component (design-system/a2ui/guidelines.ts)
const availabilityLabel: Record<Availability, { text: string; variant: 'default' | 'secondary' | 'highlight' }> = {
  now: { text: 'Now', variant: 'default' },
  'not-in-answers': { text: 'Not in answers', variant: 'highlight' },
  host: { text: 'Site only', variant: 'secondary' },
};

function PatternExample({ pattern }: { pattern: Pattern }) {
  const surface = useMemo(() => {
    if (pattern.example.components.length === 0) return null;
    const message = { version: '1.0', createSurface: { surfaceId: pattern.id, catalogId: 'ask-max:v1', components: pattern.example.components } };
    return applyMessages({}, [message]).state[pattern.id] ?? null;
  }, [pattern]);
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border-subtle p-5" id={`pattern-${pattern.id}`}>
      <div className="flex flex-col gap-1">
        <Heading size="label">{pattern.name}</Heading>
        <Text size="sm"><b>When:</b> {pattern.when}</Text>
        <Text size="sm"><b>Structure:</b> {pattern.structure}</Text>
      </div>
      <div className="flex flex-col gap-3 rounded-md bg-foreground/5 p-4">
        <Text size="xs" tone="subtle">Visitor: “{pattern.example.question}”</Text>
        <Text size="sm" tone="muted">{pattern.example.answer}</Text>
        {surface && <SurfaceView surface={surface} onAction={() => {}} onDataChange={() => {}} className="w-full" />}
      </div>
    </div>
  );
}

function Guidelines() {
  const host = useShowcaseHost('en');
  return (
    <A2uiHostProvider value={host}>
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <Heading size="subtitle">Rules</Heading>
        <ol className="flex max-w-2xl list-decimal flex-col gap-1.5 pl-5">
          {rules.map((rule) => <li key={rule}><Text size="sm">{rule}</Text></li>)}
        </ol>
      </div>
      <div className="flex flex-col gap-3">
        <Heading size="subtitle">Writing</Heading>
        <Text size="sm" tone="muted" className="max-w-2xl">How the agent words buttons, quick replies, labels, options and headings.</Text>
        <ul className="flex max-w-2xl list-disc flex-col gap-1.5 pl-5">
          {writing.map((line) => <li key={line}><Text size="sm">{line}</Text></li>)}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <Heading size="subtitle">Patterns</Heading>
        <Text size="sm" tone="muted" className="max-w-2xl">The agent picks one of these, or none. Examples show the structure; their wording is placeholder unless it comes from the link library.</Text>
        <div className="grid gap-4 lg:grid-cols-2">
          {patterns.map((pattern) => <PatternExample key={pattern.id} pattern={pattern} />)}
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Heading size="subtitle">When to use each component</Heading>
        <Text size="sm" tone="muted" className="max-w-2xl">Now: the agent may use it in answers. Needs actions: waits until taps reach the agent. Site only: used by the site’s own flows.</Text>
        <div className="flex flex-col divide-y divide-border-subtle rounded-lg border border-border-subtle">
          {Object.entries(usage).map(([name, u]) => (
            <div key={name} className="grid gap-2 p-4 md:grid-cols-[10rem_7rem_1fr_1fr]">
              <Text size="sm" tone="default" className="font-semibold">{name}</Text>
              <div><Badge variant={availabilityLabel[u.availability].variant} subtle>{availabilityLabel[u.availability].text}</Badge></div>
              <Text size="sm"><b>Use:</b> {u.use}</Text>
              <Text size="sm" tone="muted"><b>Avoid:</b> {u.avoid}</Text>
            </div>
          ))}
        </div>
      </div>
    </div>
    </A2uiHostProvider>
  );
}

// What the agent's UI gets on this page: the site's real color preview, but
// polls counted in memory, so trying them never votes on the live site
function useShowcaseHost(language: 'en' | 'sv'): A2uiHost {
  const live = useAgentUiHost(language);
  return useMemo(() => ({ ...live, vote: undefined, pollCounts: undefined }), [live]);
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

const nav = [
  { id: 'colors', label: 'Colors' },
  { id: 'typography', label: 'Typography' },
  { id: 'shape', label: 'Radius, spacing, widths' },
  { id: 'effects', label: 'Shadows, motion, layers' },
  { id: 'theme-editor', label: 'Theme editor' },
  { id: 'color-tester', label: 'Color tester' },
  { id: 'a2ui', label: 'A2UI catalog' },
  { id: 'a2ui-guidelines', label: 'A2UI guidelines' },
  { id: 'a2ui-playground', label: 'A2UI playground' },
];

const exampleGroups = [
  { id: 'protocol', title: 'How A2UI works' },
  { id: 'work', title: 'Scenarios: work' },
  { id: 'personal', title: 'Scenarios: Max as a person' },
] as const;

// Paste or pick agent messages and see them drawn. Everything the site would
// send back to the agent (actions, errors) shows up in the log.
function Playground() {
  const [exampleId, setExampleId] = useState(examples[0].id);
  const [json, setJson] = useState(() => JSON.stringify(examples[0].messages, null, 2));
  const [parseError, setParseError] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [language, setLanguage] = useState<'en' | 'sv'>(examples[0].language ?? 'en');
  const host = useShowcaseHost(language);
  const { surfaces, receive, reset, viewProps } = useA2ui({
    send: (out) => setLog((l) => [JSON.stringify(out.message, null, 2), ...l].slice(0, 20)),
  });

  const run = (text: string) => {
    setLog([]);
    reset();
    try {
      receive(JSON.parse(text));
      setParseError(null);
    } catch (e) {
      setParseError(e instanceof Error ? e.message : 'Not valid JSON');
    }
  };
  // Draw the first example on load
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => run(json), []);

  const pick = (id: string) => {
    const example = examples.find((e) => e.id === id);
    if (!example) return;
    const text = JSON.stringify(example.messages, null, 2);
    setExampleId(id);
    setLanguage(example.language ?? 'en');
    setJson(text);
    run(text);
  };
  const current = examples.find((e) => e.id === exampleId);

  return (
    <div className="flex flex-col gap-4">
      {exampleGroups.map((group) => (
        <div key={group.id} className="flex flex-col gap-2">
          <Text size="xs" tone="subtle" className="font-semibold uppercase tracking-wide">{group.title}</Text>
          <ToggleGroup type="single" variant="outline" className="flex-wrap justify-start" value={exampleId} onValueChange={(v) => v && pick(v)}>
            {examples.filter((e) => (e.group ?? 'protocol') === group.id).map((e) => <ToggleGroupItem key={e.id} value={e.id}>{e.title}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
      ))}
      {current && <Text size="sm" tone="muted">{current.description}</Text>}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <Label htmlFor="a2ui-json">Messages from the agent (JSON, one message or a list)</Label>
          <Textarea id="a2ui-json" value={json} onChange={(e) => setJson(e.target.value)} className="h-120 font-mono text-xs" spellCheck={false} />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => run(json)}>Render</Button>
            <Button size="sm" variant="ghost" onClick={() => pick(exampleId)}><RotateCcw /> Reset example</Button>
          </div>
          {parseError && <Text size="sm" tone="destructive" role="alert">{parseError}</Text>}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">Rendered</span>
            <ToggleGroup type="single" variant="outline" size="sm" value={language} onValueChange={(v) => v && setLanguage(v as 'en' | 'sv')} aria-label="The visitor's language">
              <ToggleGroupItem value="en">EN</ToggleGroupItem>
              <ToggleGroupItem value="sv">SV</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex min-h-40 flex-col gap-6 rounded-lg border border-border-subtle p-4" data-name="A2UI playground output">
            <A2uiHostProvider value={host}>
              {Object.values(surfaces).map((surface) => (
                <SurfaceView key={surface.surfaceId} surface={surface} {...viewProps(surface.surfaceId)} />
              ))}
            </A2uiHostProvider>
            {Object.keys(surfaces).length === 0 && <Text size="sm" tone="subtle">No surfaces.</Text>}
          </div>
          {Object.values(surfaces).map((surface) => (
            <details key={surface.surfaceId} className="text-sm">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Data model of “{surface.surfaceId}”</summary>
              <pre className="mt-2 overflow-x-auto rounded-lg border border-border-subtle bg-foreground/5 p-3 text-xs text-muted-foreground">
                {JSON.stringify(surface.dataModel, null, 2)}
              </pre>
            </details>
          ))}
          <span className="text-sm font-semibold">Sent to the agent</span>
          <pre className="max-h-80 overflow-auto rounded-lg border border-border-subtle bg-foreground/5 p-3 text-xs text-muted-foreground" data-name="A2UI outgoing log">
            {log.length ? log.join('\n\n') : 'Nothing yet. Click a button or a quick reply.'}
          </pre>
        </div>
      </div>
    </div>
  );
}

// The answer pieces with real library content. In chat they come from the
// agent through the A2UI catalog; here they're used directly.
const img = (id: string) => {
  const image = libraryImage(id)!;
  return { src: image.url, alt: image.alt.en };
};

function PollDemo() {
  const [counts, setCounts] = useState<Record<string, number>>({ lemon: 4, pomodoro: 6, onion: 3, mushroom: 2 });
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <Poll
      question="Which pasta wins?"
      options={[{ value: 'lemon', label: 'Lemon pasta' }, { value: 'pomodoro', label: 'Pasta pomodoro' }, { value: 'onion', label: 'Creamy onion pasta' }, { value: 'mushroom', label: 'Mushroom pasta' }]}
      counts={chosen ? counts : undefined}
      chosen={chosen}
      onVote={(v) => { setCounts((c) => ({ ...c, [v]: (c[v] ?? 0) + 1 })); setChosen(v); }}
    />
  );
}

function SwatchDemo() {
  const host = useAgentUiHost('en');
  return (
    <SwatchGroup
      colors={[{ token: 'favorite-purple', label: 'Purple', note: 'Max’s favorite' }, { token: 'favorite-orange', label: 'Orange', note: 'And this one' }, { token: 'primary', label: 'Primary' }]}
      tryable={PREVIEW_TOKENS}
      accent={host.accent}
      onTry={host.previewAccent}
    />
  );
}

function AnswerDemos() {
  const checkout = LIBRARY_COMPARISONS[0];
  return (
    <>
      <ComponentDoc id="case-card">
        <div className="flex w-full flex-col gap-2">
          <CaseCard title="Checkout optimisation" company="Skyltmax" href="https://maxthunberg.com/projects/checkout-page-optimisation/" image={img('checkout-cover')} description="A/B-tested checkout: +6.91% conversion, +18.85% on mobile." />
          <CaseCard title="Miranda Sans" company="Own project" href="https://maxthunberg.com/projects/miranda-sans/" emoji="🔤" description="Without a cover, the emoji stands in." />
        </div>
      </ComponentDoc>
      <ComponentDoc id="gallery">
        <Gallery images={['express-delivery-start', 'express-delivery-services', 'express-delivery-products'].map(img)} caption="Express Delivery: start page, services and products." />
      </ComponentDoc>
      <ComponentDoc id="before-after">
        <BeforeAfter before={{ ...img(checkout.before.imageId), label: checkout.before.label.en }} after={{ ...img(checkout.after.imageId), label: checkout.after.label.en }} />
      </ComponentDoc>
      <ComponentDoc id="data-table">
        <DataTable
          caption="Example: three roles compared"
          columns={['Example: role', 'Focus', 'Team']}
          rows={[['Designer', 'Example: flows and UI', '1–3'], ['Lead', 'Example: direction and people', '4–8'], ['Head of', 'Example: strategy', '8+']]}
        />
      </ComponentDoc>
      <ComponentDoc id="bar-chart">
        <BarChart title="Conversion lift" items={[{ label: 'Checkout, all', value: 6.91, valueText: '+6.91%' }, { label: 'Checkout, mobile', value: 18.85, valueText: '+18.85%' }, { label: 'Image archive', value: 18.92, valueText: '+18.92%' }]} />
      </ComponentDoc>
      <ComponentDoc id="meter">
        <div className="flex w-full flex-col gap-8">
          <Meter label="Golf handicap today" value={2.8} valueText="2.8" min={-2} max={36} reverse startLabel="36" endLabel="+2" markers={[{ value: -0.5, label: '+0.5, his best' }]} />
          <Meter label="How much Max likes…" startLabel="Not my thing" endLabel="Love it" markers={[{ value: 100, label: 'Pasta 🍝' }, { value: 4, label: 'Jogging 🏃' }]} />
        </div>
      </ComponentDoc>
      <ComponentDoc id="matrix">
        <Matrix xAxis="Effort" yAxis="Effect" quadrants={[{ title: 'Do first', items: ['Big effect, small effort'] }, { title: 'Plan it' }, { title: 'If there’s time' }, { title: 'Skip it' }]} />
      </ComponentDoc>
      <ComponentDoc id="checklist">
        <Checklist id="ds-checklist" title="Before we talk" items={['The role and team in two sentences', 'Your biggest challenge', 'A few times that work']} />
      </ComponentDoc>
      <ComponentDoc id="swatch">
        <SwatchDemo />
      </ComponentDoc>
      <ComponentDoc id="quote">
        <Quote text="Example: what a colleague says about working with Max." author="Example: a name" role="Example: their role" />
      </ComponentDoc>
      <ComponentDoc id="quiz">
        <Quiz
          title="How well do you know Max?"
          questions={[
            { question: 'What are Max’s rabbits called?', options: ['Mysan and Bosse', 'Lilla My and Benny', 'Benny and Björn'], answer: 1, explanation: 'Lilla My, called Mysan, and Benny.' },
            { question: 'What is his golf handicap today?', options: ['2.8', '12', '+0.5'], answer: 0, explanation: '2.8 today, +0.5 at his best.' },
          ]}
          results={['Let’s get to know each other!', 'Not bad!', 'Full marks!']}
        />
      </ComponentDoc>
      <ComponentDoc id="poll">
        <PollDemo />
      </ComponentDoc>
      <ComponentDoc id="profile-card">
        <div className="grid w-full max-w-160 grid-cols-1 gap-3 sm:grid-cols-2">
          <ProfileCard name="Max" description="In purple, one of his favorites" image={img('max-portrait-purple')} />
          <ProfileCard name="Lilla My" description="Called Mysan" emoji="🐰" />
        </div>
      </ComponentDoc>
      <ComponentDoc id="tile">
        <div className="grid w-full max-w-160 grid-cols-2 gap-3">
          <Tile image={img('max-portrait')} label="Max" value="Grew up in Växjö" />
          <Tile emoji="🍝" label="Favorite food" value="Pasta, any kind" onClick={() => {}} />
          <Tile emoji="⛳" label="Golf" value="Handicap 2.8" onClick={() => {}} />
          <Tile emoji="🏃" label="Not my thing" value="Jogging" />
        </div>
      </ComponentDoc>
      <ComponentDoc id="reveal-card">
        <div className="grid w-full max-w-160 grid-cols-2 gap-3 sm:grid-cols-3">
          <RevealCard emoji="🎹" title="An instrument" text="Max plays the piano, though the keyboard gathers some dust." />
          <RevealCard emoji="🧩" title="A puzzle" text="He can solve a Rubik’s cube." />
          <RevealCard emoji="🔤" title="Letters" text="He designed a typeface, Miranda Sans." />
        </div>
      </ComponentDoc>
      <ComponentDoc id="type-tester">
        <TypeTester id="ds-type-tester" font="miranda-sans" sample="Hello from Miranda Sans" />
      </ComponentDoc>
      <ComponentDoc id="countdown">
        <Countdown month={5} day={17} label="until Max’s birthday, 17 May" birthYear={1991} />
      </ComponentDoc>
      <Text size="xs" tone="subtle">{LIBRARY_IMAGES.length} images in the library: photos of Max and of his work.</Text>
    </>
  );
}

function ShimmerDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <span className="relative text-base">
        Ask me anything
        {run > 0 && <Shimmer key={run} />}
      </span>
      <Button variant="outline" size="sm" onClick={() => setRun((r) => r + 1)}>Play shimmer</Button>
    </div>
  );
}

export function Showcase() {
  const [slider, setSlider] = useState([60]);
  const [notify, setNotify] = useState(true);
  const [prompt, setPrompt] = useState('');
  const [sent, setSent] = useState<string[]>([]);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="mx-auto flex max-w-6xl gap-12 px-6 py-12">
        <nav className="sticky top-12 hidden max-h-[calc(100vh-6rem)] w-48 shrink-0 flex-col gap-1 overflow-y-auto text-sm lg:flex">
          <span className="mb-2 text-xs font-semibold uppercase tracking-wide text-subtle-foreground">Foundations</span>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="rounded-sm px-2 py-1 text-muted-foreground hover:bg-foreground/5 hover:text-foreground">
              {n.label}
            </a>
          ))}
          {groups.map((g) => (
            <div key={g.id} className="flex flex-col gap-1">
              <span className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-subtle-foreground">{g.title}</span>
              {components.filter((c) => c.group === g.id).map((c) => (
                <a key={c.id} href={`#${c.id}`} className="rounded-sm px-2 py-1 text-muted-foreground hover:bg-foreground/5 hover:text-foreground">
                  {c.name}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <main id="main-content" className="flex min-w-0 flex-1 flex-col gap-16">
          <header className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Heading as="h1" size="display">Design system</Heading>
              <Badge variant="highlight">Beta</Badge>
            </div>
            <Text size="lg" tone="muted" className="max-w-2xl">
              The building blocks of Ask Max. shadcn/ui components restyled with the site&apos;s tokens: the base
              for chat cards and for UI that Digital Max puts together on the fly with A2UI.
            </Text>
          </header>

          <Section id="colors" title="Colors" intro="All colors are CSS variables in styles/globals.css. Use the Tailwind class, never a hex value.">
            <Colors />
          </Section>

          <Section id="typography" title="Typography" intro="Gunilla Sans, 400 to 700. Sizes: 12, 14, 16, 18 and 20 for running text; 14 up to 64 for headings. Nothing in between. Use Heading and Text, not font sizes on raw elements.">
            <Typography />
          </Section>

          <Section id="shape" title="Radius, spacing and widths">
            <Shape />
          </Section>

          <Section id="effects" title="Shadows, motion and layers">
            <Effects />
          </Section>

          <Section
            id="theme-editor"
            title="Theme editor"
            intro="Try new values on this page. Nothing is saved: copy the CSS and paste it into the @theme block in styles/globals.css to keep it."
          >
            <ThemeEditor />
          </Section>

          <Section
            id="color-tester"
            title="Color tester"
            intro="Try the gray scale, primary, support (error, warning, info, success) and other colors. The gray scale is built like in Figma: each step is a neutral gray with a color layer on top in blend mode Color, at an opacity per step, so the color changes and the lightness never does. Primary and support colors show their contrast. This page changes as you go, and the colors follow you to other pages until Reset. Full screen shows an example site in dark and light mode. Copy CSS gives the lines for styles/globals.css."
          >
            <ColorTesterEditor />
          </Section>

          <Section
            id="a2ui"
            title="A2UI catalog"
            intro="What an agent may put in an answer. Generated from design-system/a2ui/catalog.tsx, where each component's schema sits next to the code that draws it. Host UI (prompt field, navigation, decor) is left out."
          >
            <Catalog />
          </Section>

          <Section
            id="a2ui-guidelines"
            title="A2UI guidelines"
            intro="How Digital Max should use the catalog: when UI belongs in an answer, patterns for the usual situations, and when to use each component. Edited in design-system/a2ui/guidelines.ts."
          >
            <Guidelines />
          </Section>

          <Section
            id="a2ui-playground"
            title="A2UI playground"
            intro="Agent messages in, design system out. Pick an example or paste your own A2UI v1.0 messages; actions and errors the site would send back show up in the log."
          >
            <Playground />
          </Section>

          <Section
            id="conversation"
            title="Conversation"
            intro="Ask Max's own components for the chat, built on the base components. These are what Digital Max will compose answers from."
          >
            <ComponentDoc id="prompt-input">
              <div className="flex w-full max-w-hero flex-col gap-3">
                <PromptInput
                  value={prompt}
                  onValueChange={setPrompt}
                  onSubmit={() => { if (prompt.trim()) { setSent((m) => [...m, prompt.trim()]); setPrompt(''); } }}
                  placeholder="Ask me about leadership"
                  aria-label="Try the prompt input"
                  actions={
                    <Button variant="ghost" size="icon" aria-label="Voice input" className="shrink-0 [&_svg]:size-6">
                      <AudioLines strokeWidth={1.5} />
                    </Button>
                  }
                />
                <PromptInput value="Waiting for an answer" onValueChange={() => {}} onSubmit={() => {}} loading aria-label="Loading example" />
                {sent.length > 0 && <p className="text-xs text-subtle-foreground">Sent: {sent.join(' · ')}</p>}
              </div>
            </ComponentDoc>

            <ComponentDoc id="chat-message">
              <div className="flex w-full max-w-chat flex-col gap-4">
                <div className="flex justify-end">
                  <ChatMessage from="user">What do you work with?</ChatMessage>
                </div>
                <ChatMessage>
                  I lead UX and build teams and tools. More on <ChatLink href="#chat-message">LinkedIn</ChatLink> and in my <strong className="font-semibold">portfolio</strong>.
                </ChatMessage>
                <ChatMessage>
                  Answers can include images:
                  <ChatImage src="/favicon.png" alt="Example image" className="max-w-[120px]" />
                </ChatMessage>
                <ChatMessage from="error">Something went wrong. Try again in a moment.</ChatMessage>
              </div>
            </ComponentDoc>

            <ComponentDoc id="link-card">
              <LinkCardGroup title="Want to dig deeper? Here's where to look:">
                <LinkCard href="#link-card" icon="📁" title="Portfolio" description="Selected cases and how I work" meta="maxthunberg.com" />
                <LinkCard href="#link-card" icon="💼" title="LinkedIn" description="Background and experience" meta="linkedin.com" />
              </LinkCardGroup>
            </ComponentDoc>

            <ComponentDoc id="thinking-indicator">
              <ThinkingIndicator lines={['Thinking initiated 🚀', 'Grabbing a coffee first ☕', 'Drawing it on a whiteboard first ✏️']} />
            </ComponentDoc>

            <ComponentDoc id="fit-check">
              <FitCheck
                sections={[
                  { title: '✅ Where we match', items: ['Example: leading design teams', 'Example: building design systems'] },
                  { title: "⚠️ Where I might not be your guy", items: ['Example: deep backend work'] },
                  { title: '❓ Still unclear', items: [] },
                ]}
              >
                <Button>📨 Send this to the real Max</Button>
              </FitCheck>
            </ComponentDoc>

            <ComponentDoc id="quick-reply">
              <QuickReply>Yes, let&apos;s do the fit check! ✅</QuickReply>
              <QuickReply>Tell me more</QuickReply>
            </ComponentDoc>

            <ComponentDoc id="prompt-card">
              <PromptCard icon={<PromptCardIcon>💬</PromptCardIcon>} title="Continue the conversation" description={<span className="block max-w-65 truncate">“What do you work with?”</span>} />
              <PromptCard icon={<PromptCardIcon>🤔</PromptCardIcon>} title="Why should Acme hire me?" description="Quick pitch, portfolio & CV" />
            </ComponentDoc>

            <ComponentDoc id="helpful-prompt">
              <HelpfulPrompt onAnswer={() => {}} />
            </ComponentDoc>
          </Section>

          <Section id="answer" title={groups.find((g) => g.id === 'answer')!.title} intro={groups.find((g) => g.id === 'answer')!.intro}>
            <AnswerDemos />
          </Section>

          <Section
            id="components"
            title="Components"
            intro="The shadcn/ui base. Each component shows what it maps to in the A2UI basic catalog. Components without a match become Ask Max extensions in our own catalog."
          >
            <ComponentDoc id="button">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
              <Button variant="destructive">Destructive</Button>
              <Button disabled>Disabled</Button>
              <div className="flex w-full flex-wrap items-center gap-4">
                <Button size="xs" variant="outline">Extra small</Button>
                <Button size="sm">Small</Button>
                <Button>Default</Button>
                <Button size="lg">Large</Button>
                <Button size="icon" aria-label="Info">
                  <Info />
                </Button>
                <Button size="icon-md" variant="ghost" aria-label="Info, medium icon">
                  <Info />
                </Button>
                <Button size="icon-lg" variant="ghost" aria-label="Info, large icon">
                  <Info />
                </Button>
              </div>
            </ComponentDoc>

            <ComponentDoc id="badge">
              <div className="flex flex-col gap-4">
                {([['Solid', false], ['Subtle', true]] as const).map(([label, subtle]) => (
                  <div key={label} className="flex flex-wrap items-center gap-3">
                    <span className="w-14 text-xs text-subtle-foreground">{label}</span>
                    <Badge subtle={subtle}>Default</Badge>
                    <Badge variant="secondary" subtle={subtle}>Secondary</Badge>
                    <Badge variant="highlight" subtle={subtle}>Beta</Badge>
                    <Badge variant="destructive" subtle={subtle}>Error</Badge>
                    <Badge variant="warning" subtle={subtle}>Warning</Badge>
                    <Badge variant="info" subtle={subtle}>Info</Badge>
                    <Badge variant="success" subtle={subtle}>Success</Badge>
                    {!subtle && <Badge variant="outline">Outline</Badge>}
                  </div>
                ))}
                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-14 text-xs text-subtle-foreground">size md</span>
                  <span className="flex items-center gap-2 font-semibold">
                    Max Thunberg <Badge variant="highlight" subtle size="md">v1.3.2 Beta</Badge>
                  </span>
                  <Badge subtle size="md">New</Badge>
                  <Badge variant="destructive" subtle size="md">Offline</Badge>
                </div>
              </div>
            </ComponentDoc>

            <ComponentDoc id="heading">
              <div className="flex w-full flex-col gap-3">
                <Heading as="p" size="display">Display</Heading>
                <Heading as="p" size="title">Title</Heading>
                <Heading as="p" size="subtitle">Subtitle</Heading>
                <Heading as="p" size="label">Label</Heading>
              </div>
            </ComponentDoc>

            <ComponentDoc id="text">
              <div className="flex w-full flex-col gap-3">
                <Text>Body text is gray-20, and <strong>emphasis is bold and foreground</strong> so it stands out.</Text>
                <Text tone="default">Default tone: foreground (gray-3), for labels.</Text>
                <Text tone="muted">Muted, for descriptions.</Text>
                <Text size="sm" tone="subtle">Subtle, for meta.</Text>
                <Text size="xs" tone="link">Extra small in the link color.</Text>
                <Text size="xs" tone="highlight" weight="semibold">Extra small, highlight, semibold.</Text>
              </div>
            </ComponentDoc>

            <ComponentDoc id="card">
              <Card variant="subtle" className="w-full max-w-120">
                <CardHeader>
                  <CardTitle>Subtle</CardTitle>
                  <CardDescription>variant="subtle": quieter, closer to the page.</CardDescription>
                </CardHeader>
              </Card>
              <Card className="w-full max-w-120">
                <CardHeader>
                  <CardTitle>Modernising engineering tools</CardTitle>
                  <CardDescription>A case about UX leadership and change.</CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Cards group related content. All chat cards (fit check, contact, links) build on this one.
                </CardContent>
                <CardFooter>
                  <Button>Read the case</Button>
                  <Button variant="ghost">Later</Button>
                </CardFooter>
              </Card>
            </ComponentDoc>

            <ComponentDoc id="input">
              <div className="flex w-full max-w-sm flex-col gap-2">
                <Label htmlFor="ds-email">Your email</Label>
                <Input id="ds-email" type="email" placeholder="name@company.com" />
              </div>
              <div className="flex w-full max-w-sm flex-col gap-2">
                <Label htmlFor="ds-disabled">Disabled</Label>
                <Input id="ds-disabled" disabled placeholder="Not editable" />
              </div>
            </ComponentDoc>

            <ComponentDoc id="textarea">
              <div className="flex w-full max-w-lg flex-col gap-2">
                <Label htmlFor="ds-message">Message</Label>
                <Textarea id="ds-message" placeholder="Ask me anything…" />
              </div>
            </ComponentDoc>

            <ComponentDoc id="label">
              <div className="flex items-center gap-2">
                <Checkbox id="ds-label-demo" />
                <Label htmlFor="ds-label-demo">Clicking the label toggles the box</Label>
              </div>
            </ComponentDoc>

            <ComponentDoc id="checkbox">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Checkbox id="ds-cb1" defaultChecked />
                  <Label htmlFor="ds-cb1">Design leadership</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="ds-cb2" />
                  <Label htmlFor="ds-cb2">Design systems</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="ds-cb3" disabled />
                  <Label htmlFor="ds-cb3">Disabled</Label>
                </div>
              </div>
            </ComponentDoc>

            <ComponentDoc id="switch">
              <div className="flex items-center gap-3">
                <Switch id="ds-switch" checked={notify} onCheckedChange={setNotify} />
                <Label htmlFor="ds-switch">Email me when Max replies ({notify ? 'on' : 'off'})</Label>
              </div>
            </ComponentDoc>

            <ComponentDoc id="radio-group">
              <RadioGroup defaultValue="call">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="call" id="ds-r1" />
                  <Label htmlFor="ds-r1">Book a call</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="email" id="ds-r2" />
                  <Label htmlFor="ds-r2">Send an email</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="later" id="ds-r3" />
                  <Label htmlFor="ds-r3">Just browsing</Label>
                </div>
              </RadioGroup>
            </ComponentDoc>

            <ComponentDoc id="select">
              <div className="flex w-full max-w-xs flex-col gap-2">
                <Label>Role</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Pick a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recruiter">Recruiter</SelectItem>
                    <SelectItem value="manager">Hiring manager</SelectItem>
                    <SelectItem value="designer">Designer</SelectItem>
                    <SelectItem value="other">Something else</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </ComponentDoc>

            <ComponentDoc id="toggle-group">
              <div className="flex flex-col gap-4">
                <ToggleGroup type="single" defaultValue="leadership" variant="outline" className="justify-start">
                  <ToggleGroupItem value="leadership">Leadership</ToggleGroupItem>
                  <ToggleGroupItem value="systems">Design systems</ToggleGroupItem>
                  <ToggleGroupItem value="ai">AI</ToggleGroupItem>
                </ToggleGroup>
                <ToggleGroup type="multiple" defaultValue={["bold"]} className="justify-start">
                  <ToggleGroupItem value="bold" aria-label="Bold">
                    <Bold />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="italic" aria-label="Italic">
                    <Italic />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="underline" aria-label="Underline">
                    <Underline />
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </ComponentDoc>

            <ComponentDoc id="toggle">
              <Toggle aria-label="Bold">
                <Bold />
              </Toggle>
              <Toggle variant="outline" defaultPressed>
                Pressed
              </Toggle>
            </ComponentDoc>

            <ComponentDoc id="slider">
              <div className="flex w-full max-w-sm flex-col gap-3">
                <Label>Value: {slider[0]}</Label>
                <Slider value={slider} onValueChange={setSlider} max={100} step={1} />
              </div>
            </ComponentDoc>

            <ComponentDoc id="tabs">
              <Tabs defaultValue="about" className="w-full max-w-lg">
                <TabsList>
                  <TabsTrigger value="about">About</TabsTrigger>
                  <TabsTrigger value="cases">Cases</TabsTrigger>
                  <TabsTrigger value="contact">Contact</TabsTrigger>
                </TabsList>
                <TabsContent value="about" className="text-muted-foreground">UX leader who builds teams and tools.</TabsContent>
                <TabsContent value="cases" className="text-muted-foreground">Selected work, one case at a time.</TabsContent>
                <TabsContent value="contact" className="text-muted-foreground">The fastest way is LinkedIn.</TabsContent>
              </Tabs>
            </ComponentDoc>

            <ComponentDoc id="accordion">
              <Accordion className="max-w-lg">
                <AccordionItem title="What was the problem?" defaultOpen>Example: customers dropped off at the last step of checkout.</AccordionItem>
                <AccordionItem title="What did the team do?">Example: tested a shorter flow against the old one.</AccordionItem>
                <AccordionItem title="What came out of it?">Example: more completed orders, mostly on mobile.</AccordionItem>
              </Accordion>
            </ComponentDoc>

            <ComponentDoc id="dialog">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Open dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Get in touch</DialogTitle>
                    <DialogDescription>Leave your email and Max will get back to you.</DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="ds-dialog-email">Email</Label>
                    <Input id="ds-dialog-email" placeholder="name@company.com" />
                  </div>
                  <DialogFooter className="gap-2 sm:gap-0">
                    <DialogClose asChild>
                      <Button variant="ghost">Cancel</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button>Send</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </ComponentDoc>

            <ComponentDoc id="sheet">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Open side panel</Button>
                </SheetTrigger>
                <SheetContent aria-describedby={undefined} className="gap-4 p-6">
                  <SheetTitle className="text-xl font-semibold">Side panel</SheetTitle>
                  <Text tone="muted">Slides in from the right. Escape or the backdrop closes it.</Text>
                  <SheetClose asChild>
                    <Button variant="secondary" className="self-start">Close</Button>
                  </SheetClose>
                </SheetContent>
              </Sheet>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Open full-screen menu</Button>
                </SheetTrigger>
                <SheetContent fullScreen aria-describedby={undefined}>
                  <div className="flex h-16 items-center justify-between px-3">
                    <SheetTitle className="text-base font-semibold">Max Thunberg</SheetTitle>
                    <SheetClose asChild>
                      <Button variant="ghost" size="icon-lg" aria-label="Close menu">
                        <Menu />
                      </Button>
                    </SheetClose>
                  </div>
                  <nav className="flex flex-col gap-2 px-3 py-8">
                    <SheetClose asChild><MenuItem>Home</MenuItem></SheetClose>
                    <SheetClose asChild><MenuItem external>LinkedIn</MenuItem></SheetClose>
                  </nav>
                </SheetContent>
              </Sheet>
            </ComponentDoc>

            <ComponentDoc id="context-menu">
              <ContextMenu>
                <ContextMenuTrigger asChild>
                  <PromptCard icon={<PromptCardIcon>💬</PromptCardIcon>} title="Right-click me" description="Or long press on touch" />
                </ContextMenuTrigger>
                <ContextMenuContent>
                  <ContextMenuItem>Open</ContextMenuItem>
                  <ContextMenuItem variant="destructive">🗑️ Delete conversation</ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            </ComponentDoc>

            <ComponentDoc id="separator">
              <div className="flex w-full max-w-sm flex-col gap-3 text-sm">
                <span>Above</span>
                <Separator />
                <div className="flex h-5 items-center gap-3 text-muted-foreground">
                  <span>LinkedIn</span>
                  <Separator orientation="vertical" />
                  <span>Email</span>
                  <Separator orientation="vertical" />
                  <span>CV</span>
                </div>
              </div>
            </ComponentDoc>

            <ComponentDoc id="tooltip">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline">Hover me</Button>
                </TooltipTrigger>
                <TooltipContent>Answers come from Digital Max</TooltipContent>
              </Tooltip>
            </ComponentDoc>

            <ComponentDoc id="alert">
              <Alert className="max-w-lg">
                <Info className="h-4 w-4" />
                <AlertTitle>Digital Max is in beta</AlertTitle>
                <AlertDescription>Answers can be wrong. Ask the real Max if it matters.</AlertDescription>
              </Alert>
              <Alert variant="destructive" className="max-w-lg">
                <TriangleAlert className="h-4 w-4" />
                <AlertTitle>Something went wrong</AlertTitle>
                <AlertDescription>The message didn&apos;t send. Try again in a moment.</AlertDescription>
              </Alert>
              <Alert variant="warning" className="max-w-lg">
                <TriangleAlert className="h-4 w-4" />
                <AlertTitle>Long conversation</AlertTitle>
                <AlertDescription>Answers may get slower. Start a new one if it drags.</AlertDescription>
              </Alert>
              <Alert variant="info" className="max-w-lg">
                <Info className="h-4 w-4" />
                <AlertTitle>New sources added</AlertTitle>
                <AlertDescription>Digital Max now knows about the latest projects.</AlertDescription>
              </Alert>
              <Alert variant="success" className="max-w-lg">
                <CircleCheck className="h-4 w-4" />
                <AlertTitle>Message sent</AlertTitle>
                <AlertDescription>Max gets it by email and answers within a few days.</AlertDescription>
              </Alert>
              <div className="flex w-full max-w-lg flex-col gap-2">
                <Alert variant="highlight" size="sm" role="status">
                  <AudioLines className="animate-pulse" />
                  <p>Listening... Speak in English</p>
                </Alert>
                <Alert variant="destructive" size="sm">
                  <MicOff />
                  <p>Microphone access was denied.</p>
                </Alert>
              </div>
            </ComponentDoc>

            <ComponentDoc id="skeleton">
              <div className="flex w-full max-w-sm items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
              <ShimmerDemo />
            </ComponentDoc>
          </Section>

          <Section id="layout" title={groups[2].title} intro={groups[2].intro}>
            <ComponentDoc id="nav">
              <div className="flex w-full flex-col gap-6">
                <div className="flex flex-wrap items-center gap-8">
                  <div className="flex items-center gap-2">
                    <NavBrand>Max Thunberg</NavBrand>
                    <Badge variant="highlight" subtle size="md">v1.3.2 Beta</Badge>
                  </div>
                  <div className="flex items-center gap-6">
                    <NavLink>Home</NavLink>
                    <NavLink external>LinkedIn</NavLink>
                    <NavLink>Coming soon</NavLink>
                  </div>
                </div>
                <div className="flex max-w-sm flex-col gap-2">
                  <MenuItem>Home</MenuItem>
                  <MenuItem external>LinkedIn</MenuItem>
                </div>
              </div>
            </ComponentDoc>

            <ComponentDoc id="theme-toggle">
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <Text size="sm" tone="muted">Switches the whole page, this one included.</Text>
              </div>
            </ComponentDoc>

            <ComponentDoc id="skip-link">
              <div className="relative h-16 w-full">
                <SkipLink href="#skip-link">Skip to main content</SkipLink>
                <Text size="sm" tone="muted">Press Tab from the top of the page to see it.</Text>
              </div>
            </ComponentDoc>

            <ComponentDoc id="guides">
              {(['x', 'bottom', 'all'] as const).map((sides) => (
                <div key={sides} className="relative flex h-24 w-40 items-center justify-center">
                  <Guides sides={sides} />
                  <code className="text-xs text-subtle-foreground">sides=&quot;{sides}&quot;</code>
                </div>
              ))}
            </ComponentDoc>

            <ComponentDoc id="photo-caption">
              <PhotoCaption title="Max Thunberg" subtitle="Example: role" />
            </ComponentDoc>

            <ComponentDoc id="feature-item">
              <div className="flex w-full max-w-md flex-col gap-4">
                <FeatureItem icon={<Brain />} title="Example feature" description="One sentence about what it does." />
                <FeatureItem icon={<BookOpen />} title="Another feature" description="Icons are lucide, 24px, stroke 1.5." />
              </div>
              <IconTile><Info /></IconTile>
            </ComponentDoc>

            <ComponentDoc id="stat">
              <StatGroup className="max-w-lg">
                <Stat value="+12%" label="Example: conversion" description="Example: A/B test over four weeks" />
                <Stat value="3×" label="Example: faster releases" />
              </StatGroup>
            </ComponentDoc>

            <ComponentDoc id="timeline">
              <Timeline
                className="max-w-lg"
                items={[
                  { meta: 'Example: 2018–2021', title: 'Example: designer', description: 'Example: one sentence about the role.' },
                  { meta: 'Example: 2021–2024', title: 'Example: design lead', description: 'Example: one sentence about the role.' },
                  { meta: 'Example: 2024–', title: 'Example: head of UX' },
                ]}
              />
            </ComponentDoc>
          </Section>

          <Section id="decor" title={groups[3].title} intro={groups[3].intro}>
            <ComponentDoc id="head-cable">
              <Text size="sm" tone="muted">A canvas tied to the hero photo and the prompt field. See it on the start page.</Text>
            </ComponentDoc>
            <ComponentDoc id="head-jack">
              <div className="relative h-24 w-16">
                <HeadJack phase="plugged" />
              </div>
            </ComponentDoc>
            <ComponentDoc id="luminous-filaments">
              <Text size="sm" tone="muted">WebGL, anchored to the photo. Turn on with SHOW_HEAD_FILAMENTS in PortfolioPage.</Text>
            </ComponentDoc>
            <ComponentDoc id="eye-glow">
              <div className="relative h-24 w-40 rounded-lg bg-black/30">
                <EyeGlow />
              </div>
            </ComponentDoc>
            <ComponentDoc id="gray-scale-photo">
              <GrayScalePhoto src={HERO_PHOTO} alt="Max Thunberg" className="h-48 w-auto" />
              <Text size="sm" tone="muted">One photo for each mode: switch mode and it changes. Change the gray scale in the color tester above and the photo follows.</Text>
            </ComponentDoc>
          </Section>
        </main>
      </div>
    </TooltipProvider>
  );
}
