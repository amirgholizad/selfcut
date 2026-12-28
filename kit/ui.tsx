import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {alpha, clamp01, IN, Key, mix, OUT, ramp, SMOOTH} from './anim';
import {IconCheck, IconLock} from './icons';
import {useScene} from './scene';
import {DensityContext, Label} from './text';
import {MONO, stackOf, useDesignFile} from './theme';

/** Fills the frame and centres its children in a column. `y` nudges the group in px. */
export const Center: React.FC<{gap?: number; y?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  gap = 40,
  y = 0,
  style,
  children,
}) => (
  <AbsoluteFill
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap,
      transform: y ? `translateY(${y}px)` : undefined,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Fades, rises and sharpens its children in at `at` seconds, and away at `out`. */
export const Appear: React.FC<{
  at?: number;
  out?: number;
  /** px travelled on the way in. */
  rise?: number;
  bounce?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at = 0, out, rise = 30, bounce = false, style, children}) => {
  const s = useScene();
  const p = bounce ? s.pop(at) : s.spring(at);
  const o = out === undefined ? 0 : s.ease(out, 0.3, IN);
  const seen = clamp01(p * 1.5) * (1 - o);
  const blur = clamp01(1 - p) * 10 + o * 14;
  return (
    <div
      style={{
        opacity: seen,
        transform: `translateY(${(1 - p) * rise}px) scale(${mix(bounce ? 0.7 : 0.94, 1, p) * mix(1, 0.92, o)})`,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * The design's logo for this scene's background. When the file is only a mark
 * (logo.hasName is false) the name is written beside it, unless `mark` is set.
 */
export const Logo: React.FC<{height: number; at?: number; mark?: boolean}> = ({height, at = 0, mark = false}) => {
  const s = useScene();
  const file = useDesignFile();
  const {logo, name} = s.theme;
  const src = s.mode === 'dark' ? logo.onDark : logo.onLight;
  const piece = (from: number): React.CSSProperties => {
    const p = s.spring(from, {damping: 18, stiffness: 120});
    return {
      opacity: clamp01(p * 1.5),
      transform: `scale(${mix(0.8, 1, p)})`,
      filter: p < 0.99 ? `blur(${clamp01(1 - p) * 10}px)` : undefined,
    };
  };
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: height * 0.16}}>
      {src ? (
        <div style={piece(at)}>
          <Img src={file(src)} style={{height, width: 'auto', display: 'block'}} />
        </div>
      ) : null}
      {!src || (logo.hasName === false && !mark) ? (
        <div style={piece(src ? at + 0.2 : at)}>
          <Label text={name} size={height * (src ? 0.76 : 0.8)} font="heading" />
        </div>
      ) : null}
    </div>
  );
};

/** A thin accent line that draws itself from the left. */
export const Rule: React.FC<{width: number; at?: number; thickness?: number; color?: string}> = ({width, at = 0, thickness = 3, color}) => {
  const s = useScene();
  const c = color ?? s.theme.accent;
  return (
    <div
      style={{
        width,
        height: thickness,
        background: c,
        transform: `scaleX(${s.ease(at, 0.9, OUT)})`,
        transformOrigin: 'left center',
        boxShadow: `0 0 ${thickness * 6}px ${alpha(c, 0.5)}`,
      }}
    />
  );
};

/** A panel in the design's surface colour. `hot` (0 to 1) lights it with the accent. */
export const Card: React.FC<{width?: number; height?: number; pad?: number; hot?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  width,
  height,
  pad = 32,
  hot = 0,
  style,
  children,
}) => {
  const s = useScene();
  const {accent, radius} = s.theme;
  return (
    <div
      style={{
        position: 'relative',
        boxSizing: 'border-box',
        width,
        height,
        padding: pad,
        borderRadius: radius.brand,
        background: s.colors.surface,
        border: `2px solid ${hot > 0 ? alpha(accent, 0.25 + 0.75 * hot) : s.colors.border}`,
        boxShadow: `0 ${pad * 0.75}px ${pad * 1.9}px rgba(0,0,0,${s.mode === 'dark' ? 0.4 : 0.1})${hot > 0 ? `, 0 0 ${pad * 1.7 * hot}px ${alpha(accent, 0.32 * hot)}` : ''}`,
        color: s.colors.text,
        fontFamily: stackOf(s.theme.fonts.body),
        fontWeight: s.theme.fonts.body.weight,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A call to action. `press` (0 to 1) dips it when a cursor clicks. */
export const Button: React.FC<{text: string; size?: number; press?: number; primary?: boolean; icon?: React.ReactNode}> = ({
  text,
  size = 40,
  press = 0,
  primary = true,
  icon,
}) => {
  const s = useScene();
  const {accent, onAccent, radius} = s.theme;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.45,
        padding: `${size * 0.66}px ${size}px`,
        borderRadius: radius.brand,
        background: primary ? accent : 'transparent',
        border: `2px solid ${primary ? accent : s.colors.border}`,
        transform: `scale(${1 - press * 0.05})`,
        boxShadow: primary ? `0 ${size * 0.5}px ${size * 1.5}px ${alpha(accent, 0.32)}` : undefined,
      }}
    >
      <Label text={text} size={size} font="heading" color={primary ? onAccent : s.colors.text} />
      {icon}
    </div>
  );
};

/** A circle that fills with the accent and a tick as `p` goes from 0 to 1. */
export const Tick: React.FC<{p: number; size: number}> = ({p, size}) => {
  const s = useScene();
  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        boxSizing: 'border-box',
        borderRadius: size,
        border: p > 0 ? 'none' : `2px solid ${s.colors.border}`,
        background: p > 0 ? s.theme.accent : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${1 + Math.sin(clamp01(p) * Math.PI) * 0.25})`,
      }}
    >
      {p > 0 ? <IconCheck size={size * 0.6} color={s.theme.onAccent} stroke={3.4} style={{opacity: clamp01(p), transform: `scale(${mix(0.3, 1, p)})`}} /> : null}
    </div>
  );
};

export type View = {
  /** Point of the content to look at, in the content's own px. */
  x: number;
  y: number;
  /** Width of content that fills the frame. Smaller is closer. */
  w: number;
  /** Tilt in degrees. */
  rx: number;
  ry: number;
  rz: number;
  /** Shift on screen in px, e.g. to make room for a headline above or beside it. */
  dx: number;
  dy: number;
};

/**
 * A 3D camera over flat content, such as a Window. Give it a starting view and
 * keys; each key eases to its own view and moves may overlap.
 *
 * Zooms are even: `w` changes by ratio, and the camera travels in step with it,
 * so a dive doesn't rush at the end. Content is laid out at the closest zoom
 * and scaled down, because browsers draw tilted content at its layout size and
 * then stretch it, which looks soft.
 */
export const Camera: React.FC<{from: Partial<View> & {x: number; y: number; w: number}; keys?: Key<View>[]; children: React.ReactNode}> = ({
  from,
  keys = [],
  children,
}) => {
  const s = useScene();
  const start: View = {rx: 0, ry: 0, rz: 0, dx: 0, dy: 0, ...from};
  const v = {...start};
  for (const k of keys) {
    const p = ramp(s.t, k.at, k.at + k.dur * s.theme.motion.pace, k.ease ?? SMOOTH);
    if (p <= 0) continue;
    const w0 = v.w;
    const w1 = k.to.w ?? w0;
    v.w = w0 * (w1 / w0) ** p;
    // how far the zoom has come, so the target stays on a straight path across the frame
    const pan = Math.abs(w1 / w0 - 1) > 0.02 ? (v.w - w0) / (w1 - w0) : p;
    for (const name of Object.keys(k.to) as (keyof View)[]) {
      if (name !== 'w') v[name] = mix(v[name], k.to[name] as number, name === 'x' || name === 'y' ? pan : p);
    }
  }
  const closest = s.W / Math.min(start.w, ...keys.map((k) => k.to.w ?? Infinity));
  const density = Math.min(4, Math.max(1, Math.ceil(closest)));
  return (
    <AbsoluteFill style={{perspective: 2400, perspectiveOrigin: `${s.cx + v.dx}px ${s.cy}px`}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transformOrigin: '0 0',
          transform: [
            `translate(${s.cx + v.dx}px, ${s.cy + v.dy}px)`,
            `rotateX(${v.rx}deg) rotateY(${v.ry}deg) rotateZ(${v.rz}deg)`,
            `scale(${s.W / v.w})`,
            `translate(${-v.x}px, ${-v.y}px)`,
            `scale(${1 / density})`,
          ].join(' '),
        }}
      >
        <DensityContext.Provider value={density * 2}>
          <div style={{zoom: density}}>{children}</div>
        </DensityContext.Provider>
      </div>
    </AbsoluteFill>
  );
};

export const TITLEBAR = 46;

/** A browser or terminal window. Children are laid out at width x height, below the title bar. */
export const Window: React.FC<{
  width: number;
  height: number;
  /** Address for a browser, title for a terminal. */
  title?: string;
  kind?: 'browser' | 'terminal';
  /** Title bar shade for a browser. Default: matches the scene's background. */
  bar?: 'dark' | 'light';
  /** Accent light along the top and left edges, 0 to 1. */
  rim?: number;
  children?: React.ReactNode;
}> = ({width, height, title = '', kind = 'browser', bar, rim = 0.8, children}) => {
  const s = useScene();
  const {accent, radius} = s.theme;
  const term = kind === 'terminal';
  const pale = !term && (bar ?? s.mode) === 'light';
  const r = radius.ui;
  return (
    <div style={{position: 'relative', width, height: height + TITLEBAR}}>
      {rim > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: -8,
            top: -8,
            width: width * 0.8,
            height: height * 0.7,
            borderRadius: r + 6,
            background: `radial-gradient(ellipse 100% 100% at 0% 0%, ${alpha(accent, 0.85 * rim)}, transparent 72%)`,
            filter: 'blur(28px)',
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          overflow: 'hidden',
          background: term ? '#101012' : '#ffffff',
          boxShadow: `0 50px 130px rgba(0,0,0,${s.mode === 'dark' ? 0.6 : 0.22}), 0 0 0 1px ${term ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
        }}
      >
        <div style={{position: 'relative', height: TITLEBAR, background: term ? '#1b1b1e' : pale ? '#f3f3f4' : '#161618', borderBottom: pale ? '1px solid rgba(0,0,0,0.08)' : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9}}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
          ))}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              height: 28,
              minWidth: term ? undefined : width * 0.28,
              padding: '0 14px',
              borderRadius: 8,
              background: term ? 'transparent' : pale ? '#ffffff' : '#262629',
              color: pale ? '#5f5f66' : '#b5b5b8',
              fontFamily: stackOf(s.theme.fonts.body),
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              whiteSpace: 'nowrap',
            }}
          >
            {term ? null : <IconLock size={12} color="#8e8e93" />}
            {title}
          </div>
        </div>
        <div style={{position: 'relative', width, height, fontFamily: term ? MONO : stackOf(s.theme.fonts.body), color: term ? '#e8e8ea' : '#111'}}>
          {children}
        </div>
      </div>
    </div>
  );
};

export const PHONE = {width: 417, height: 876, screenW: 393, screenH: 852};

/** A generic smartphone. Children are laid out on a 393 x 852 screen; scale it from outside. */
export const Phone: React.FC<{screen?: string; rim?: number; children?: React.ReactNode}> = ({screen = '#000', rim = 0.8, children}) => {
  const {theme, mode} = useScene();
  const button = (side: 'left' | 'right', top: number, h: number) => (
    <div style={{position: 'absolute', [side]: -3, top, width: 4, height: h, borderRadius: 2, background: '#3a3a3a'}} />
  );
  return (
    <div style={{position: 'relative', width: PHONE.width, height: PHONE.height}}>
      {rim > 0 ? (
        <div style={{position: 'absolute', inset: -2, borderRadius: 68, boxShadow: `0 0 ${64 * rim}px ${10 * rim}px ${alpha(theme.accent, 0.35 * rim)}`}} />
      ) : null}
      {button('left', 170, 34)}
      {button('left', 228, 62)}
      {button('left', 302, 62)}
      {button('right', 250, 96)}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 66,
          background: 'linear-gradient(145deg, #5a5a5a 0%, #2a2a2a 22%, #1a1a1a 60%, #4a4a4a 100%)',
          boxShadow: `0 40px 90px rgba(0,0,0,${mode === 'dark' ? 0.5 : 0.2}), inset 0 0 0 1px rgba(255,255,255,0.08)`,
        }}
      />
      <div style={{position: 'absolute', inset: 3, borderRadius: 63, background: '#050505'}} />
      <div style={{position: 'absolute', left: 12, top: 12, width: PHONE.screenW, height: PHONE.screenH, borderRadius: 55, overflow: 'hidden', background: screen}}>
        {children}
        <div style={{position: 'absolute', left: (PHONE.screenW - 122) / 2, top: 11, width: 122, height: 35, borderRadius: 20, background: '#000'}} />
      </div>
    </div>
  );
};

/** Time, signal, Wi-Fi and battery for the top of a Phone screen. */
export const StatusBar: React.FC<{color?: string; time?: string}> = ({color = '#111', time = '9:41'}) => {
  const {theme} = useScene();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 54, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 32px 0 44px', color, fontFamily: stackOf(theme.fonts.body), fontWeight: 600, fontSize: 17}}>
      <span>{time}</span>
      <svg width="68" height="13" viewBox="0 0 68 13" fill={color}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 4.6} y={9 - i * 3} width="3.2" height={3 + i * 3} rx="1" />
        ))}
        <path d="M30.5 12 28.2 9.6a3.3 3.3 0 0 1 4.6 0ZM25.9 7.3a6.5 6.5 0 0 1 9.2 0l-1.3 1.3a4.7 4.7 0 0 0-6.6 0ZM23.5 4.9a9.9 9.9 0 0 1 14 0l-1.3 1.3a8.1 8.1 0 0 0-11.4 0Z" />
        <rect x="42.5" y="0.5" width="21" height="11.5" rx="3.4" fill="none" stroke={color} strokeOpacity="0.4" />
        <rect x="44" y="2" width="16" height="8.5" rx="2" />
        <path d="M65 4.2v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fillOpacity="0.4" />
      </svg>
    </div>
  );
};

/** A fingertip for phone screens. (x, y) is where it touches, at `at` seconds. */
export const Tap: React.FC<{x: number; y: number; at: number; size?: number; color?: string}> = ({x, y, at, size = 56, color}) => {
  const s = useScene();
  const c = color ?? s.colors.text;
  const near = s.ease(at - 0.45, 0.35, OUT);
  const press = pressAt(s, at);
  const ripple = s.ease(at, 0.5, OUT);
  const gone = s.ease(at + 0.25, 0.3, IN);
  if (near <= 0 || (gone >= 1 && ripple >= 1)) return null;
  const ring = (d: number, style: React.CSSProperties): React.CSSProperties => ({position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', ...style});
  return (
    <>
      {ripple > 0 && ripple < 1 ? <div style={ring(size * mix(0.8, 2.2, ripple), {border: `2px solid ${s.theme.accent}`, opacity: 1 - ripple})} /> : null}
      <div style={ring(size, {background: alpha(c, 0.28), border: `2px solid ${alpha(c, 0.4)}`, opacity: near * (1 - gone), transform: `scale(${mix(1.5, 1, near) * mix(1, 0.8, press)})`})} />
    </>
  );
};

/** A pointing-hand cursor. (x, y) is the fingertip. Clicks at `clickAt` seconds. */
export const Cursor: React.FC<{x: number; y: number; size?: number; clickAt?: number; opacity?: number}> = ({x, y, size = 64, clickAt, opacity = 1}) => {
  const s = useScene();
  if (opacity <= 0) return null;
  const press = clickAt === undefined ? 0 : pressAt(s, clickAt);
  const ripple = clickAt === undefined ? 0 : s.ease(clickAt, 0.45, OUT);
  const k = size / 32;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity}}>
      {ripple > 0 && ripple < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: -size * 0.8,
            top: -size * 0.8,
            width: size * 1.6,
            height: size * 1.6,
            boxSizing: 'border-box',
            borderRadius: '50%',
            border: `${Math.max(2, size * 0.05)}px solid ${s.theme.accent}`,
            transform: `scale(${mix(0.2, 1.25, ripple)})`,
            opacity: 1 - ripple,
          }}
        />
      ) : null}
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        style={{
          position: 'absolute',
          left: -12 * k,
          top: -1.4 * k,
          transform: `scale(${mix(1, 0.86, press)})`,
          transformOrigin: `${12 * k}px ${1.4 * k}px`,
          filter: `drop-shadow(0 ${size * 0.06}px ${size * 0.08}px rgba(0,0,0,0.35))`,
          overflow: 'visible',
        }}
      >
        <path
          d="M10.3 3.2C10.3 2.1 11.1 1.4 12 1.4s1.7.7 1.7 1.8v9c0-.9.7-1.5 1.65-1.5S17 11.3 17 12.2v1c0-.9.7-1.4 1.65-1.4s1.65.6 1.65 1.5v1.1c0-.8.7-1.3 1.55-1.3s1.55.6 1.55 1.5V21c0 4-2.4 7-6.2 7h-1.6c-2.4 0-3.8-.9-5.1-2.6l-4.3-5.8c-.6-.8-.45-1.9.3-2.5.8-.6 1.9-.45 2.55.3l1.25 1.4V3.2Z"
          fill="#fff"
          stroke="#000"
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/** 0 to 1 and back around a click, for the button being pressed. */
export const pressAt = (s: {ease: (at: number, dur?: number, curve?: (t: number) => number) => number}, clickAt: number) =>
  s.ease(clickAt - 0.1, 0.1, OUT) * (1 - s.ease(clickAt + 0.06, 0.2, OUT));

/**
 * Match cut: a box grows from `from` until it fills the frame. End the scene
 * when it lands, and start the next one with enter: {type: 'cut'} on the same colour.
 */
export const Expand: React.FC<{p: number; from: {x: number; y: number; w: number; h: number}; color: string; radius?: number}> = ({p, from, color, radius = 0}) => {
  const {W, H} = useScene();
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: mix(from.x, 0, p),
        top: mix(from.y, 0, p),
        width: mix(from.w, W, p),
        height: mix(from.h, H, p),
        borderRadius: mix(radius, 0, p),
        background: color,
      }}
    />
  );
};

/** An image or screenshot that slowly pushes in. `src` comes from asset('file.png'). */
export const Photo: React.FC<{src: string; width: number; height: number; zoom?: number; radius?: number; style?: React.CSSProperties}> = ({
  src,
  width,
  height,
  zoom = 0.06,
  radius,
  style,
}) => {
  const s = useScene();
  return (
    <div style={{position: 'relative', width, height, overflow: 'hidden', borderRadius: radius ?? s.theme.radius.ui, ...style}}>
      <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + zoom * clamp01(s.t / s.dur)})`}} />
    </div>
  );
};
