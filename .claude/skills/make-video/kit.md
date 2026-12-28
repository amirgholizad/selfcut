# The kit

Scenes import from `'../../../kit'`, `video.tsx` from `'../../kit'`. All sizes are px at 1080p.

**Two kinds of time, both in seconds.** Moments (`at`, `out`, `clickAt`, a scene's `dur`, `enter.dur`) are real
seconds. Lengths of movement (`dur` in `ease`, `Camera` keys and `Counter`) are natural lengths that the
design's `motion.pace` stretches: at pace 1.6, `dur: 1` takes 1.6 s. To make a move end exactly with the
scene, use `dur: (s.dur - at) / s.theme.motion.pace`.

## The timeline (`video.tsx`)

```tsx
export default defineVideo({
  scenes: [
    {id: 'hook', component: Hook, dur: 3.4},
    {id: 'demo', component: Demo, dur: 6, enter: {type: 'sweep'}, mode: 'light'},
    {id: 'close', component: Close, dur: 4.6, enter: {type: 'blur', dur: 0.8}, glow: 1.2},
  ],
});
```

- `dur` includes the transitions. Scenes overlap by the next one's `enter`, so gaps can't happen.
- `enter.type`: `blur` (dissolve), `whip` (fast sideways pan), `push` (dive in), `sweep` (light flash),
  `cut`. Default: the design's.
- Without `enter.dur`, a transition takes these seconds times the design's pace: blur 0.5, whip 0.45,
  push 0.5, sweep 0.8. The video's length is the sum of the scenes minus the transitions.
- `mode`: `'dark'` or `'light'` background. `glow`: its brightness, 0 to 1.5.

## In a scene: `const s = useScene()`

| | |
| --- | --- |
| `s.t`, `s.dur` | Seconds into the scene, and its length |
| `s.W`, `s.H`, `s.cx`, `s.cy` | Frame size and centre |
| `s.pick(landscape, portrait, square?)` | A value per frame shape. Square uses portrait's if left out. |
| `s.theme`, `s.colors`, `s.mode` | The design, and the palette for this background |
| `s.accentText` | The accent for words. Use it instead of `s.theme.accent` for text. |
| `s.ease(at, dur = 0.6, curve = EXPO)` | 0 → 1 |
| `s.spring(at, {damping, stiffness, mass}?)` | 0 → 1, physical, no overshoot by default |
| `s.pop(at)` | 0 → 1 with a small bounce |
| `s.keys(initial, [{at, dur, to, ease?}])` | Several values through keyframes |
| `s.asset('shot.png')` | URL of a file in the video's `assets/` |

Helpers: `mix(a, b, p)`, `mixColor(a, b, p)`, `alpha(hex, a)`, `clamp01(v)`, `ramp(v, a, b, curve)`.
Curves: `EXPO`, `OUT` (arrive), `IN` (leave), `SMOOTH` (camera), `LINEAR`, or any of Remotion's, such as
`Easing.bezier(0.3, 0, 0.1, 1)`.

## Text

```tsx
<RevealText text={copy.hook.headline} at={0.3} out={2.6} size={s.pick(130, 128)} accent={['today.']} />
<Label text="example.com" size={40} color={s.colors.muted} />
<Counter to={1200} at={0.5} size={160} format={(n) => `${Math.round(n)}+`} />
```

- `RevealText`: `reveal` = `letters`, `words`, `lines` or `type`. Also `align`, `maxWidth`, `lineHeight`,
  `tracking`, `weight`, `font` (`heading`/`body`), `color`, `tint`, `speed`, `drift`, `shadow`.
  Wraps evenly by itself; use `\n` to force a break. Right-to-left and joined scripts reveal by word.
- `Label`: one steady line with no reveal, for logos, buttons and captions. `Counter` counts up.

## Layout and UI

| Component | What it does |
| --- | --- |
| `<Center gap y>` | Centred column filling the frame |
| `<Appear at out rise bounce>` | Fades, rises and sharpens anything in, and out again |
| `<Logo height at mark>` | The design's logo for this background. Writes the name beside it when the file is only a mark. `mark` hides the name. |
| `<Rule width at thickness>` | An accent line that draws itself |
| `<Card width height pad hot>` | A panel in the surface colour. `hot` 0-1 lights it up. |
| `<Button text size press primary icon>` | A call to action. Drive `press` with `pressAt(s, clickAt)`. |
| `<Tick p size>` | A circle that fills with a check mark |
| `<Window width height title kind bar rim>` | A `browser` or `terminal`. Children sit below its 46 px title bar. `bar` is `dark` or `light`. |
| `<Phone screen rim>` | A phone with a 393 x 852 screen (`PHONE`). Scale it from outside. |
| `<StatusBar color time>` | Time, signal and battery for the top of a phone screen. Start content below 60 px. |
| `<Cursor x y size clickAt>` | A hand with a click ripple, for desktop screens. (x, y) is the fingertip. |
| `<Tap x y at size color>` | A fingertip that lands, presses and lifts, for phone screens |
| `<Photo src width height zoom>` | A picture with a slow push-in |
| `<Expand p from color>` | A box that grows to fill the frame, for a match cut. Follow it with `enter: {type: 'cut'}` and `glow: 0`, so the next background is the same flat colour. |
| `<Streak amount>` | Sideways motion blur |

Icons: `IconCheck`, `IconArrowRight`, `IconLock`, `IconPlus`, `Sparkle`. Draw others as inline SVG.

## Camera

```tsx
<Camera
  from={{x: 620, y: 350, w: 2200, rx: 14, ry: -20, rz: -2, dy: 110}}
  keys={[
    {at: 0, dur: 1, to: {w: 1700, ry: -10}},
    {at: 2.4, dur: 0.8, to: {x: 980, y: 560, w: 700, rx: 0, ry: 0}},
  ]}
>
  <Window width={1240} height={700} title="app.example.com">...</Window>
</Camera>
```

`x`, `y` is the point of the content to look at, in the content's own px. `w` is how much of its width fills
the frame, so smaller is closer. `rx`, `ry`, `rz` tilt in degrees. `dx`, `dy` shift the picture on screen: to
put a phone on the right with text on the left, keep `x` on the phone and set `dx: 420`.
Put cursors and taps inside the `Window` or `Phone`, so they move with it. Everything inside a `Camera` stays
sharp up to about 4x, and zooms are even from start to finish.

## Two headlines in one place

```tsx
const swap = 2.4;
<RevealText text={first} at={0.3} out={swap - 0.3} size={96} />
<RevealText text={second} at={swap} size={96} />
```

Position each in its own absolutely placed wrapper with the same `top`, as in `videos/example/scenes/Design.tsx`.
