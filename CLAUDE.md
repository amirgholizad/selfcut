# Selfcut

Motion graphics videos, made as code by Claude in the user's own design and rendered locally with
[Remotion](https://www.remotion.dev/) (React + TypeScript). No audio.

- Skills: `/make-video` (every video) and `/design-guide` (once per brand; `/make-video` starts it when
  there's no design yet). When someone here asks for a video in any words, use `make-video`.
- CLI: `npx selfcut {status,design,reference,new,stills,render,studio}`, or `node cli/selfcut.mjs`. Every
  command ends with a `RESULT {json}` line, which the skills parse, so keep it backwards compatible.
- Code: `kit/` (what videos are built from: `schedule.ts` timing maths, `timeline.tsx` scenes and
  transitions, `scene.tsx` the `useScene` hook, `text.tsx`, `ui.tsx`, `background.tsx`, `theme.tsx`),
  `cli/lib/` (`design.mjs` validation, `reference.mjs` and `analysis.mjs`, `render.mjs`, `videos.mjs`),
  `templates/` (new videos, the design guide, the preview board). Tests: `npm test`, `npm run typecheck`.

## Constraints

- **Motion graphics only, made here.** No AI-generated images, video or audio, and no calls to other models
  or cloud services. Videos are drawn in code from the kit plus files the user supplies.
- **Text that zooms is painted to a canvas** (`RevealText`, `Label`). Live DOM text shakes during a slow
  zoom, because it's re-rasterised and snapped to whole pixels on every frame. `will-change` and tiny
  rotations made it worse. Don't go back.
- **Every frame depends only on time.** Frames render out of order in parallel tabs, so no `Math.random()`,
  clocks, CSS animations or accumulated state.
- Scenes overlap by their `enter` transition (`schedule.ts`), which makes gaps impossible. Scenes draw no
  background: the timeline does.
- Remotion packages are pinned to one exact version. Upgrade them all together.
- `designs/`, `videos/` and `references/` hold people's brands and unreleased work. They're git-ignored
  (except `starter`, `example` and the READMEs): never commit, upload or share them.
