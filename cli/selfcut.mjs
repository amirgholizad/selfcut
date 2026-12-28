#!/usr/bin/env node
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {numbers, parseArgs} from './lib/args.mjs';
import {checkDesign, defaultDesign, designDir, listDesigns, readDesign, requireDesign, setDefault} from './lib/design.mjs';
import {run} from './lib/ffmpeg.mjs';
import {assertName, REFERENCES, ROOT, show, slugify, STARTER, TEMPLATES, UserError} from './lib/paths.mjs';
import {analyseReference, zoomReference} from './lib/reference.mjs';
import {gatherPublic, renderStills, renderVideo, resolveVideo, typecheck, writeEntry} from './lib/render.mjs';
import {createVideo, listVideos, parseFormats, readVideo} from './lib/videos.mjs';

const HELP = `Selfcut: motion graphics videos made by Claude, in your own design.

  selfcut status                       What's set up: packages, ffmpeg, designs, videos
  selfcut design --new NAME            Start a design guide (--title "Brand name", --from DESIGN)
  selfcut design --check NAME          Check a design and draw its preview board
  selfcut design --default NAME        Use this design for new videos
  selfcut reference --file VIDEO       Stills, colours and pacing of a video that inspires you
                                       (--from S --to S for a close look at one moment)
  selfcut new --title "..."            Start a video (--formats 16:9,9:16  --design NAME  --fps 30)
  selfcut stills --video NAME          Stills and a contact sheet (--at 1,2.5  or  --count 12)
  selfcut render --video NAME          Finished MP4s (--draft  --formats 16:9  --from S --to S)
  selfcut studio                       Preview and scrub in the browser

Run it as "npx selfcut ..." or "node cli/selfcut.mjs ..." from the project folder.`;

const log = (msg) => console.log(msg);
/** The last line of every command, for the Claude Code skills and scripts to read. */
const result = (data) => console.log(`RESULT ${JSON.stringify({ok: true, ...data})}`);
const fail = (message) => {
  console.error(`Error: ${message}`);
  console.log(`RESULT ${JSON.stringify({ok: false, error: message})}`);
  process.exitCode = 1;
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const has = async (bin) => {
  try {
    await run(bin, ['-version']);
    return true;
  } catch {
    return false;
  }
};

const BROWSER = {browser: 'string'};

const commands = {
  async status(argv) {
    const args = parseArgs(argv, {hook: 'boolean'});
    const packages = fs.existsSync(path.join(ROOT, 'node_modules', '@remotion', 'renderer'));
    const ffmpegOk = (await has('ffmpeg')) && (await has('ffprobe'));
    const own = listDesigns().filter((d) => d !== STARTER);
    const current = defaultDesign();
    const videos = listVideos().filter((v) => v !== 'example');
    if (args.hook) {
      // short context for a new Claude Code session
      log(
        [
          'Selfcut status:',
          packages ? null : '- Packages are not installed yet: run "npm install" before anything else.',
          ffmpegOk ? null : '- ffmpeg is not installed. It is needed for references and for checking renders.',
          own.length
            ? `- Design guide: ${current ? `"${current}" is used for new videos` : `several (${own.join(', ')}) and no default, so ask which one to use`}. Don't ask for brand details again.`
            : '- No design guide yet. The first video starts with a one-time setup.',
          videos.length ? `- Videos: ${videos.slice(-5).join(', ')}` : null,
          '- When the user wants a video, use the make-video skill. If they just say hello, offer to start one.',
        ]
          .filter(Boolean)
          .join('\n'),
      );
      return;
    }
    log(`Packages   ${packages ? 'installed' : 'missing (run "npm install")'}`);
    log(`ffmpeg     ${ffmpegOk ? 'installed' : 'missing'}`);
    log(`Designs    ${own.length ? own.map((d) => (d === current ? `${d} (default)` : d)).join(', ') : 'none yet (run /design-guide in Claude Code)'}`);
    log(`Videos     ${videos.length ? videos.join(', ') : 'none yet (run /make-video in Claude Code)'}`);
    result({packages, ffmpeg: ffmpegOk, node: process.versions.node, designs: own, default_design: current, videos});
  },

  async design(argv) {
    const args = parseArgs(argv, {new: 'string', title: 'string', from: 'string', check: 'string', default: 'string', force: 'boolean', 'no-preview': 'boolean', ...BROWSER});
    if (args.new) {
      const name = assertName(args.new, 'design');
      if (name === STARTER) throw new UserError(`"${STARTER}" is the design that ships with Selfcut. Pick another name.`);
      const dir = designDir(name);
      if (fs.existsSync(dir)) {
        if (!args.force) throw new UserError(`${show(dir)} already exists. Edit it, or add --force to start over (this deletes it).`);
        fs.rmSync(dir, {recursive: true, force: true});
      }
      const base = args.from ?? STARTER;
      readDesign(base);
      fs.cpSync(designDir(base), dir, {recursive: true, filter: (s) => !/preview.*\.png$/.test(s)});
      const title = args.title ?? name;
      const theme = readDesign(name);
      // someone else's logo must never end up in a new brand's videos
      theme.name = title;
      theme.logo = {onDark: null, onLight: null, hasName: true};
      for (const f of fs.readdirSync(dir)) if (/^logo/i.test(f)) fs.rmSync(path.join(dir, f));
      fs.writeFileSync(path.join(dir, 'theme.json'), `${JSON.stringify(theme, null, 2)}\n`);
      fs.writeFileSync(path.join(dir, 'DESIGN.md'), fs.readFileSync(path.join(TEMPLATES, 'design', 'DESIGN.md'), 'utf8').replaceAll('{{title}}', () => title));
      const first = !defaultDesign() || listDesigns().filter((d) => d !== STARTER).length === 1;
      if (first) setDefault(name);
      log(`Created ${show(dir)}/. Fill in theme.json and DESIGN.md, then run: selfcut design --check ${name}`);
      return result({design: name, dir: show(dir), default: first});
    }
    if (args.default) {
      setDefault(args.default);
      log(`New videos use "${args.default}".`);
      return result({default_design: args.default});
    }
    if (args.check) {
      const name = args.check;
      const {errors, warnings} = checkDesign(name);
      errors.forEach((e) => log(`Error: ${e}`));
      warnings.forEach((w) => log(`Warning: ${w}`));
      if (errors.length) {
        result({ok: false, design: name, errors, warnings});
        process.exitCode = 1;
        return;
      }
      let preview = null;
      if (!args['no-preview']) {
        // the board is an ordinary video with one still per background
        const board = {slug: 'design-board', dir: path.join(TEMPLATES, 'board'), title: 'Design board', design: name, fps: 30, formats: ['16:9']};
        const tmp = path.join(ROOT, '.cache', 'board');
        const r = await renderStills(board, {at: [2.9, 6.9], browser: args.browser, outDir: tmp, log});
        preview = r.files.map((f, i) => {
          const to = path.join(designDir(name), i ? 'preview-light.png' : 'preview-dark.png');
          fs.copyFileSync(path.join(ROOT, f.file), to);
          return show(to);
        });
        warnings.push(...r.warnings);
      }
      log(`"${name}" is ready to use.`);
      return result({design: name, errors, warnings, preview});
    }
    const all = listDesigns();
    const current = defaultDesign();
    all.forEach((d) => log(`${d === current ? '*' : ' '} ${d}${d === STARTER ? ' (ships with Selfcut)' : ''}`));
    result({designs: all, default_design: current});
  },

  async reference(argv) {
    const args = parseArgs(argv, {file: 'string', name: 'string', from: 'number', to: 'number'});
    if (!args.file) throw new UserError('Which video? Use --file path/to/video.mp4');
    if (/^https?:/i.test(args.file)) throw new UserError('Selfcut works from a file on your computer, not a link. Save the video first, then pass its path.');
    if (args.from !== undefined || args.to !== undefined) {
      const from = args.from ?? 0;
      const to = args.to ?? from + 2;
      const id = assertName(args.name ?? (slugify(path.parse(args.file).name) || 'reference'), 'reference');
      const r = await zoomReference({file: args.file, from, to, out: path.join(REFERENCES, id, `closeup_${from}-${to}s.jpg`)});
      log(`${show(r.out)}: ${r.frames} frames, ${r.columns} per row, one every ${r.secondsPerFrame}s.`);
      return result({...r, out: show(r.out)});
    }
    const {dir, analysis} = await analyseReference({file: args.file, name: args.name, log});
    log(`${analysis.pacing.beats} beats, about ${analysis.pacing.medianSeconds}s each. Colours: ${analysis.palette.main.map((c) => c.hex).join(' ')}. Accents: ${analysis.palette.accents.map((c) => c.hex).join(' ') || 'none'}`);
    result({name: analysis.name, dir: show(dir), analysis: show(path.join(dir, 'analysis.json')), sheets: analysis.sheets, seconds_per_still: analysis.secondsPerStill, palette: analysis.palette, pacing: analysis.pacing});
  },

  async new(argv) {
    const args = parseArgs(argv, {title: 'string', design: 'string', formats: 'list', fps: 'number'});
    if (!args.title) throw new UserError('Give the video a title: --title "Spring launch"');
    const design = args.design ?? defaultDesign();
    if (!design) {
      const own = listDesigns().filter((d) => d !== STARTER);
      throw new UserError(own.length ? `Which design? Add --design with one of: ${own.join(', ')}.` : 'There\'s no design guide yet. Run /design-guide in Claude Code, or: selfcut design --new my-brand');
    }
    requireDesign(design);
    const formats = parseFormats(args.formats ?? ['16:9']);
    const {slug, dir} = createVideo({title: args.title, design, formats, fps: args.fps ?? 30, today: today()});
    readVideo(slug);
    log(`Created ${show(dir)}/ with the "${design}" design (${formats.join(', ')}).`);
    result({video: slug, dir: show(dir), design, formats});
  },

  async stills(argv) {
    const args = parseArgs(argv, {video: 'string', at: 'list', count: 'number', formats: 'list', design: 'string', ...BROWSER});
    if (!args.video) throw new UserError(`Which video? Use --video with one of: ${listVideos().join(', ')}`);
    if (args.count !== undefined && !(Number.isInteger(args.count) && args.count >= 1 && args.count <= 120)) throw new UserError('--count must be a whole number from 1 to 120.');
    const video = resolveVideo(args.video, args);
    const types = await typecheck(video);
    const r = await renderStills(video, {at: args.at && numbers(args.at, 'at'), count: args.count, browser: args.browser, log});
    const warnings = [...types, ...r.warnings];
    warnings.forEach((w) => log(`Warning: ${w}`));
    r.sheets.forEach((s) => log(`${s.format} sheet: ${s.file}`));
    // the overview is read from its sheets; single files matter when moments were chosen
    result({video: video.slug, sheets: r.sheets, ...(args.at ? {files: r.files} : {}), warnings});
  },

  async render(argv) {
    const args = parseArgs(argv, {video: 'string', draft: 'boolean', formats: 'list', design: 'string', from: 'number', to: 'number', concurrency: 'number', ...BROWSER});
    if (!args.video) throw new UserError(`Which video? Use --video with one of: ${listVideos().join(', ')}`);
    const video = resolveVideo(args.video, args);
    const types = await typecheck(video);
    const r = await renderVideo(video, {...args, log});
    const warnings = [...types, ...r.warnings];
    warnings.forEach((w) => log(`Warning: ${w}`));
    r.outputs.forEach((o) => log(`Done: ${o.file}  (${o.width}x${o.height}, ${o.seconds}s, ${o.megabytes} MB)`));
    result({video: video.slug, draft: Boolean(args.draft), outputs: r.outputs, warnings});
  },

  async studio(argv) {
    const args = parseArgs(argv, {video: 'string', port: 'number'});
    const slugs = args.video ? [args.video] : listVideos();
    const videos = [];
    for (const slug of slugs) {
      try {
        videos.push(resolveVideo(slug));
      } catch (err) {
        if (args.video) throw err;
        log(`Skipping ${slug}: ${err.message}`);
      }
    }
    if (!videos.length) throw new UserError('There are no videos to preview yet.');
    const bin = path.join(ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
    if (!fs.existsSync(bin)) throw new UserError('Selfcut\'s packages aren\'t installed yet. Run "npm install" first.');
    const entry = writeEntry('studio', videos);
    const pub = gatherPublic('studio', videos);
    const child = spawn(process.execPath, [bin, 'studio', entry, `--public-dir=${pub}`, ...(args.port ? [`--port=${args.port}`] : [])], {cwd: ROOT, stdio: 'inherit'});
    child.on('exit', (code) => process.exit(code ?? 0));
  },
};

// the browser download reports network problems outside any promise we can catch
process.on('uncaughtException', (err) => {
  const offline = ['ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT'].includes(err?.code);
  fail(
    offline
      ? "Couldn't download Chrome Headless Shell, which Remotion needs once to draw frames. Check your connection, or point to a Chrome you already have: --browser /path/to/chrome (or set SELFCUT_BROWSER)."
      : String(err?.stack ?? err),
  );
  process.exit(1);
});

const [name, ...rest] = process.argv.slice(2);
if (!name || name === 'help' || name === '--help' || name === '-h' || rest.includes('--help')) {
  console.log(HELP);
} else if (!Object.hasOwn(commands, name)) {
  console.error(HELP);
  fail(`Unknown command "${name}".`);
} else {
  try {
    await commands[name](rest);
  } catch (err) {
    fail(err instanceof UserError ? err.message : String(err?.stack ?? err));
  }
}
