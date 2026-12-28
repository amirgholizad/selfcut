# Studying a reference video

The goal is to learn *why it feels good*, then make something original with those rules.

## Measure

```bash
npx selfcut reference --file "/path/to/video.mp4"
```

This writes `references/<name>/`:

- `sheet_1.jpg`, `sheet_2.jpg`...: stills in order, left to right, top to bottom, with the time on each.
- `analysis.json`: size, length, frame rate, main and accent colours, and `beats` with their length and
  whether they sit on a dark or a light background. Beats are approximate. A text swap on the same
  background can be missed, so trust your eyes over the numbers.

Look at every sheet with Read. Then study the moments that make it work, such as a transition or a text
reveal, with a close-up of up to 24 frames:

```bash
npx selfcut reference --file "/path/to/video.mp4" --from 4.2 --to 5.4
```

Two or three close-ups are usually enough. Pick different kinds of moments.

## Write it down

Always in `references/<name>/REFERENCE.md`, about one page, so it can be reused:

1. **Structure.** Each beat: time, what's on screen, dark or light, how it leaves.
2. **Pacing.** Typical beat length, where it speeds up, how long text holds.
3. **Transitions.** Which kinds, how often, how long.
4. **Text.** How it arrives and leaves, words per line, size relative to the frame, weight, case.
5. **Camera and depth.** Push-ins, tilts, blur, parallax. What moves while text holds.
6. **Background and light.** Colours, glows, when it switches between dark and light, and how it hides that.
7. **Ending.** How the logo and call to action build, and how long they hold.

Then map it: for each thing worth borrowing, the kit part that does it, and what stays out.

| In the reference | In Selfcut |
| --- | --- |
| Letters fade in with a tint | `RevealText` with `reveal="letters"` |
| Lines slide up from a mask | `reveal="lines"` |
| Typing with a caret | `reveal="type"` |
| Fast sideways smear between shots | `enter: {type: 'whip'}` |
| Shot blurs away as the next sharpens | `enter: {type: 'blur'}` |
| Dive into a detail | `enter: {type: 'push'}`, or a `Camera` key with a small `w` |
| Flash of light, dark to light | `enter: {type: 'sweep'}` and `mode: 'light'` |
| A shape grows to fill the frame | `Expand`, then `enter: {type: 'cut'}` with `glow: 0` |
| Tilted product screen | `Camera` with `rx`, `ry` around a `Window` or `Phone` |

If the reference does something the kit can't, write it in the video's own `scenes/` folder.

## Where it belongs

- Asked for as **the brand's style** (or it arrives while the design guide is being made): put the lasting
  rules in the design's `DESIGN.md` and `motion` settings.
- Asked for as inspiration for **this video only**: leave the design guide alone. Once the video's folder
  exists (the next step), sum up in its `BRIEF.md` what you're borrowing and what you're leaving. The user's own colours, type and logo always win over the reference.
