# What makes it look professional

Rules learned from building real promos. Break one on purpose, not by accident.

## Story

- **One idea per frame, about 8 words at most.** Split long sentences into lines that replace each other.
- A shape that works: a problem or a promise (2-4 s) → what it is (2-4 s) → proof, shown not told
  (half the video) → one line on why it matters → logo and call to action (3-5 s).
- Show the product doing the thing. A cursor clicking a real button beats an adjective.
- The first 2 seconds must work muted, in a feed, before anyone has decided to watch.
- Hold the ending at least 2.5 s after the last thing has landed.

## Timing

- Beats of 1.5-3 s for text, 3-6 s for a product moment. Vary them: three equal beats in a row feel flat.
- Text stays up at least 0.5 s plus 0.27 s per word. The commands warn when it doesn't.
- Give each scene a pause after everything has landed. "Too fast" is the most common complaint, and the
  fix is nearly always longer holds and longer transitions, not slower text.
- Stagger things that arrive together by 0.08-0.15 s. Up to about 0.6 s when each one should be read.

## Motion

- **Nothing sits completely still.** Text drifts, the camera eases, the light breathes. Keep it under 8%.
- Arrive fast and land softly (`EXPO`, `OUT`). Leave slowly, then quickly (`IN`). Move the camera with
  `SMOOTH`. Never move anything at a constant speed, except a progress bar.
- One hero movement at a time. If the camera is diving, the text holds.
- Use one main transition, and one or two special ones where the story turns. Six kinds in 20 seconds
  looks like a template.
- Change between dark and light at most twice, and hide it in a `sweep` or an `Expand`.
- Between two busy product screens, avoid `push` and `blur`: they look like a double exposure. Fly the
  camera into something they share, then cut.
- Carry something across a cut: a shape, a colour, a direction.

## Composition

- Headlines are 88-150 px at 1080p, supporting text 36-48 px, and nothing under 24 px that anyone needs
  to read. In 9:16, headlines are about the same size but wrap onto 2-3 lines.
- Keep text inside 86% of the width. In 9:16, keep important things between 15% and 78% of the height,
  because apps cover the rest with their own buttons.
- Product screens can be bigger than the frame and cropped by it. Fitting everything in looks timid.
- With a headline over a device, the headline takes the top quarter and the device moves down (`dy`).
- One accent word per line at most.
- 9:16 is a different layout, not a crop. Stack what was side by side.

## Gotchas

- **Text that zooms must be `RevealText` or `Label`.** They paint to a canvas. Plain HTML text shakes
  during a slow zoom, because the browser snaps letters to whole pixels on every frame. Plain HTML is
  fine for small print inside a `Window` that mostly pans.
- **Everything must depend only on time.** No `Math.random()`, `Date.now()`, CSS transitions, CSS
  animations, `setTimeout` or `useState` counters: frames are drawn out of order, in parallel. Use
  Remotion's `random('seed')` for randomness.
- Scenes draw no background. The timeline owns it, so it carries on through transitions.
- `at` and `out` are seconds from the start of the scene, including its transition in. Start the first
  text at 0.2-0.5 so it doesn't arrive during the blur.
- For two headlines in the same place, take the first `out` about 0.3 s before the second comes in.
- Load images with `asset()` and Remotion's `Img`, never a plain `<img>`: `Img` waits until it has loaded.
