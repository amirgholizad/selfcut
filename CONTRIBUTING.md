# Contributing

Thanks for helping improve Selfcut. Bug fixes, platform reports, documentation and small, well-scoped
features are all welcome.

## Ground rules

- **Motion graphics only.** Everything on screen is drawn in code or supplied by the user. Please don't add
  image or video generators, calls to other AI models, cloud services, accounts or telemetry.
- **No audio.** Selfcut makes silent videos on purpose.
- **Every frame depends only on time.** Frames render out of order, in parallel. No `Math.random()`, clocks,
  CSS animations or state that builds up.
- **The design decides.** Kit components take their colours, fonts, corners and pace from the theme. No
  hard-coded brand values.
- **Never commit someone's work.** No designs, videos or references of your own, and no other company's
  logos, footage or fonts. `designs/`, `videos/` and `references/` are git-ignored; keep it that way.
- **Go easy on dependencies.** Remotion, React and ffmpeg cover nearly everything. Keep all Remotion
  packages on one exact version.
- **One change per pull request.** Small, focused PRs are much easier to review and merge.
- **Match the existing style.** TypeScript in `kit/`, plain JavaScript modules in `cli/`, 2-space
  indentation (see `.editorconfig`), and small functions. Logic that can be tested without a browser goes
  in its own file, like `kit/schedule.ts` and `cli/lib/analysis.mjs`.

## Before you open a pull request

```sh
npm install
npm test
npm run typecheck
npx selfcut design --check starter
npx selfcut stills --video example --count 24
npx selfcut render --video example
```

Then check:

- [ ] The example renders in 16:9 and 9:16 with no warnings, and you watched both to the end
- [ ] Text holds steady during slow zooms
- [ ] No empty or flashing frames between scenes
- [ ] Your change also looks right on a light background, and with another design
- [ ] No errors or new warnings in the output

If you changed the reference analysis, try a video with hard cuts and one with soft dissolves, and compare
`beats` in `analysis.json` with what you see. Add a test in `tests/` for new rules.

## Changing commands, the kit or the design format

If you add a CLI option, document it in the README **and** in `.claude/skills/make-video/SKILL.md` (or
`design-guide/SKILL.md`). New kit components go in `.claude/skills/make-video/kit.md`, and new `theme.json`
keys in `design-guide/SKILL.md`, so Claude knows about them. Keep the `RESULT {...}` JSON line backwards
compatible, because the skills parse it, and give new `theme.json` keys a default, so existing designs
keep working.

## Reporting bugs and ideas

Use the [issue templates](https://github.com/amirgholizad/selfcut/issues/new/choose). For bugs, include your
OS, Node version, the command you ran and its output. Please **don't** attach unreleased videos or private
brand files. A still from the example video usually shows the problem just as well.

## License

By contributing, you agree that your contributions are licensed under the project's [MIT License](LICENSE).
