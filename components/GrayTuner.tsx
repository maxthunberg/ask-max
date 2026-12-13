'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/design-system/ui/button';
import { Slider } from '@/design-system/ui/slider';
import { Checkbox } from '@/design-system/ui/checkbox';

// TEMPORARY: try the gray scale's orange live, then send the values to
// Claude. Only rendered by `next dev` (see app/layout.tsx). Remove once the
// scale is settled.
//
// Each step is set like Figma HSB: brightness 100 minus the step, one hue
// for all, a saturation per step. The values are set on <html>, so the whole
// site follows, and kept in localStorage until reset.

const STEPS = [3, 5, 10, 15, 20, 50, 80, 85, 90, 95, 97] as const;
type Step = (typeof STEPS)[number];
// What's in styles/globals.css now
const DEFAULTS = { hue: 30, sat: { 3: 22, 5: 18, 10: 15, 15: 12, 20: 10, 50: 8, 80: 10, 85: 12, 90: 15, 95: 18, 97: 22 } as Record<Step, number> };
const PAIRS: Partial<Record<Step, Step>> = { 3: 97, 5: 95, 10: 90, 15: 85, 20: 80, 80: 20, 85: 15, 90: 10, 95: 5, 97: 3 };
const STORAGE_KEY = 'askmax-gray-tuner';

type State = { hue: number; sat: Record<Step, number>; linked: boolean };

function hsbHex(hue: number, sat: number, brightness: number) {
  const v = brightness / 100;
  const s = sat / 100;
  const f = (n: number) => {
    const k = (n + hue / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return '#' + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
}

const hexFor = (state: State, step: Step) => hsbHex(state.hue, state.sat[step], 100 - step);

export function GrayTuner() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State>({ ...DEFAULTS, linked: true });
  const [copied, setCopied] = useState(false);
  const [changed, setChanged] = useState(false);

  // Pick up where you left off
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (saved) {
        setState(saved);
        setChanged(true);
      }
    } catch {
      // Nothing saved
    }
  }, []);

  useEffect(() => {
    if (!changed) return;
    const root = document.documentElement;
    for (const step of STEPS) root.style.setProperty(`--color-gray-${step}`, hexFor(state, step));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, changed]);

  const update = (next: (s: State) => State) => {
    setChanged(true);
    setState(next);
  };

  const setSat = (step: Step, value: number) =>
    update((s) => {
      const sat = { ...s.sat, [step]: value };
      const pair = PAIRS[step];
      if (s.linked && pair) sat[pair] = value;
      return { ...s, sat };
    });

  const reset = () => {
    for (const step of STEPS) document.documentElement.style.removeProperty(`--color-gray-${step}`);
    localStorage.removeItem(STORAGE_KEY);
    setChanged(false);
    setState({ ...DEFAULTS, linked: true });
  };

  const summary = [
    `Gråskala: nyans ${state.hue}`,
    ...STEPS.map((step) => `gray-${step}: mättnad ${state.sat[step]}% → ${hexFor(state, step)}`),
  ].join('\n');

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-dev-only
        className="fixed bottom-16 right-4 z-(--z-dev) flex items-center gap-2 rounded-full border border-border bg-dialog/90 px-3 py-2 text-xs font-semibold text-foreground shadow-popover backdrop-blur transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        Gray scale
      </button>
    );
  }

  return (
    <div
      data-dev-only
      role="dialog"
      aria-label="Gray scale tuner"
      className="fixed bottom-16 right-4 z-(--z-dev) flex max-h-[80vh] w-80 flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-dialog p-4 text-xs text-foreground shadow-dialog"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Gray scale (temporary)</span>
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close">
          <X />
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between">
          <span className="font-semibold">Hue</span>
          <span className="text-subtle-foreground">{state.hue}°</span>
        </div>
        <Slider value={[state.hue]} min={0} max={60} step={1} onValueChange={([hue]) => update((s) => ({ ...s, hue }))} aria-label="Hue" />
      </div>

      <label className="flex items-center gap-2">
        <Checkbox checked={state.linked} onCheckedChange={(v) => setState((s) => ({ ...s, linked: v === true }))} />
        Move pairs together (3 and 97, 5 and 95 …)
      </label>

      <div className="flex flex-col gap-3">
        {STEPS.map((step) => (
          <div key={step} className="flex items-center gap-3">
            <span className="h-6 w-6 shrink-0 rounded-sm border border-border" style={{ background: hexFor(state, step) }} />
            <div className="flex min-w-0 grow flex-col gap-1.5">
              <div className="flex justify-between">
                <span className="font-semibold">gray-{step}</span>
                <span className="text-subtle-foreground">
                  {state.sat[step]}% · <code>{hexFor(state, step)}</code>
                </span>
              </div>
              <Slider value={[state.sat[step]]} min={0} max={100} step={1} onValueChange={([v]) => setSat(step, v)} aria-label={`Saturation gray-${step}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            navigator.clipboard.writeText(summary).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            })
          }
        >
          {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy values'}
        </Button>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw /> Reset
        </Button>
      </div>
    </div>
  );
}
