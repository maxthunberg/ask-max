"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy, Maximize2, PanelRightClose, PanelRightOpen, Plus, RotateCcw, X } from "lucide-react"

import { Button } from "@/design-system/ui/button"
import { Input } from "@/design-system/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/ui/tabs"
import { cn } from "@/design-system/lib/utils"
import { useTheme } from "@/design-system/theme"
import { GrayScaleControls, useGrayScale } from "./gray-scale-editor"
import { GRAY_SCALE_DEFAULTS, applyGrayScale, grayScale, grayScaleSummary } from "./gray-scale"
import {
  COLOR_GROUPS,
  applyColorOverrides,
  colorOverridesCss,
  colorOverridesSummary,
  colorValue,
  contrastRatio,
  isHex,
  loadColorOverrides,
  saveColorOverrides,
  TEXT_STEPS,
  textEnds,
  textFor,
  textHasLight,
  textLedBy,
  textOn,
  primaryStates,
  type ColorMode,
  type ColorOverrides,
  type TesterColor,
  type TextEnds,
} from "./color-tester"
import { SAMPLE_PATH, openStudio, studioReturnPath } from "./paths"
import {
  PRESETS,
  isPresetActive,
  loadSavedExamples,
  newExample,
  nextExampleName,
  saveSavedExamples,
  type ColorPreset,
} from "./presets"

// The color tester: an example website (lorem ipsum, built from the design
// system) fills the screen in dark and light mode, the controls float
// beside it in four tabs: the gray scale, primary, support (error, warning,
// info, success) and other colors.
// Every change shows at once in both modes. Kept in this browser until
// Reset; Copy gives the values or the CSS. A local tool, at
// /design-system/color-tester.
//
// ColorTesterEditor: the same four tabs without the examples, on
// /design-system and in a panel under `next dev`, where the page you're on
// changes as you go.

// The changed primary, support and other colors, kept on the page and in storage
export function useColorOverrides(ends: TextEnds = textEnds()) {
  // null until read from storage, so nothing is saved over it before then
  const [stored, setStored] = useState<ColorOverrides | null>(null)
  const { theme } = useTheme()

  useEffect(() => setStored(loadColorOverrides() ?? {}), [])

  useEffect(() => {
    if (!stored) return
    saveColorOverrides(stored)
    // The page you're on, in its mode
    applyColorOverrides(document, stored, theme, ends)
  }, [stored, theme, ends.light, ends.dark])

  const overrides = stored ?? {}
  const setColor = (key: string, mode: ColorMode, value: string) =>
    setStored((o) => {
      const next = { ...o, [key]: { ...o?.[key], [mode]: value.toLowerCase() } }
      // Hover and active follow primary; change them after if you like
      if (key === "primary") {
        for (const [state, hex] of Object.entries(primaryStates(value.toLowerCase(), ends))) next[state] = { dark: hex }
      }
      return next
    })
  const reset = () => setStored({})
  // All the colors at once, like an example
  const load = (next: ColorOverrides) => setStored(next)

  return { overrides, setColor, reset, load }
}

type ColorState = ReturnType<typeof useColorOverrides>

// One color in one mode: a picker, the hex, and its contrast
function ColorField({
  label,
  value,
  against,
  minContrast,
  onChange,
}: {
  label: string
  value: string
  against: string
  minContrast: number
  onChange: (hex: string) => void
}) {
  const [text, setText] = useState(value)
  useEffect(() => setText(value), [value])
  const ratio = contrastRatio(value, against)
  const ok = ratio >= minContrast

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="h-9 w-9 shrink-0 cursor-pointer rounded-md border border-border bg-transparent"
      />
      <Input
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          if (isHex(e.target.value)) onChange(e.target.value)
        }}
        aria-label={`${label}, hex`}
        className="h-9 w-24 font-mono text-xs"
      />
      <span
        className={cn("whitespace-nowrap text-xs", ok ? "text-muted-foreground" : "text-destructive")}
        title={`Contrast, needs ${minContrast}:1`}
      >
        {ratio.toFixed(1)}:1 {ok ? "✓" : "✗"}
      </span>
    </div>
  )
}

// The text on a color, picked by contrast: a sample and the ratio
function TextOnRow({ label, color, text, ratio }: { label: string; color: string; text: "light" | "dark"; ratio: number; }) {
  const ok = ratio >= 4.5
  return (
    <div className="flex items-center gap-3">
      <span className="w-10 shrink-0 text-subtle-foreground">{label}</span>
      <span
        className="rounded-md px-3 py-1.5 font-semibold"
        style={{ background: color, color: `var(--color-gray-${TEXT_STEPS[text]})` }}
      >
        Button
      </span>
      <span className={cn("whitespace-nowrap", ok ? "text-muted-foreground" : "text-destructive")} title="Contrast, needs 4.5:1">
        {text === "light" ? "Light" : "Dark"} text, gray-{TEXT_STEPS[text]} · {ratio.toFixed(1)}:1 {ok ? "✓" : "✗"}
      </span>
    </div>
  )
}

function ColorGroupControls({
  colors,
  state,
  backgrounds,
  ends,
}: {
  colors: TesterColor[]
  state: ColorState
  /** The page in each mode, for the contrast */
  backgrounds: Record<ColorMode, string>
  /** The two text colors, gray-3 and gray-97 */
  ends: TextEnds
}) {
  return (
    <div className="flex flex-col gap-5 text-xs text-foreground">
      {colors.map((color) => {
        const modes: ColorMode[] = color.light ? ["dark", "light"] : ["dark"]
        const leads = textLedBy(color.key)
        const textModes: ColorMode[] = leads && textHasLight(leads) ? ["dark", "light"] : ["dark"]
        // Text on the color: hover and active are measured against primary's
        const against = (mode: ColorMode) => {
          const entry = textFor(color.key)
          if (color.contrast === "text-on" && entry) return ends[textOn(entry, mode, state.overrides, ends).end]
          return backgrounds[mode]
        }
        return (
          <div key={color.key} className="flex flex-col gap-2">
            <div className="flex flex-col">
              <span className="font-semibold text-heading">{color.name}</span>
              <span className="text-subtle-foreground">{color.usage}</span>
            </div>
            {modes.map((mode) => (
              <div key={mode} className="flex items-center gap-3">
                <span className="w-10 shrink-0 text-subtle-foreground">
                  {color.light ? (mode === "dark" ? "Dark" : "Light") : "Both"}
                </span>
                <ColorField
                  label={`${color.name}, ${color.light ? mode : "both modes"}`}
                  value={colorValue(color, mode, state.overrides)}
                  against={against(mode)}
                  minContrast={color.minContrast}
                  onChange={(hex) => state.setColor(color.key, mode, hex)}
                />
              </div>
            ))}
            {leads && (
              <div className="flex flex-col gap-2 pt-1">
                <span className="text-subtle-foreground">
                  Text on it{leads.on.length > 1 ? ", also on hover and active" : ""}: light or dark, whichever has more contrast (WCAG)
                  {leads.on.length > 1 && ". Hover and active follow primary, 15% and 30% further from the text"}
                </span>
                {textModes.map((mode) => {
                  const t = textOn(leads, mode, state.overrides, ends)
                  return (
                    <TextOnRow
                      key={mode}
                      label={textModes.length > 1 ? (mode === "dark" ? "Dark" : "Light") : "Both"}
                      color={colorValue(color, mode, state.overrides)}
                      text={t.end}
                      ratio={t.ratio}
                    />
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function CopyAndReset({ values, css, onReset, canReset }: { values: string; css: string; onReset: () => void; canReset: boolean }) {
  // Reset puts everything back: gray scale and colors
  const [copied, setCopied] = useState<"values" | "css" | null>(null)
  const copy = (what: "values" | "css") =>
    navigator.clipboard.writeText(what === "values" ? values : css).then(() => {
      setCopied(what)
      setTimeout(() => setCopied(null), 1500)
    })
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="sm" onClick={() => copy("values")}>
        {copied === "values" ? <Check /> : <Copy />} {copied === "values" ? "Copied" : "Copy values"}
      </Button>
      <Button variant="secondary" size="sm" onClick={() => copy("css")} disabled={!css}>
        {copied === "css" ? <Check /> : <Copy />} {copied === "css" ? "Copied" : "Copy CSS"}
      </Button>
      <Button variant="ghost" size="sm" onClick={onReset} disabled={!canReset}>
        <RotateCcw /> Reset all
      </Button>
    </div>
  )
}

type GrayState = ReturnType<typeof useGrayScale>

const PRIMARY = COLOR_GROUPS[0].colors[0]

// An example's colors as overlapping dots: its dark page, its light page
// and its primary
function Swatches({ preset, className }: { preset: ColorPreset; className?: string }) {
  const scale = grayScale(preset.gray ?? GRAY_SCALE_DEFAULTS)
  return (
    <span className="flex" aria-hidden="true">
      {[scale[97], scale[3], colorValue(PRIMARY, "dark", preset.colors)].map((color, i) => (
        <span key={i} className={cn("-ml-1 h-3 w-3 rounded-full border border-border first:ml-0", className)} style={{ background: color }} />
      ))}
    </span>
  )
}

// The examples you added, read from this browser once mounted
function useSavedExamples() {
  // null until read from storage, so nothing is saved over it before then
  const [saved, setSaved] = useState<ColorPreset[] | null>(null)
  useEffect(() => setSaved(loadSavedExamples()), [])
  const keep = (next: ColorPreset[]) => {
    setSaved(next)
    saveSavedExamples(next)
  }
  return { saved, keep }
}

// Examples: a whole look in one click. Each shows its dark page, its light
// page and its primary. Add keeps the look you have now as one more, in this
// browser; those have a button to remove them
function Presets({ gray, colors }: { gray: GrayState; colors: ColorState }) {
  const { saved, keep } = useSavedExamples()
  // The name being typed for a new one, null while not adding
  const [name, setName] = useState<string | null>(null)
  const all = [...PRESETS, ...(saved ?? [])]
  // The look now is one of them already: nothing new to add
  const known = all.some((preset) => isPresetActive(preset, gray.settings, colors.overrides))
  const add = () => {
    if (!name?.trim()) return
    keep([...(saved ?? []), newExample(name, gray.settings, colors.overrides)])
    setName(null)
  }

  return (
    <div className="flex flex-col gap-2 text-xs">
      <span className="font-semibold text-heading">Examples</span>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Examples">
        {all.map((preset) => {
          const active = isPresetActive(preset, gray.settings, colors.overrides)
          const removable = !PRESETS.includes(preset)
          return (
            <span key={preset.id} className="flex">
              <Button
                variant={active ? "secondary" : "outline"}
                size="xs"
                aria-pressed={active}
                onClick={() => {
                  gray.load(preset.gray)
                  colors.load(preset.colors)
                }}
                className={cn(active && "border-foreground", removable && "rounded-r-none")}
              >
                <Swatches preset={preset} />
                {preset.name}
                {active && <Check />}
              </Button>
              {removable && (
                <Button
                  variant={active ? "secondary" : "outline"}
                  size="xs"
                  aria-label={`Remove ${preset.name}`}
                  onClick={() => keep((saved ?? []).filter((e) => e.id !== preset.id))}
                  className={cn("rounded-l-none border-l-0 px-1.5", active && "border-foreground")}
                >
                  <X />
                </Button>
              )}
            </span>
          )
        })}
        {name === null ? (
          <Button
            variant="ghost"
            size="xs"
            disabled={known || !saved}
            title={known ? "This look is already an example. Change a color to add a new one" : undefined}
            onClick={() => setName(nextExampleName(saved ?? []))}
          >
            <Plus /> Add
          </Button>
        ) : (
          <form
            className="flex items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault()
              add()
            }}
          >
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => {
                // Escape leaves the name, not the tester
                if (e.key === "Escape") {
                  e.stopPropagation()
                  setName(null)
                }
              }}
              aria-label="Name of the new example"
              maxLength={40}
              className="h-7 w-36 px-2 text-xs"
            />
            <Button type="submit" size="xs" disabled={!name.trim()}>
              Save
            </Button>
            <Button type="button" variant="ghost" size="xs" aria-label="Cancel" onClick={() => setName(null)}>
              <X />
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

// The four tabs: the gray scale, primary, support and other colors
function ColorTesterTabs({ gray, colors }: { gray: GrayState; colors: ColorState }) {
  const scale = grayScale(gray.current ?? GRAY_SCALE_DEFAULTS)
  // Pages: gray-97 dark, gray-3 light. Text on colors: gray-3 or gray-97
  const backgrounds = { dark: scale[97], light: scale[3] }
  const ends = textEnds(gray.current)
  const changedColors = Object.keys(colors.overrides).length > 0
  // Copy values gives every color in the tester from any tab: the gray scale,
  // primary, support and the text on them
  const allValues = `${grayScaleSummary(gray.current)}\n\n${colorOverridesSummary(colors.overrides, ends)}`
  // One Reset for everything, whichever tab it's pressed in
  const resetAll = {
    onReset: () => {
      gray.reset()
      colors.reset()
    },
    canReset: !!gray.settings || changedColors,
  }

  return (
    <div className="flex flex-col gap-5">
    <Presets gray={gray} colors={colors} />
    <Tabs defaultValue="gray">
      <TabsList className="w-full">
        <TabsTrigger value="gray" className="grow">Gray scale</TabsTrigger>
        {COLOR_GROUPS.map((g) => (
          <TabsTrigger key={g.id} value={g.id} className="grow">{g.title}</TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="gray" className="pt-4">
        <GrayScaleControls state={gray} resetAll={resetAll} allValues={allValues} />
      </TabsContent>
      {COLOR_GROUPS.map((g) => (
        <TabsContent key={g.id} value={g.id} className="flex flex-col gap-5 pt-4">
          <ColorGroupControls colors={g.colors} state={colors} backgrounds={backgrounds} ends={ends} />
          <CopyAndReset
            values={allValues}
            css={colorOverridesCss(colors.overrides, ends)}
            onReset={resetAll.onReset}
            canReset={resetAll.canReset}
          />
        </TabsContent>
      ))}
    </Tabs>
    </div>
  )
}

// The tabs on a page, with the way to the full screen tester
export function ColorTesterEditor({ className }: { className?: string }) {
  const gray = useGrayScale()
  const colors = useColorOverrides(textEnds(gray.current))
  return (
    <div className={cn("flex max-w-sm flex-col gap-5", className)}>
      <Button variant="outline" size="sm" className="self-start" onClick={openStudio}>
        <Maximize2 /> Color tester, full screen in dark and light mode
      </Button>
      <ColorTesterTabs gray={gray} colors={colors} />
    </div>
  )
}

type View = "split" | "dark" | "light"

export function ColorTester({ src = SAMPLE_PATH }: { src?: string }) {
  const gray = useGrayScale()
  const colors = useColorOverrides(textEnds(gray.current))
  const [view, setView] = useState<View>("split")
  const [panelOpen, setPanelOpen] = useState(true)

  // Close: back to where you were. Escape does the same
  const close = () => {
    window.location.href = studioReturnPath(window.location.search)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Scrolling one example scrolls the other to the same place. echo: where
  // we just put a page, so its own scroll event isn't passed back
  const frames = useRef<Partial<Record<ColorMode, HTMLIFrameElement | null>>>({})
  const echo = useRef<Partial<Record<ColorMode, number>>>({})
  const syncScroll = (from: ColorMode) => {
    const source = frames.current[from]?.contentWindow
    if (!source) return
    const expected = echo.current[from]
    echo.current[from] = undefined
    if (expected !== undefined && Math.abs(source.scrollY - expected) < 2) return
    const to = from === "dark" ? "light" : "dark"
    const target = frames.current[to]?.contentWindow
    if (!target || Math.abs(target.scrollY - source.scrollY) < 1) return
    target.scrollTo({ top: source.scrollY, behavior: "instant" })
    echo.current[to] = target.scrollY
  }

  // Each example gets the gray scale and the colors of its own mode
  const paint = (doc: Document, mode: ColorMode) => {
    if (mode === "light") doc.documentElement.dataset.theme = "light"
    else delete doc.documentElement.dataset.theme
    applyGrayScale(doc, gray.settings)
    applyColorOverrides(doc, colors.overrides, mode, textEnds(gray.current))
  }

  return (
    <div className="fixed inset-0 flex">
      <div className="flex min-w-0 grow">
        {view !== "light" && <ModePreview mode="dark" src={src} paint={paint} frames={frames} onScroll={syncScroll} />}
        {view !== "dark" && <ModePreview mode="light" src={src} paint={paint} frames={frames} onScroll={syncScroll} />}
      </div>

      {panelOpen ? (
        <aside
          aria-label="Color tester"
          className="absolute bottom-4 right-4 top-4 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-5 overflow-y-auto rounded-xl border border-border bg-dialog/95 p-4 shadow-dialog backdrop-blur"
        >
          {/* Stays at the top while the controls scroll under it. -top-4: sticky counts from inside the padding */}
          <div className="sticky -top-4 z-(--z-raised) -mx-4 -mt-4 flex items-center justify-between gap-2 bg-dialog px-4 pb-2 pt-4">
            <span className="text-sm font-semibold text-heading">Color tester</span>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={() => setPanelOpen(false)} aria-label="Hide the controls">
                <PanelRightClose />
              </Button>
              <Button variant="ghost" size="icon" onClick={close} aria-label="Close full screen">
                <X />
              </Button>
            </div>
          </div>
          <div className="flex gap-1" role="group" aria-label="Show">
            {(["split", "dark", "light"] as const).map((v) => (
              <Button key={v} variant={view === v ? "secondary" : "ghost"} size="sm" onClick={() => setView(v)} aria-pressed={view === v}>
                {v === "split" ? "Dark and light" : v === "dark" ? "Dark" : "Light"}
              </Button>
            ))}
          </div>

          <ColorTesterTabs gray={gray} colors={colors} />
        </aside>
      ) : (
        // One column top right: close the full screen, show the controls,
        // then the examples
        <div className="absolute right-4 top-4 flex flex-col gap-2">
          <Button variant="secondary" size="icon" onClick={close} aria-label="Close full screen" className="shadow-popover">
            <X />
          </Button>
          <Button variant="secondary" size="icon" onClick={() => setPanelOpen(true)} aria-label="Show the controls" className="shadow-popover">
            <PanelRightOpen />
          </Button>
          <ExampleRail gray={gray} colors={colors} />
        </div>
      )}
    </div>
  )
}

// While the controls are hidden: a round button for each example, to
// switch looks without opening them
function ExampleRail({ gray, colors }: { gray: GrayState; colors: ColorState }) {
  const { saved } = useSavedExamples()
  return (
    <div className="flex flex-col gap-2" role="group" aria-label="Examples">
      {[...PRESETS, ...(saved ?? [])].map((preset) => {
        const active = isPresetActive(preset, gray.settings, colors.overrides)
        return (
          <Button
            key={preset.id}
            variant="secondary"
            aria-label={preset.name}
            title={preset.name}
            aria-pressed={active}
            onClick={() => {
              gray.load(preset.gray)
              colors.load(preset.colors)
            }}
            className={cn("h-10 w-10 rounded-full p-0 shadow-popover", active && "ring-2 ring-foreground ring-offset-2 ring-offset-background")}
          >
            <Swatches preset={preset} className="-ml-1.5 h-3.5 w-3.5" />
          </Button>
        )
      })}
    </div>
  )
}

// The pages in the examples that already scroll the other one
const followed = new WeakSet<Document>()

// One page in a mode, filling its share of the screen. Scrollable, like the
// real thing. paint sets the mode and the colors on the page inside.
// frames and onScroll keep the two in step: a page that loads starts where
// the other one is, and its scrolling moves the other.
function ModePreview({
  mode,
  src,
  paint,
  frames,
  onScroll,
}: {
  mode: ColorMode
  src: string
  paint: (doc: Document, mode: ColorMode) => void
  frames: React.RefObject<Partial<Record<ColorMode, HTMLIFrameElement | null>>>
  onScroll: (mode: ColorMode) => void
}) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const repaint = () => {
    const doc = frameRef.current?.contentDocument
    if (doc) paint(doc, mode)
  }

  // Again on every change; onLoad covers the first time
  useEffect(repaint)

  // Once per page in the frame: each new page (a link, a reload) needs its
  // own listener, and the page may have loaded before React was ready
  const follow = () => {
    const frame = frameRef.current
    const doc = frame?.contentDocument
    const win = frame?.contentWindow
    if (!doc || !win || doc.readyState !== "complete" || followed.has(doc)) return
    followed.add(doc)
    win.addEventListener("scroll", () => onScroll(mode), { passive: true })
    const other = frames.current[mode === "dark" ? "light" : "dark"]?.contentWindow
    if (other?.scrollY) win.scrollTo({ top: other.scrollY, behavior: "instant" })
  }

  useEffect(() => {
    frames.current[mode] = frameRef.current
    follow()
    return () => {
      frames.current[mode] = null
    }
  }, [frames, mode])

  const load = () => {
    repaint()
    follow()
  }

  return <iframe ref={frameRef} src={src} title={`Example, ${mode} mode`} onLoad={load} className="h-full min-w-0 grow border-0" />
}
