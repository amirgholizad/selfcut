---
name: make-video
description: Makes a motion graphics video in the user's own design, as code, rendered on this computer. Use when the user wants a video, promo, ad, launch clip, explainer, animated logo or social clip, hands over a reference video or a prompt for one, asks to change a video made here, or types /make-video. Sets up the design guide first if there isn't one.
argument-hint: "[what the video is about] [path to a reference video]"
---

# Make a video

Run every command from the project root (the folder containing `package.json`). Each ends with a
`RESULT {...}` line: read that, not the log. `ok: false` comes with an `error` to fix. If `npx selfcut` isn't
found, use `node cli/selfcut.mjs`.

**Motion graphics only.** Everything on screen is drawn in code from the kit, plus files the user
supplies (logo, screenshots, photos). Never use, suggest or call an image or video generator or
another AI model. The videos are silent: don't add music, sound or narration.

## 1. Check the setup

`npx selfcut status`

- `packages: false` → run `npm install`.
- `ffmpeg: false` → ask the user to install it (the message says how).
- `designs: []` → there's no design guide. Do step 2's questions, then build the guide, then the video.

## 2. Ask

The design is asked **once, ever**. The brief is asked **every time**, even when it's the user's tenth video.
Skip anything they already told you, and accept "you decide" for any of it.

**Only when there's no design guide**, ask first where their look lives: a website, a brand PDF or
style guide, a logo and colours, screenshots, or nothing yet. This comes before the brief.

**Every time**, use AskUserQuestion for the choices, then one plain message for the open ones:

1. **Purpose.** What it's for, who will see it and where it runs, and what they should do next.
2. **Format and length.** 16:9 (YouTube, websites), 9:16 (Reels, TikTok, Shorts), 1:1 or 4:5 (feeds).
   Suggest 15-30 seconds unless they say otherwise.
3. **Content.** A script or key points, facts, product screenshots, logos of others.
4. **Prompt.** Any idea, mood or story they have in mind.
5. **Reference.** A video they'd like it to feel like, as a file. Optional. If they send a link, ask for
   the file: don't download videos from the web.

With several designs and no default, also ask which one. With one, use it and just say so.

## 3. Build the design guide, if there isn't one

Follow the `design-guide` skill from its step 2, using the answers and the reference you already have.
Show the preview board and get a yes before you storyboard. Every later video reuses it.

## 4. Study the reference, if there is one

Follow [reference.md](reference.md). It ends with a short written breakdown: what to borrow (pacing,
transitions, how text arrives) and what to leave (their brand, layouts, footage, copy).

## 5. Storyboard

```bash
npx selfcut new --title "Short title" --formats 16:9,9:16
```

Copy anything the user supplied into the video's `assets/`. Fill in `BRIEF.md`: the brief, the reference
notes, and the storyboard table. Read [craft.md](craft.md) before you write the storyboard.

Show the user the storyboard as a short table (seconds, what's on screen, the exact words) and ask
if it's right. This is the cheapest moment to change direction. Skip the question only if they said
to go ahead without checking in. Use only facts the user gave you: never make up numbers, customers,
quotes or features. If a scene needs one, ask. The one exception is filler inside a product mockup (class
names, dates, rows in a table): keep it neutral and believable, and tell the user it's placeholder.

## 6. Build

Read [kit.md](kit.md) for the components, and `videos/example/` for finished scenes. Then:

1. Put every word in `copy.ts`.
2. Write one component per scene in `scenes/`, and list them in `video.tsx`.
3. Delete the template scenes you don't use.

Product screens look best rebuilt in code inside `Window` or `Phone`, because then the camera can fly
into them and buttons can be pressed. Use a screenshot when accuracy matters more.

## 7. Look at it

```bash
npx selfcut stills --video <name> --count 24
```

Open the contact sheet for **every** format with Read. Each still has its time on it. Then look closely:
`--at 3.2,3.4,3.6` steps through a moment at full size, in its own folder. Fix, and look again until it's right. Check each scene for:

- text cut off, overlapping, too small, or gone before it can be read (`warnings` lists some of these)
- a lopsided or empty composition, or anything outside the safe area
- a scene where nothing moves, or where everything moves at once
- the wrong colour, font, logo or corner radius for the design
- the brand's name: it must be readable somewhere, not only its symbol

Don't show the user a video whose stills you haven't looked at.

## 8. Render and report

```bash
npx selfcut render --video <name> --draft     # half size, quick, for feedback
npx selfcut render --video <name>             # finished, every format
```

Run renders over about 15 seconds of video in the background, one at a time. Send a draft first when the
video is longer than 30 seconds or the user wants to be involved; otherwise render the finished version.

Report the file paths, length and size from `RESULT`, any warnings that are left, and one line on anything
you assumed. Mention that the video is silent, so they can add sound in any editor.
Offer to open it (`open`, `start` or `xdg-open`).

## Changing a video

- **"It's too fast at 0:12"**: work out which scene that is from `video.tsx` (each scene starts at the
  previous one's end minus its transition). Lengthen `dur`, move the beats, or slow just that move.
  For the whole video, raise `motion.pace` in the design, or better, the scene lengths.
- **Wording**: edit `copy.ts`, then check the text still fits in every format.
- **"Use blue instead"**: ask whether it's for this video or the brand. The brand means the design guide.
- **A preference that isn't about one video** ("never use whip pans"): add it to the design's `DESIGN.md`
  under Rules, so the next video knows.
- Write what changed and why under "Decisions and changes" in `BRIEF.md`.
- Check only what changed (`stills --at`, or `render --from 10 --to 14 --draft`), then render the whole
  thing once at the end.

## Options

| Command | Options |
| --- | --- |
| `new` | `--title` · `--formats 16:9,9:16,1:1,4:5` · `--design NAME` · `--fps 24/25/30/50/60` |
| `stills` | `--video` · `--at 1,2.5` or `--count 12` · `--formats` · `--design` |
| `render` | `--video` · `--draft` · `--formats` · `--design` · `--from S --to S` · `--concurrency N` |
| all of them | `--video` takes the full name, or the part after the date |
| `studio` | `--video` · `--port`. Opens a live preview in the browser. Offer it to users who want to scrub. |

## Keep it honest

- A reference is for style. Don't copy its footage, artwork, logo, characters, music or wording, and never
  carry over an agency's watermark.
- Use other companies' logos only when the user has a real reason to, such as a genuine integration, and
  remind them to check that company's brand guidelines.
- No invented testimonials, results or press quotes, and nothing made to pass as another organisation.
- `designs/`, `videos/` and `references/` are private and git-ignored. Never commit, upload or share them
  unless the user asks.
