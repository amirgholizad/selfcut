import React, {createContext, useContext, useLayoutEffect, useRef} from 'react';
import {IN, mix, mixColor, OUT, ramp, SMOOTH} from './anim';
import {useScene} from './scene';
import {readingSeconds} from './schedule';
import {FontSpec, RevealMode, stackOf} from './theme';
import {warn} from './warn';

/**
 * Text is painted into a canvas at twice the frame's resolution, and slow zooms
 * scale that bitmap. Live DOM text is re-rasterised on every frame and snaps to
 * whole pixels, which makes letters shake during a slow zoom.
 */
const BASE_DPR = 2;
/** Canvas pixels per px. A Camera raises it, so text stays sharp when it flies in close. */
export const DensityContext = createContext(1);
const useDpr = () => Math.max(BASE_DPR, useContext(DensityContext));
const GAP = 0.26; // settled word gap, em
const GAP_WIDE = 0.55; // word gap while a word lands, em

// Scripts whose letters join or combine: these are drawn a whole word at a time.
const JOINED = /[\u0590-\u08FF\u0900-\u0DFF\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;

let measureCtx: CanvasRenderingContext2D | null = null;
const measurer = (font: string) => {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  const ctx = measureCtx as CanvasRenderingContext2D;
  ctx.font = font;
  return ctx;
};

const segmenter = new Intl.Segmenter(undefined, {granularity: 'grapheme'});
const graphemes = (s: string) => (JOINED.test(s) ? [s] : [...segmenter.segment(s)].map((g) => g.segment));

type Word = {text: string; parts: string[]; adv: number[]; width: number; first: number};
type Line = Word[];

const layout = (text: string, font: string, size: number, spacing: number, maxWidth: number) => {
  const ctx = measurer(font);
  let index = 0;
  let widest = 0;
  const lines: Line[] = [];
  for (const raw of text.split('\n')) {
    let line: Line = [];
    let w = 0;
    for (const token of raw.split(/[ \t]+/).filter(Boolean)) {
      const parts = graphemes(token);
      const adv: number[] = [];
      let prefix = '';
      parts.forEach((p, k) => {
        adv.push(ctx.measureText(prefix).width + k * spacing);
        prefix += p;
      });
      const width = ctx.measureText(token).width + Math.max(0, parts.length - 1) * spacing;
      widest = Math.max(widest, width);
      const word: Word = {text: token, parts, adv, width, first: index};
      index += parts.length;
      const add = (line.length ? GAP * size : 0) + width;
      if (line.length && w + add > maxWidth) {
        lines.push(line);
        line = [word];
        w = width;
      } else {
        line.push(word);
        w += add;
      }
    }
    lines.push(line);
  }
  return {lines, count: index, widest};
};

/**
 * Wraps text into as few lines as fit, then evens the lines out, so a headline
 * never leaves one lonely word at the end.
 */
const balanced = (text: string, font: string, size: number, spacing: number, maxWidth: number) => {
  const first = layout(text, font, size, spacing, maxWidth);
  if (first.lines.length === text.split('\n').length) return first;
  const lines: Line[] = [];
  let at = 0;
  for (const paragraph of text.split('\n')) {
    // the greedy lines that belong to this paragraph
    const words = layout(paragraph, font, size, spacing, Infinity).lines[0].length;
    const own: Line[] = [];
    let n = 0;
    while (n < words || (words === 0 && own.length === 0)) {
      own.push(first.lines[at]);
      n += first.lines[at].length;
      at += 1;
    }
    lines.push(...even(own.flat(), own.length, size, maxWidth));
  }
  return {...first, lines};
};

/** Splits words into exactly `count` lines with the least difference in length. */
const even = (words: Word[], count: number, size: number, maxWidth: number): Line[] => {
  if (count <= 1) return [words];
  const width = (a: number, b: number) => words.slice(a, b).reduce((w, x) => w + x.width, 0) + (b - a - 1) * GAP * size;
  const goal = width(0, words.length) / count;
  const memo = new Map<string, {cost: number; cut: number}>();
  const best = (from: number, left: number): {cost: number; cut: number} => {
    if (left === 1) {
      const w = width(from, words.length);
      return {cost: from >= words.length || w > maxWidth ? Infinity : (w - goal) ** 2, cut: words.length};
    }
    const key = `${from},${left}`;
    const known = memo.get(key);
    if (known) return known;
    let out = {cost: Infinity, cut: from + 1};
    for (let cut = from + 1; cut <= words.length - left + 1; cut++) {
      const w = width(from, cut);
      if (w > maxWidth && cut > from + 1) break;
      const cost = (w - goal) ** 2 + best(cut, left - 1).cost;
      if (cost < out.cost) out = {cost, cut};
    }
    memo.set(key, out);
    return out;
  };
  const lines: Line[] = [];
  let from = 0;
  for (let left = count; left > 0; left--) {
    const {cut} = best(from, left);
    lines.push(words.slice(from, cut));
    from = cut;
  }
  return lines;
};

const lineWidth = (line: Line, gap: (i: number) => number) =>
  line.reduce((a, w, i) => a + w.width + (i < line.length - 1 ? gap(i) : 0), 0);

export type TextProps = {
  text: string;
  /** When it starts appearing, in seconds from the start of the scene. */
  at?: number;
  /** When it starts leaving. Leave it out to let the scene's transition carry it away. */
  out?: number;
  /** Font size in px at 1080p. Shrinks if a single word is wider than maxWidth. */
  size: number;
  /** 'letters' | 'words' | 'lines' | 'type' (typewriter with a caret). Default: the design's. */
  reveal?: RevealMode;
  /** Words that keep the accent colour, e.g. ['today.'] */
  accent?: string[];
  color?: string;
  /** Colour letters start in before they settle. Default: the accent. */
  tint?: string;
  font?: 'heading' | 'body';
  weight?: number;
  /** Letter spacing in em. */
  tracking?: number;
  align?: 'left' | 'center' | 'right';
  maxWidth?: number;
  lineHeight?: number;
  /** Above 1 reveals faster. */
  speed?: number;
  /** Slow zoom while holding. Default: the design's. */
  drift?: number;
  shadow?: boolean;
  style?: React.CSSProperties;
};

/**
 * A headline that reveals itself, holds with a slow drift, and leaves.
 * Its box is reserved from the first frame, so nothing around it jumps.
 */
export const RevealText: React.FC<TextProps> = ({
  text,
  at = 0,
  out,
  size: wantedSize,
  reveal,
  accent = [],
  color,
  tint,
  font = 'heading',
  weight,
  tracking,
  align = 'center',
  maxWidth,
  lineHeight = 1.1,
  speed = 1,
  drift,
  shadow = false,
  style,
}) => {
  const s = useScene();
  const ref = useRef<HTMLCanvasElement>(null);
  const DPR = useDpr();
  const spec: FontSpec = s.theme.fonts[font];
  const mode = reveal ?? s.theme.motion.reveal;
  const pace = s.theme.motion.pace;
  const wide = maxWidth ?? s.W * 0.86;
  const target = color ?? s.colors.text;
  const from = tint ?? s.accentText;
  const track = tracking ?? spec.tracking;
  const fontOf = (px: number) => `${weight ?? spec.weight} ${px}px ${stackOf(spec)}`;

  // shrink to fit when one word alone is wider than the space
  let size = wantedSize;
  let laid = balanced(text, fontOf(size), size, track * size, wide);
  if (laid.widest > wide) {
    size = Math.floor((size * wide) / laid.widest);
    laid = balanced(text, fontOf(size), size, track * size, wide);
    warn(`Scene "${s.id}": "${short(text)}" has a word too wide for the frame at ${wantedSize}px, so it was drawn at ${size}px.`);
  }
  const {lines, count} = laid;
  const rtl = RTL.test(text);
  const fontCss = fontOf(size);
  const lineH = size * lineHeight;
  const spread = mode === 'letters' || mode === 'words';
  const boxW = Math.ceil(Math.max(1, ...lines.map((l) => lineWidth(l, () => GAP * size))));
  const boxH = Math.ceil(lines.length * lineH);
  const extra = spread ? Math.max(0, ...lines.map((l) => (l.length - 1) * (GAP_WIDE - GAP) * size)) : 0;
  const pad = Math.ceil(size * 0.6 + extra / 2);

  // base-pace frames since the start, at a nominal 30 per second
  const f = ((s.t - at) * 30) / pace;
  const perLetter = (mode === 'type' ? 1.5 : 0.85) / speed;
  const letterDur = 11;
  const gone = out === undefined ? 0 : ramp(s.t, out, out + 0.3 * pace, IN);
  const visible = f >= 0 && gone < 1;

  const until = out ?? s.dur;
  const need = readingSeconds(text);
  if (until - at < need) {
    warn(`Scene "${s.id}": "${short(text)}" is on screen for ${(until - at).toFixed(1)}s, but takes about ${need.toFixed(1)}s to read.`);
  }
  if (boxH > s.H * 0.96) warn(`Scene "${s.id}": "${short(text)}" is taller than the frame.`);

  const clean = (w: string) => w.replace(/[.,!?:;"'’”]+$/u, '').toLowerCase();
  const accents = accent.map(clean);

  useLayoutEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!visible) return;
    ctx.setTransform(DPR, 0, 0, DPR, pad * DPR, pad * DPR);
    ctx.font = fontCss;
    ctx.textBaseline = 'alphabetic';
    ctx.direction = rtl ? 'rtl' : 'ltr';
    ctx.textAlign = 'left';
    const m = ctx.measureText('Hg');
    const base = (lineH - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;

    let wordNo = 0;
    let caret: {x: number; line: number} | null = null;
    lines.forEach((line, li) => {
      const wordStart = (w: Word, no: number) => (mode === 'words' ? (no * 4.2) / speed : w.first * perLetter);
      const firstNo = wordNo;
      const gaps = line.map((w, i) => {
        if (i === line.length - 1) return 0;
        if (!spread) return GAP * size;
        const lastPart = mode === 'words' ? wordStart(w, firstNo + i) : (w.first + w.parts.length - 1) * perLetter;
        return mix(GAP_WIDE, GAP, ramp(f - lastPart, 0, 22, OUT)) * size;
      });
      const lw = lineWidth(line, (i) => gaps[i]);
      const left = align === 'center' ? (boxW - lw) / 2 : align === 'right' ? boxW - lw : 0;
      let x = rtl ? left + lw : left;
      const y = li * lineH + base;

      ctx.save();
      let rise = 0;
      if (mode === 'lines') {
        const p = ramp(f - (li * 5) / speed, 0, 24, OUT);
        rise = (1 - p) * lineH * 1.05;
        ctx.beginPath();
        ctx.rect(-pad, li * lineH - size * 0.06, boxW + pad * 2, lineH + size * 0.12);
        ctx.clip();
      }

      line.forEach((w, i) => {
        if (rtl) x -= w.width;
        const settle = accents.includes(clean(w.text)) ? s.accentText : target;
        const start = wordStart(w, wordNo);
        // draw the whole word when it can't be split, or when it moves as one piece
        const whole = mode === 'words' || mode === 'lines';
        const parts = whole ? [w.text] : w.parts;
        parts.forEach((part, k) => {
          const born = whole ? start : (w.first + k) * perLetter;
          const lt = f - born;
          let p = 1;
          let fill = settle;
          let dx = 0;
          let dy = 0;
          let blur = 0;
          if (mode === 'letters' || mode === 'words') {
            p = ramp(lt, 0, letterDur, OUT);
            fill = mixColor(from, settle, ramp(lt, letterDur * 0.35, letterDur * 2.4, SMOOTH));
            blur = (1 - p) * size * 0.11;
            dx = mode === 'letters' ? (1 - p) * size * 0.16 * (rtl ? -1 : 1) : 0;
            dy = mode === 'words' ? (1 - p) * size * 0.28 : 0;
          } else if (mode === 'type') {
            p = lt >= 0 ? 1 : 0;
            if (p) caret = {x: rtl ? x : x + (k + 1 < parts.length ? w.adv[k + 1] : w.width), line: li};
          }
          if (p <= 0) return;
          ctx.save();
          ctx.globalAlpha = p;
          ctx.fillStyle = fill;
          if (blur > 0.05) ctx.filter = `blur(${blur * DPR}px)`;
          if (shadow) {
            ctx.shadowColor = 'rgba(0,0,0,0.55)';
            ctx.shadowBlur = size * 0.4 * DPR;
            ctx.shadowOffsetY = size * 0.04 * DPR;
          }
          const px = x + (whole ? 0 : w.adv[k]) + dx;
          const py = y + dy + rise;
          if (whole && track && !JOINED.test(part)) {
            // letter spacing for words drawn in one go
            w.parts.forEach((g, n) => ctx.fillText(g, x + w.adv[n] + dx, py));
          } else {
            // with rtl direction, 'left' alignment still means the left edge
            ctx.fillText(part, px, py);
          }
          ctx.restore();
        });
        x += rtl ? -gaps[i] : w.width + gaps[i];
        wordNo += 1;
      });
      ctx.restore();
    });

    if (mode === 'type' && gone === 0) {
      const done = f > count * perLetter + 4;
      const c = caret as {x: number; line: number} | null;
      if (!done || Math.floor(f / 14) % 2 === 0) {
        const cx = (c?.x ?? (align === 'center' ? boxW / 2 : 0)) + size * 0.06;
        ctx.fillStyle = target;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(cx, (c?.line ?? 0) * lineH + lineH * 0.12, Math.max(2, size * 0.04), lineH * 0.76);
      }
    }
  });

  const amount = drift ?? s.theme.motion.drift;
  const span = Math.max(1.5, Math.min(until - at, 5));
  const zoom = mix(1 + amount * 0.6, 1 - amount * 0.4, ramp(s.t, at, at + span, SMOOTH));

  return (
    <div
      style={{
        position: 'relative',
        flexShrink: 0,
        width: boxW,
        height: boxH,
        opacity: 1 - gone,
        transform: `scale(${zoom * mix(1, 0.88, gone)})`,
        transformOrigin: align === 'left' ? 'left center' : align === 'right' ? 'right center' : 'center',
        filter: gone > 0 ? `blur(${gone * 24}px)` : undefined,
        ...style,
      }}
    >
      <canvas
        ref={ref}
        width={(boxW + pad * 2) * DPR}
        height={(boxH + pad * 2) * DPR}
        style={{position: 'absolute', left: -pad, top: -pad, width: boxW + pad * 2, height: boxH + pad * 2}}
      />
    </div>
  );
};

/** One steady line of text for logos, buttons and labels inside a group that zooms. No reveal. */
export const Label: React.FC<{
  text: string;
  size: number;
  color?: string;
  font?: 'heading' | 'body';
  weight?: number;
  tracking?: number;
  style?: React.CSSProperties;
}> = ({text, size, color, font = 'body', weight, tracking, style}) => {
  const s = useScene();
  const ref = useRef<HTMLCanvasElement>(null);
  const DPR = useDpr();
  const spec = s.theme.fonts[font];
  const css = `${weight ?? spec.weight} ${size}px ${stackOf(spec)}`;
  const spacing = (tracking ?? spec.tracking) * size;
  const ctx = measurer(css);
  const parts = graphemes(text);
  let prefix = '';
  const adv = parts.map((p, k) => {
    const x = ctx.measureText(prefix).width + k * spacing;
    prefix += p;
    return x;
  });
  const width = Math.ceil(ctx.measureText(text).width + Math.max(0, parts.length - 1) * spacing);
  const height = Math.ceil(size * 1.25);
  const pad = Math.ceil(size * 0.4);
  const fill = color ?? s.colors.text;

  useLayoutEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c || !ref.current) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, ref.current.width, ref.current.height);
    c.setTransform(DPR, 0, 0, DPR, pad * DPR, pad * DPR);
    c.font = css;
    c.fillStyle = fill;
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    const m = c.measureText('Hg');
    const y = (height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    if (spacing === 0) c.fillText(text, 0, y);
    else parts.forEach((p, k) => c.fillText(p, adv[k], y));
  });

  return (
    <div style={{position: 'relative', width, height, flexShrink: 0, ...style}}>
      <canvas
        ref={ref}
        width={(width + pad * 2) * DPR}
        height={(height + pad * 2) * DPR}
        style={{position: 'absolute', left: -pad, top: -pad, width: width + pad * 2, height: height + pad * 2}}
      />
    </div>
  );
};

/** A number that counts up, with fixed-width digits so it doesn't wobble. */
export const Counter: React.FC<{
  to: number;
  from?: number;
  at?: number;
  /** Natural length in seconds. */
  dur?: number;
  format?: (n: number) => string;
  size: number;
  color?: string;
  weight?: number;
}> = ({to, from = 0, at = 0, dur = 1.2, format = (n) => Math.round(n).toLocaleString('en-US'), size, color, weight}) => {
  const s = useScene();
  const spec = s.theme.fonts.heading;
  return (
    <div
      style={{
        fontFamily: stackOf(spec),
        fontWeight: weight ?? spec.weight,
        fontSize: size,
        letterSpacing: `${spec.tracking}em`,
        lineHeight: 1,
        color: color ?? s.colors.text,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
        opacity: s.ease(at, 0.3),
      }}
    >
      {format(mix(from, to, s.ease(at, dur, OUT)))}
    </div>
  );
};

const short = (s: string) => {
  const one = s.replace(/\s+/g, ' ').trim();
  return one.length > 48 ? `${one.slice(0, 45)}...` : one;
};
