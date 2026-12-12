"use client";

import { RefObject, useEffect, useRef } from 'react';

// Metal jack sitting in Max's scalp where the cable leaves his head. Drawn on
// top of the hero photo; the cable itself is drawn behind the photo and
// starts at the top of this jack (HeadCable's headX/headY match JACK_TOP).
// Lit from the top right like the photo, in the photo's cool lavender greys.
// Positions are in the photo's own pixels (526 × 701).
const PHOTO = { width: 526, height: 701 };
const JACK_BASE = { x: 273, y: 53 }; // A few pixels into the scalp at the crown
const JACK_TILT = 12; // Degrees, leans the way the cable goes
const JACK_LENGTH = 27; // From the base to the hole the cable comes out of

// Where the cable leaves the jack, as shares of the photo, for HeadCable
const tilt = (JACK_TILT * Math.PI) / 180;
export const JACK_TOP = {
  x: (JACK_BASE.x + JACK_LENGTH * Math.sin(tilt)) / PHOTO.width,
  y: (JACK_BASE.y - JACK_LENGTH * Math.cos(tilt)) / PHOTO.height,
};

// Drawn at twice the size it's shown, for finer detail
const GROOVES = [24, 31, 38, 45];
// Plugging in, three phases that hand over at the same speed so nothing stops:
// 1. Glide: from 64px out (along its own tilt) to 16px, always moving and
//    slowly speeding up, drifting once right and once left with a slight
//    tilt that settles so it's lined up.
// 2. Snap: the last 16px with a hard acceleration, it really goes in.
// 3. Seat: pressed a little too far, springs back with a small damped
//    rebound and sits still, while the light in the collar flashes.
const JACK_START = 64; // Screen px
const JACK_SNAP = 16;
const GLIDE_DURATION = 1800; // ms
const SNAP_DURATION = 140;
const SEAT_DURATION = 260;
const JACK_PLUG_DURATION = GLIDE_DURATION + SNAP_DURATION + SEAT_DURATION;
const SWAY = 2.5; // Screen px
const TILT = 1.5; // Degrees
const OVERSHOOT = 2.4; // Screen px into the scalp

// "waiting": out at the start, "plugging": on its way in, "plugged": in
export type JackPhase = 'waiting' | 'plugging' | 'plugged';

interface HeadJackProps {
  phase?: JackPhase;
  onPlugged?: () => void;
  // Marks where the cable leaves the jack, HeadCable follows it every frame
  exitRef?: RefObject<SVGCircleElement | null>;
}

// SVG units are half a screen pixel (drawn at twice the size)
const pose = (x: number, y: number, rotate: number) => `translate(${x * 2}px, ${-y * 2}px) rotate(${rotate}deg)`;

// Glide, u from 0 to 1: distance left, sway and tilt
function glide(u: number) {
  // Always moving, a bit faster towards the end
  const progress = 0.6 * u + 0.4 * u * u;
  // One gentle swing right then left, gone by the end
  const settle = 1 - u;
  return {
    distance: JACK_START - (JACK_START - JACK_SNAP) * progress,
    x: SWAY * Math.sin(2 * Math.PI * u) * settle,
    rotate: TILT * Math.sin(2 * Math.PI * u + 0.6) * settle,
  };
}

// Where the jack is, t ms into plugging in
function plugPose(t: number): { x: number; distance: number; rotate: number; flash: number } {
  if (t < GLIDE_DURATION) return { ...glide(t / GLIDE_DURATION), flash: 0 };
  t -= GLIDE_DURATION;
  if (t < SNAP_DURATION) {
    // Starts at the glide's end speed and accelerates hard
    const s = t / SNAP_DURATION;
    const glideEndSpeed = (JACK_START - JACK_SNAP) * 1.4 * (SNAP_DURATION / GLIDE_DURATION);
    return { x: 0, rotate: 0, distance: JACK_SNAP - (glideEndSpeed * s + (JACK_SNAP - glideEndSpeed) * s * s), flash: 0 };
  }
  t -= SNAP_DURATION;
  // Pressed in a little too far, then a small damped rebound
  const v = Math.min(1, t / SEAT_DURATION);
  return { x: 0, rotate: 0, distance: -OVERSHOOT * Math.sin(3 * Math.PI * v) * Math.exp(-4 * v), flash: 1 - v };
}

export function HeadJack({ phase = 'plugged', onPlugged, exitRef }: HeadJackProps) {
  const plugged = phase === 'plugged';
  const jackRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGGElement>(null);
  const glowRef = useRef<SVGCircleElement>(null);
  const contactShadowRef = useRef<SVGEllipseElement>(null);
  const onPluggedRef = useRef(onPlugged);
  onPluggedRef.current = onPlugged;

  useEffect(() => {
    if (phase !== 'plugging') return;
    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const { x, distance, rotate, flash } = plugPose(elapsed);
      jackRef.current?.style.setProperty('transform', pose(x, distance, rotate));
      if (shadowRef.current) shadowRef.current.style.opacity = String(0.25 + 0.75 * (1 - Math.max(0, distance) / JACK_START));
      // The tight contact shadow builds up during the snap, full as it hits
      contactShadowRef.current?.setAttribute('opacity', String(0.6 * Math.min(1, Math.max(0, 1 - distance / JACK_SNAP))));
      // The collar lights up as it goes in
      if (glowRef.current) {
        glowRef.current.setAttribute('r', String(7 + 6 * flash));
        glowRef.current.style.opacity = String(1 + flash);
      }
      if (elapsed >= JACK_PLUG_DURATION) {
        onPluggedRef.current?.();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const resting = glide(0);
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="30"
      viewBox="0 0 32 60"
      className="pointer-events-none absolute overflow-visible"
      style={{
        left: `${(JACK_BASE.x / PHOTO.width) * 100}%`,
        top: `${(JACK_BASE.y / PHOTO.height) * 100}%`,
        transform: `translate(-50%, -100%) rotate(${JACK_TILT}deg)`,
        transformOrigin: '50% 100%',
      }}
    >
      <defs>
        {/* Round metal lit from the right: dark left side, bright streak right of centre */}
        <linearGradient id="jack-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--color-metal-850)' }} />
          <stop offset="0.35" style={{ stopColor: 'var(--color-metal-700)' }} />
          <stop offset="0.62" style={{ stopColor: 'var(--color-metal-200)' }} />
          <stop offset="0.72" style={{ stopColor: 'var(--color-metal-50)' }} />
          <stop offset="0.86" style={{ stopColor: 'var(--color-metal-500)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-metal-750)' }} />
        </linearGradient>
        <linearGradient id="jack-metal-dark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--color-metal-925)' }} />
          <stop offset="0.6" style={{ stopColor: 'var(--color-metal-600)' }} />
          <stop offset="0.75" style={{ stopColor: 'var(--color-metal-400)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-metal-800)' }} />
        </linearGradient>
        {/* Flat tops catch the light from above, brightest towards the right */}
        <linearGradient id="jack-cap" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" style={{ stopColor: 'var(--color-metal-600)' }} />
          <stop offset="0.7" style={{ stopColor: 'var(--color-metal-100)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-metal-300)' }} />
        </linearGradient>
        <radialGradient id="jack-glow">
          <stop offset="0" style={{ stopColor: 'var(--color-link)' }} stopOpacity="0.85" />
          <stop offset="1" style={{ stopColor: 'var(--color-primary)' }} stopOpacity="0" />
        </radialGradient>
        <filter id="jack-shadow-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* Shadow on the scalp, falling down to the left away from the light.
          Softer and fainter while the jack hovers above */}
      <g ref={shadowRef} style={{ opacity: plugged ? 1 : 0.25 }}>
        <ellipse cx="11" cy="58" rx="17" ry="4" style={{ fill: 'var(--color-shadow)' }} opacity="0.5" filter="url(#jack-shadow-blur)" />
        {/* Tight contact shadow where it goes into the skin, only once plugged in */}
        <ellipse ref={contactShadowRef} cx="15" cy="57" rx="14" ry="2.2" style={{ fill: 'var(--color-shadow)' }} opacity={plugged ? 0.6 : 0} />
      </g>

      {/* The jack itself */}
      <g
        ref={jackRef}
        style={{
          // Turns around the tip that goes into the scalp
          transformOrigin: '16px 56px',
          transform: plugged ? pose(0, 0, 0) : pose(resting.x, resting.distance, resting.rotate),
        }}
      >

      {/* Flange sitting on the skin */}
      <rect x="3" y="50" width="26" height="6" fill="url(#jack-metal)" />
      <ellipse cx="16" cy="56" rx="13" ry="2.4" fill="url(#jack-metal)" />
      <ellipse cx="16" cy="50" rx="13" ry="2.6" fill="url(#jack-cap)" />

      {/* Body, its rounded bottom edge resting on the flange */}
      <rect x="5" y="16" width="22" height="34.5" fill="url(#jack-metal)" />
      <ellipse cx="16" cy="50.5" rx="11" ry="2.2" fill="url(#jack-metal)" />
      {/* Grooves curve around the cylinder: dark cut, lit edge below it */}
      {GROOVES.map((y) => (
        <g key={y}>
          <path d={`M5 ${y} Q16 ${y + 2.4} 27 ${y}`} fill="none" style={{ stroke: 'var(--color-metal-900)' }} strokeWidth="1.1" opacity="0.7" />
          <path d={`M5 ${y + 1.3} Q16 ${y + 3.7} 27 ${y + 1.3}`} fill="none" style={{ stroke: 'var(--color-foreground)' }} strokeWidth="0.6" opacity="0.35" />
        </g>
      ))}
      <ellipse cx="16" cy="16" rx="11" ry="2.4" fill="url(#jack-cap)" />

      {/* Collar the cable goes into */}
      <rect x="10" y="4" width="12" height="12.5" fill="url(#jack-metal-dark)" />
      <ellipse cx="16" cy="16.3" rx="6" ry="1.3" style={{ fill: 'var(--color-metal-900)' }} opacity="0.6" />
      <ellipse cx="16" cy="4" rx="6" ry="1.6" fill="url(#jack-cap)" />
      {/* The hole, with the cable's light coming out of it */}
      <ellipse cx="16" cy="4" rx="3.2" ry="0.9" style={{ fill: 'var(--color-metal-950)' }} />
      <circle ref={glowRef} cx="16" cy="3" r="7" fill="url(#jack-glow)" />
      <circle ref={exitRef} cx="16" cy="4" r="0.5" fill="none" />
      </g>
    </svg>
  );
}
