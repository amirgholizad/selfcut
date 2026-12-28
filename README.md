[![Selfcut: motion graphics videos, made by Claude in your own design](docs/social-preview.png)](https://amirgholizad.github.io/selfcut/)

# Selfcut

Make motion graphics videos by describing them. Show Claude your brand once, tell it what the video is
about, and get back a finished MP4 in **your own design**.

Every frame is drawn in code and rendered on your own computer. There's no AI-generated footage, no
image or video models, and no editing timeline. It's built on [Remotion](https://www.remotion.dev/) and
runs through [Claude Code](https://claude.com/claude-code).

**[Watch the demo](https://amirgholizad.github.io/selfcut/)** · [Requirements](#requirements) · [How it works](#how-it-works) · [MIT licensed](LICENSE)

The demo is Selfcut's own promo, made with Selfcut. Its source is in [`videos/example/`](videos/example/).

## Features

- **One command.** Type `/make-video`. Claude asks what it's for, what it should say and where it will run,
  shows you a storyboard, builds it, checks its own work frame by frame, and renders it.
- **Set your design once.** The first time, Claude builds a design guide from your website, brand PDF, logo
  or a video you like: colours, type, logo, and how things move. Every later video reuses it.
- **Bring a reference.** Hand over a video you admire. Selfcut measures its pacing, colours and cuts, and
  Claude works out why it feels good, then uses those ideas in your brand. The style, not the content.
- **Real motion design.** Letter-by-letter headlines, whip pans, light sweeps, 3D cameras flying into
  product screens, cursors that click. No slideshow fades.
- **Every shape.** 16:9, 9:16, 1:1 and 4:5 from the same video, laid out again for each one, not cropped.
- **Change anything by asking.** "It's too fast at 0:12." "Swap the last line." It's all code, so an edit
  touches only what you meant.
- **Private.** Your brand, references and videos stay in git-ignored folders on your machine.

## Requirements

- **[Claude Code](https://claude.com/claude-code)**, which does the designing and building.
- **[Node.js](https://nodejs.org/) 22.18 or newer.**
- **[ffmpeg](https://ffmpeg.org/)**, to read reference videos and check renders.
- **About 1.2 GB of free disk** for the packages, and Chrome Headless Shell, which Remotion downloads once,
  on the first render. After that, rendering works offline.

```sh
# macOS
brew install node ffmpeg

# Windows
winget install OpenJS.NodeJS Gyan.FFmpeg

# Linux: install Node.js 22+ and ffmpeg with your package manager
```

| Platform | Status |
| --- | --- |
| macOS, Apple Silicon | **Tested.** |
| macOS, Intel | Should work, but is untested. |
| Linux (x64) | Should work. Developed on Linux, but not yet tested with a standard install. |
| Windows | Should work, but is untested. |

> **Remotion has its own licence.** It's free for individuals, non-profits and companies of up to 3 people,
> including commercial work. Larger companies need a [company licence](https://www.remotion.dev/license).
> Selfcut's own code is MIT.

## Quick start

1. Clone the repo (or fork it first if you want to make changes), then install:

   ```sh
   git clone https://github.com/amirgholizad/selfcut.git
   cd selfcut
   npm install
   ```

2. **Open the folder in Claude Code:**

   ```sh
   claude
   ```

3. **Make a video:**

   ```text
   /make-video a 20-second launch video for our new app
   ```

   The first time, Claude asks about your brand and builds your design guide. After that it goes straight
   to the video. Drop files into the chat, or give their paths: a logo, screenshots, a script, a video you like.

The finished MP4s land in `videos/<date>-<title>/out/`. They're silent, so add music or a voice-over in any
editor. (For a voice-over in your own voice, see [Selfcast](https://github.com/amirgholizad/selfcast).)

## What Claude asks

| | When | Examples |
| --- | --- | --- |
| **Your design** | Once | A website, brand guidelines, logo and colours, a video whose style you want |
| **Purpose** | Every video | Who it's for, where it will run, what they should do next |
| **Format and length** | Every video | 16:9 for YouTube, 9:16 for Reels, about 20 seconds |
| **Content** | Every video | A script, key points, product screenshots |
| **Prompt** | Every video | "Calm and confident, start with the problem" |
| **Reference** | Every video, optional | An MP4 of an ad you like |

Answer as much or as little as you want. "You decide" is a fine answer to any of them.

## Your design guide

A design is a folder in `designs/`. Claude writes it with **`/design-guide`**, and you can edit it by hand:

```
designs/acme/
├── theme.json          # Colours, fonts, corners, background, how things move
├── DESIGN.md           # How to use them: rules, voice, what to avoid
├── logo-on-dark.svg    # One logo per background
├── logo-on-light.svg
├── fonts/
├── preview-dark.png    # What it looks like, drawn by `selfcut design --check`
└── preview-light.png
```

Make as many as you like, for different brands or clients. New videos use the default one unless you ask
for another. A few settings shape the motion:

| Setting | Options |
| --- | --- |
| `motion.pace` | 1 is snappy, 1.3 is balanced, 1.6 is calm |
| `motion.reveal` | How headlines arrive: `letters`, `words`, `lines` or `type` |
| `motion.transition` | The usual cut between scenes: `blur`, `whip`, `push`, `sweep` or `cut` |
| `background.style` | `glow`, `mesh`, `grid` or `plain` |

The full list is in [`design-guide/SKILL.md`](.claude/skills/design-guide/SKILL.md).

## Changing a video

Just say what's wrong:

- *"The second scene goes by too fast."*
- *"Use the new screenshot, and make the button bigger."*
- *"Give me a square version for LinkedIn."*
- *"Never use whip pans."* Claude adds lasting preferences like this to your design guide.

To scrub through a video yourself, run `npx selfcut studio`. It opens Remotion Studio in your browser and
updates as the code changes.

## Command reference

Claude runs these for you, and you can run them yourself.

```sh
npx selfcut status
npx selfcut design    --new NAME [--title "Brand"] [--from DESIGN] [--force]
npx selfcut design    --check NAME [--no-preview]
npx selfcut design    --default NAME
npx selfcut reference --file VIDEO [--name NAME] [--from S --to S]
npx selfcut new       --title "..." [--formats 16:9,9:16] [--design NAME] [--fps 30]
npx selfcut stills    --video NAME [--at 1,2.5 | --count 12] [--formats 16:9]
npx selfcut render    --video NAME [--draft] [--formats 16:9] [--from S --to S]
npx selfcut studio    [--video NAME] [--port N]
```

| Option | Default | Notes |
| --- | --- | --- |
| `--video` | | The full name, or the part after the date |
| `--formats` | `16:9` for new videos, then whatever the video has | Any of `16:9`, `9:16`, `1:1`, `4:5` |
| `--draft` | off | Half size and quicker, for feedback |
| `--from`, `--to` | the whole video | Render a part, or look closely at part of a reference |
| `--at`, `--count` | 12 stills, evenly spread | Which moments to draw |
| `--design` | the video's own | Try a video in another design |
| `--concurrency` | chosen by Remotion | Fewer browser tabs use less memory |
| `--browser` | Remotion's own | Path to a Chrome you already have. Or set `SELFCUT_BROWSER`. |

Every command ends with a machine-readable `RESULT {...}` JSON line, which the Claude Code skills (or your
own scripts) can parse. `ok` says whether it worked. `stills` and `render` also list `warnings`, such as a line that leaves the screen
before it can be read or a word that's too wide for the frame.

## How it works

1. **Design.** The guide holds real values (`theme.json`) and the rules for using them (`DESIGN.md`).
   Selfcut checks it for missing files, broken colours and low contrast.
2. **Reference.** ffmpeg takes stills, and Selfcut groups the colours and finds the moments where the
   picture changes, including soft dissolves. Claude looks at the stills and writes down what makes it work.
3. **Storyboard.** Claude plans the scenes, timing and exact words in `BRIEF.md`, and checks with you.
4. **Build.** Each scene is a small React component made from the [kit](kit/): text reveals, windows, phones,
   cameras, cursors, transitions. Scenes overlap by their transition, so there's never an empty frame.
5. **Check.** Claude draws stills from across the video, looks at every one, and fixes what's off.
6. **Render.** Remotion draws each frame in a headless browser on your machine and encodes the MP4.

**Why the text doesn't shake.** When a browser slowly zooms normal text, it redraws the letters on every
frame and snaps them to whole pixels, so lines jitter. Selfcut paints headlines onto a canvas at twice the
size and zooms the picture instead. Tilted product screens get the same care: they're laid out at their closest zoom
and scaled down, so small print stays sharp when the camera flies in.

## Project structure

```
.
├── kit/                # What videos are built from: timeline, text, cameras, windows, transitions
├── cli/
│   ├── selfcut.mjs     # The commands
│   └── lib/            # Design checks, reference analysis, rendering
├── templates/          # Starting points for new videos and designs, and the design preview board
├── tests/              # Unit tests (npm test)
├── .claude/
│   ├── skills/         # /make-video and /design-guide for Claude Code
│   └── settings.json   # Tells Claude what's set up when a session starts
├── designs/            # Your design guides (git-ignored; `starter` is included)
├── videos/             # Your videos (git-ignored; `example` is included)
├── references/         # Videos you've analysed (git-ignored)
├── docs/               # Demo page (GitHub Pages)
├── .github/            # Issue and pull request templates
└── CONTRIBUTING.md     # How to contribute
```

**Keeping your work in git.** Your designs and videos are ignored so they don't end up in a public fork by
accident. If your copy is private, or you use Claude Code on the web, where ignored files don't survive the
session, remove the matching lines from `.gitignore` and commit them.

## Troubleshooting

- **`Couldn't download Chrome Headless Shell`:** the first render needs a connection. Or use a Chrome you
  already have: `npx selfcut render --video NAME --browser "/path/to/chrome"`.
- **`npx selfcut` can't be found:** run it from the project folder, or use `node cli/selfcut.mjs`.
- **A render runs out of memory, or slows your machine:** add `--concurrency 2`.
- **The wrong font shows up:** run `npx selfcut design --check NAME`. The font files must be in the design's
  folder and listed in `theme.json`.

## Responsible use

- **Take inspiration, don't copy.** Use a reference for its pacing and style. Its footage, artwork, logo,
  music and words belong to someone else.
- **Use only what you have the right to use:** logos, fonts, photos and screenshots. If you show another
  company's logo, check their brand guidelines first.
- **Say only what's true.** Claude won't invent testimonials or numbers for your video, and you shouldn't
  add them either.

## Contributing

Bug fixes, platform reports (especially Windows, Linux and Intel Macs), and small, focused improvements are welcome.
Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and open an issue first for
larger changes.

Made a video with Selfcut? Open an issue with a link. I'd love to see it.

## Credits

- [Remotion](https://www.remotion.dev/) renders the videos. It has its [own licence](https://www.remotion.dev/license).
- [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) and [ffmpeg](https://ffmpeg.org/).
- Icons from [Lucide](https://lucide.dev/) (ISC License).
- Typeface [Figtree](https://github.com/erikdkennedy/figtree) in the starter design (SIL Open Font License).

## License

[MIT](LICENSE). Remotion is licensed separately, and is free for individuals and small companies.
