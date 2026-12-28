import React, {createContext, useContext, useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import type {TransitionType} from './schedule';

/** The shape of designs/<name>/theme.json. `selfcut design --check` validates it. */
export type Palette = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  /** The accent for words, when the real accent is too faint to read on this background. */
  accentText?: string;
};
export type FontFile = {file: string; weight?: string; style?: string; unicodeRange?: string};
export type FontSpec = {
  family: string;
  /** Font files inside the design folder. Leave empty for a system font. */
  files: FontFile[];
  /** Weight used for this role. */
  weight: number;
  /** Letter spacing in em. */
  tracking: number;
  fallback?: string;
};
export type RevealMode = 'letters' | 'words' | 'lines' | 'type';
export type Mode = 'dark' | 'light';

export type Theme = {
  name: string;
  /** Which palette scenes use unless they say otherwise. */
  mode: Mode;
  accent: string;
  /** Text on top of the accent colour. */
  onAccent: string;
  dark: Palette;
  light: Palette;
  fonts: {heading: FontSpec; body: FontSpec; mono?: FontSpec};
  /** Corner radii in px at 1080p: brand graphics, and product UI mockups. */
  radius: {brand: number; ui: number};
  /** Logo files inside the design folder, one per background. */
  logo: {
    onDark: string | null;
    onLight: string | null;
    /** False when the files are only a mark, so the name is written beside it. Default true. */
    hasName?: boolean;
  };
  background: {style: 'glow' | 'plain' | 'mesh' | 'grid'; strength: number};
  motion: {
    /** How slowly motion plays. 1 is snappy, 1.5 is calm. */
    pace: number;
    reveal: RevealMode;
    transition: TransitionType;
    /** Slow zoom on text while it holds, e.g. 0.05 = 5%. 0 turns it off. */
    drift: number;
  };
};

type Ctx = {theme: Theme; design: string};
const ThemeContext = createContext<Ctx | null>(null);

export const useTheme = (): Theme => {
  const c = useContext(ThemeContext);
  if (!c) throw new Error('useTheme() was called outside a Selfcut video.');
  return c.theme;
};

/** URL of a file in the current design folder, e.g. designFile('logo.svg'). */
export const useDesignFile = () => {
  const c = useContext(ThemeContext);
  if (!c) throw new Error('useDesignFile() was called outside a Selfcut video.');
  return (file: string) => staticFile(`designs/${c.design}/${file}`);
};

export const stackOf = (f: FontSpec) => `"${f.family}", ${f.fallback ?? 'system-ui, -apple-system, "Segoe UI", Arial, sans-serif'}`;

export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

const loads = new Map<string, Promise<void>>();

const loadFonts = (theme: Theme, design: string) => {
  const cached = loads.get(design);
  if (cached) return cached;
  const specs = [theme.fonts.heading, theme.fonts.body, theme.fonts.mono].filter(Boolean) as FontSpec[];
  const seen = new Set<string>();
  const jobs = specs.flatMap((s) =>
    s.files
      .filter((f) => {
        const key = `${s.family}|${f.file}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map(async (f) => {
        const url = staticFile(`designs/${design}/${f.file}`);
        const face = new FontFace(s.family, `url("${url}")`, {
          weight: f.weight ?? 'normal',
          style: f.style ?? 'normal',
          ...(f.unicodeRange ? {unicodeRange: f.unicodeRange} : {}),
        });
        try {
          document.fonts.add(await face.load());
        } catch (err) {
          console.warn(`[selfcut] Font file "${f.file}" didn't load (${String(err)}). Using a fallback font.`);
        }
      }),
  );
  const p = Promise.all(jobs).then(() => undefined);
  loads.set(design, p);
  return p;
};

/** Provides the design to a video, and holds every frame until its fonts are ready. */
export const ThemeProvider: React.FC<{theme: Theme; design: string; children: React.ReactNode}> = ({theme, design, children}) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender(`Loading fonts for the "${design}" design`));
  useEffect(() => {
    let live = true;
    loadFonts(theme, design).then(() => {
      if (live) setReady(true);
    });
    return () => {
      live = false;
    };
  }, [theme, design]);
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return null;
  return <ThemeContext.Provider value={{theme, design}}>{children}</ThemeContext.Provider>;
};
