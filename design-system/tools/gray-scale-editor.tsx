"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy, Maximize2, PanelRightClose, PanelRightOpen, RotateCcw, X } from "lucide-react"

import { Button } from "@/design-system/ui/button"
import { Checkbox } from "@/design-system/ui/checkbox"
import { Slider } from "@/design-system/ui/slider"
import { cn } from "@/design-system/lib/utils"
import {
  GRAY_PAIRS,
  GRAY_SCALE_DEFAULTS,
  TUNABLE_STEPS,
  applyGrayScale,
  grayScale,
  grayScaleCss,
  grayScaleSummary,
  hsbToHex,
  loadGrayScale,
  saveGrayScale,
  type GrayScaleSettings,
  type TunableStep,
} from "./gray-scale"

// Try the gray scale live, the way it's done in Figma: a color layer (hue on
// the color wheel, 0-360, and saturation) over each neutral gray in blend
// mode Color, at an opacity per step (see gray-scale.ts). Only the color
// changes, never the lightness. The page you're on changes
// as you drag. The settings are kept in this browser until Reset; Copy gives
// them to paste into styles/globals.css (or to send on).
//
// Three ways in, all local tools:
// - GrayScaleStudio: full screen, an example website in dark and light mode
//   behind the controls (/design-system/gray-scale)
// - GrayScaleEditor: the controls, on /design-system and in a panel under
//   `next dev`, with a link to the studio

export const STUDIO_PATH = "/design-system/gray-scale"

// Where the studio's close button goes: the page it was opened from (?from=),
// only a path on this site, else the editor on the design system page
const FALLBACK_RETURN = "/design-system#gray-scale-editor"
export function studioReturnPath(search: string) {
  const from = new URLSearchParams(search).get("from")
  return from && from.startsWith("/") && !from.startsWith("//") && !from.startsWith(STUDIO_PATH) ? from : FALLBACK_RETURN
}

// Opens the studio, remembering the page you're on to come back to
function openStudio() {
  const here = window.location.pathname + window.location.search + window.location.hash
  window.location.href = `${STUDIO_PATH}?from=${encodeURIComponent(here)}`
}
export const SAMPLE_PATH = "/design-system/sample"

// Inside a preview iframe the tools stay out of the way
export function useInPreview() {
  const [inPreview, setInPreview] = useState(false)
  useEffect(() => setInPreview(window.self !== window.top), [])
  return inPreview
}

// The settings, kept on the page and in storage. settings is null until
// something is moved (or was saved before): until then the CSS rules.
export function useGrayScale() {
  const [settings, setSettings] = useState<GrayScaleSettings | null>(null)
  const [linked, setLinked] = useState(true)

  useEffect(() => setSettings(loadGrayScale()), [])

  useEffect(() => {
    if (!settings) return
    applyGrayScale(document, settings)
    saveGrayScale(settings)
  }, [settings])

  const current = settings ?? GRAY_SCALE_DEFAULTS
  const setHue = (hue: number) => setSettings({ ...current, hue })
  const setSaturation = (saturation: number) => setSettings({ ...current, saturation })
  const setOpacity = (step: TunableStep, value: number) => {
    const opacity = { ...current.opacity, [step]: value }
    const pair = GRAY_PAIRS[step]
    if (linked && pair) opacity[pair] = value
    setSettings({ ...current, opacity })
  }
  const reset = () => {
    applyGrayScale(document, null)
    saveGrayScale(null)
    setSettings(null)
  }

  return { settings, current, linked, setLinked, setHue, setSaturation, setOpacity, reset }
}

type GrayScaleState = ReturnType<typeof useGrayScale>

export function GrayScaleControls({ state }: { state: GrayScaleState }) {
  const { current, settings, linked, setLinked, setHue, setSaturation, setOpacity, reset } = state
  const [copied, setCopied] = useState<"values" | "css" | null>(null)
  const scale = grayScale(current)

  const copy = (what: "values" | "css") => {
    const text = what === "values" ? grayScaleSummary(current) : `@theme static {\n${grayScaleCss(current)}\n}`
    navigator.clipboard.writeText(text).then(() => {
      setCopied(what)
      setTimeout(() => setCopied(null), 1500)
    })
  }

  return (
    <div className="flex flex-col gap-5 text-xs text-foreground">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold">
            <span className="h-4 w-4 rounded-full border border-border" style={{ background: hsbToHex(current.hue, 100, 100) }} />
            Hue
          </span>
          <span className="text-subtle-foreground">{current.hue}°</span>
        </div>
        <Slider variant="hue" value={[current.hue]} min={0} max={360} step={1} onValueChange={([hue]) => setHue(hue)} aria-label="Hue" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold">
            <span className="h-4 w-4 rounded-full border border-border" style={{ background: hsbToHex(current.hue, current.saturation, 100) }} />
            Saturation
          </span>
          <span className="text-subtle-foreground">{current.saturation}%</span>
        </div>
        <Slider value={[current.saturation]} min={0} max={100} step={1} onValueChange={([s]) => setSaturation(s)} aria-label="Saturation" />
        <span className="text-subtle-foreground">
          The color layer, laid over each gray in blend mode Color. Below: its opacity per step.
        </span>
      </div>

      <label className="flex items-center gap-2">
        <Checkbox checked={linked} onCheckedChange={(v) => setLinked(v === true)} />
        Move pairs together (3 and 97, 5 and 95 …)
      </label>

      <div className="flex flex-col gap-3">
        {TUNABLE_STEPS.map((step) => (
          <div key={step} className="flex items-center gap-3">
            <span className="h-6 w-6 shrink-0 rounded-sm border border-border" style={{ background: scale[step] }} />
            <div className="flex min-w-0 grow flex-col gap-1.5">
              <div className="flex justify-between gap-2">
                <span className="font-semibold">gray-{step}</span>
                <span className="text-subtle-foreground">
                  {current.opacity[step]}% · <code>{scale[step]}</code>
                </span>
              </div>
              <Slider
                value={[current.opacity[step]]}
                min={0}
                max={100}
                step={1}
                onValueChange={([v]) => setOpacity(step, v)}
                aria-label={`Opacity gray-${step}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => copy("values")}>
          {copied === "values" ? <Check /> : <Copy />} {copied === "values" ? "Copied" : "Copy values"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => copy("css")}>
          {copied === "css" ? <Check /> : <Copy />} {copied === "css" ? "Copied" : "Copy CSS"}
        </Button>
        <Button variant="ghost" size="sm" onClick={reset} disabled={!settings}>
          <RotateCcw /> Reset
        </Button>
      </div>
    </div>
  )
}

// The controls, with a way to the full screen studio
export function GrayScaleEditor({ className }: { className?: string }) {
  const state = useGrayScale()
  return (
    <div className={cn("flex max-w-sm flex-col gap-5", className)}>
      <Button variant="outline" size="sm" className="self-start" onClick={openStudio}>
        <Maximize2 /> Full screen, with examples in dark and light mode
      </Button>
      <GrayScaleControls state={state} />
    </div>
  )
}

type View = "split" | "dark" | "light"

// Full screen: the example website fills the screen, dark mode and light
// mode side by side (or one of them), the controls float beside it
export function GrayScaleStudio({ src = SAMPLE_PATH }: { src?: string }) {
  const state = useGrayScale()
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

  return (
    <div className="fixed inset-0 flex">
      <div className="flex min-w-0 grow">
        {view !== "light" && <ModePreview mode="dark" src={src} settings={state.settings} />}
        {view !== "dark" && <ModePreview mode="light" src={src} settings={state.settings} />}
      </div>

      {panelOpen ? (
        <aside
          aria-label="Gray scale"
          className="absolute bottom-4 right-4 top-4 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-5 overflow-y-auto rounded-xl border border-border bg-dialog/95 p-4 shadow-dialog backdrop-blur"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-heading">Gray scale</span>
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
          <GrayScaleControls state={state} />
        </aside>
      ) : (
        <div className="absolute right-4 top-4 flex gap-2">
          <Button variant="secondary" size="icon" onClick={() => setPanelOpen(true)} aria-label="Show the controls" className="shadow-popover">
            <PanelRightOpen />
          </Button>
          <Button variant="secondary" size="icon" onClick={close} aria-label="Close full screen" className="shadow-popover">
            <X />
          </Button>
        </div>
      )}
    </div>
  )
}

// One page in a mode, filling its share of the screen. Scrollable, like the
// real thing. The scale and the mode are set on the page inside.
function ModePreview({ mode, src, settings }: { mode: "dark" | "light"; src: string; settings: GrayScaleSettings | null }) {
  const frameRef = useRef<HTMLIFrameElement>(null)

  const paint = () => {
    const doc = frameRef.current?.contentDocument
    if (!doc) return
    if (mode === "light") doc.documentElement.dataset.theme = "light"
    else delete doc.documentElement.dataset.theme
    applyGrayScale(doc, settings)
  }

  // Again on every change; onLoad covers the first time
  useEffect(paint)

  return (
    <iframe
      ref={frameRef}
      src={src}
      title={`Example, ${mode} mode`}
      onLoad={paint}
      className="h-full min-w-0 grow border-0"
    />
  )
}
