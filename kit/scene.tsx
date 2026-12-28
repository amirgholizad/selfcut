import {createContext, useContext} from 'react';
import {spring as remotionSpring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Ease, EXPO, Key, keyed, ramp, Values} from './anim';
import {Mode, Palette, Theme, useTheme} from './theme';

export type SceneInfo = {id: string; dur: number; mode: Mode; slug: string};
export const SceneContext = createContext<SceneInfo | null>(null);

type SpringConfig = Partial<{damping: number; mass: number; stiffness: number}>;

export type Scene = {
  /** Seconds since this scene started. */
  t: number;
  /** Length of the scene in seconds. */
  dur: number;
  id: string;
  W: number;
  H: number;
  cx: number;
  cy: number;
  portrait: boolean;
  square: boolean;
  /** Choose by frame shape: landscape, portrait, square (square falls back to portrait). */
  pick: <T>(landscape: T, portrait: T, square?: T) => T;
  theme: Theme;
  mode: Mode;
  /** The palette for this scene's background. */
  colors: Palette;
  /** The accent for words on this background: the palette's accentText, or the accent. */
  accentText: string;
  /** 0 to 1, starting at `at` seconds. `dur` is the natural length; the design's pace stretches it. */
  ease: (at: number, dur?: number, curve?: Ease) => number;
  /** Physical movement with no overshoot by default. Settles at 1. */
  spring: (at: number, config?: SpringConfig) => number;
  /** A spring with a little bounce, for things that pop in. */
  pop: (at: number) => number;
  /** Values that move between keyframes. See keyed() in anim.ts. */
  keys: <T extends Values>(initial: T, keys: Key<T>[]) => T;
  /** URL of a file in this video's assets/ folder. */
  asset: (file: string) => string;
};

/** Everything a scene needs: time, frame size, the design, and animation helpers in seconds. */
export const useScene = (): Scene => {
  const info = useContext(SceneContext);
  if (!info) throw new Error('useScene() was called outside a scene.');
  const frame = useCurrentFrame();
  const {width: W, height: H, fps} = useVideoConfig();
  const theme = useTheme();
  const pace = theme.motion.pace;
  const t = frame / fps;
  const portrait = H > W;
  const square = H === W;

  const spring = (at: number, config: SpringConfig = {}) =>
    remotionSpring({frame: ((t - at) * fps) / pace, fps, config: {damping: 26, mass: 1, stiffness: 110, ...config}});

  return {
    t,
    dur: info.dur,
    id: info.id,
    W,
    H,
    cx: W / 2,
    cy: H / 2,
    portrait,
    square,
    pick: (l, p, s) => (square ? (s ?? p) : portrait ? p : l),
    theme,
    mode: info.mode,
    colors: theme[info.mode],
    accentText: theme[info.mode].accentText ?? theme.accent,
    ease: (at, dur = 0.6, curve = EXPO) => ramp(t, at, at + dur * pace, curve),
    spring,
    pop: (at) => spring(at, {damping: 14, mass: 0.6, stiffness: 170}),
    keys: (initial, keys) => keyed(t, initial, keys, pace),
    asset: (file) => staticFile(`videos/${info.slug}/${file}`),
  };
};
