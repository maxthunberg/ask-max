"use client"

import { useEffect, useState } from "react"
import { Check, Copy, RotateCcw } from "lucide-react"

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
// changes, never the lightness. The page you're on changes as you drag. The
// settings are kept in this browser until Reset; Copy gives them to paste
// into styles/globals.css (or to send on).
//
// GrayScaleControls: the gray scale tab of the color tester
// (color-tester-studio.tsx), on its own page and in its editor.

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
  // A whole scale at once, like a favorite. null: back to the CSS
  const load = (next: GrayScaleSettings | null) => (next ? setSettings(next) : reset())

  return { settings, current, linked, setLinked, setHue, setSaturation, setOpacity, reset, load }
}

type GrayScaleState = ReturnType<typeof useGrayScale>

// resetAll: one Reset for the whole color tester, gray scale and colors.
// allValues: Copy values gives everything in the tester, not just the scale
export function GrayScaleControls({
  state,
  resetAll,
  allValues,
}: {
  state: GrayScaleState
  resetAll?: { onReset: () => void; canReset: boolean }
  allValues?: string
}) {
  const { current, settings, linked, setLinked, setHue, setSaturation, setOpacity, reset } = state
  const [copied, setCopied] = useState<"values" | "css" | null>(null)
  const scale = grayScale(current)

  const copy = (what: "values" | "css") => {
    const text = what === "values" ? (allValues ?? grayScaleSummary(current)) : `@theme static {\n${grayScaleCss(current)}\n}`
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
        <Button variant="ghost" size="sm" onClick={resetAll?.onReset ?? reset} disabled={!(resetAll?.canReset ?? settings)}>
          <RotateCcw /> {resetAll ? "Reset all" : "Reset"}
        </Button>
      </div>
    </div>
  )
}

// The controls, with a way to the full screen color tester
