import {Easing, interpolate, interpolateColors} from 'remotion';

/** Pure animation helpers. Everything is a function of time, so any frame can be drawn on its own. */

export type Ease = (t: number) => number;

export const EXPO: Ease = Easing.bezier(0.16, 1, 0.3, 1); // entrances: fast start, long soft landing
export const OUT: Ease = Easing.bezier(0.22, 1, 0.36, 1); // entrances, a little gentler
export const IN: Ease = Easing.bezier(0.55, 0, 0.9, 0.4); // exits: slow start, then gone
export const SMOOTH: Ease = Easing.bezier(0.45, 0, 0.2, 1); // camera moves: soft in, soft out
export const LINEAR: Ease = (t) => t;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 0 to 1 while `v` goes from a to b, eased and clamped. */
export const ramp = (v: number, a: number, b: number, ease: Ease = EXPO) =>
  b <= a
    ? v >= b
      ? 1
      : 0
    : interpolate(v, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/** Blend from a to b. */
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Blend two colours. */
export const mixColor = (a: string, b: string, p: number) => interpolateColors(clamp01(p), [0, 1], [a, b]);

/** '#rrggbb' (or '#rgb') to 'rgba(...)'. */
export const alpha = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const n = parseInt(full.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export type Values = Record<string, number>;
export type Key<T extends Values> = {at: number; dur: number; to: Partial<T>; ease?: Ease};

/**
 * Keyframes that hand over smoothly: each key eases from wherever the value
 * is when it starts to its own target, so moves can overlap.
 */
export const keyed = <T extends Values>(t: number, initial: T, keys: Key<T>[], pace = 1): T => {
  const out: Values = {...initial};
  for (const k of keys) {
    const p = ramp(t, k.at, k.at + k.dur * pace, k.ease ?? SMOOTH);
    if (p <= 0) continue;
    for (const [name, target] of Object.entries(k.to)) {
      out[name] = mix(out[name] ?? 0, target as number, p);
    }
  }
  return out as T;
};
