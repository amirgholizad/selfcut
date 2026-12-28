import fs from 'node:fs';
import path from 'node:path';
import {findBeats, measure, palette} from './analysis.mjs';
import {ffmpeg, probe, sheet} from './ffmpeg.mjs';
import {assertName, REFERENCES, show, slugify, UserError} from './paths.mjs';

const PER_SHEET = 24;
const pad = (n) => String(n).padStart(3, '0');
const r2 = (n) => Math.round(n * 100) / 100;

/** Stills, contact sheets, colours and pacing for a video someone wants to take inspiration from. */
export const analyseReference = async ({file, name, log}) => {
  const src = path.resolve(file);
  if (!fs.existsSync(src) || !fs.statSync(src).isFile()) throw new UserError(`Can't find "${file}".`);
  const id = assertName(name ?? (slugify(path.parse(src).name) || 'reference'), 'reference');
  const info = await probe(src);
  const dir = path.join(REFERENCES, id);
  const frames = path.join(dir, 'frames');
  fs.rmSync(frames, {recursive: true, force: true});
  fs.mkdirSync(frames, {recursive: true});

  // about one still per second, never more than 96 and never fewer than 8
  const count = Math.max(8, Math.min(96, Math.round(info.duration)));
  const step = info.duration / count;
  log(`${info.width}x${info.height}, ${info.duration}s at ${info.fps} fps. Taking ${count} stills...`);
  await ffmpeg([
    '-v', 'error', '-i', src, '-an', '-vf', `fps=${count / info.duration}:start_time=0:round=near,scale='min(1280,iw)':-2`,
    '-frames:v', String(count), '-start_number', '0', '-q:v', '3', path.join(frames, 'frame_%03d.jpg'),
  ]);
  const made = fs.readdirSync(frames).length;

  for (const old of fs.readdirSync(dir)) if (/^sheet_\d+\.jpg$/.test(old)) fs.rmSync(path.join(dir, old));
  const columns = info.width >= info.height ? 4 : 8;
  const sheets = [];
  for (let s = 0; s * PER_SHEET < made; s++) {
    const n = Math.min(PER_SHEET, made - s * PER_SHEET);
    const out = path.join(dir, `sheet_${s + 1}.jpg`);
    await sheet({
      input: ['-start_number', String(s * PER_SHEET), '-i', path.join(frames, 'frame_%03d.jpg')],
      times: Array.from({length: n}, (_, i) => (s * PER_SHEET + i) * step),
      columns,
      cellWidth: columns === 4 ? 480 : 240,
      out,
    });
    sheets.push({file: show(out), columns, from: r2(s * PER_SHEET * step), to: r2((s * PER_SHEET + n - 1) * step)});
  }

  log('Measuring colours and pacing...');
  const color = await ffmpeg(['-v', 'error', '-i', src, '-an', '-vf', `fps=${Math.min(4, 240 / info.duration)},scale=160:90:flags=neighbor`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {binary: true});
  const rate = Math.min(10, info.fps);
  const gray = await ffmpeg(['-v', 'error', '-i', src, '-an', '-vf', `fps=${rate},scale=96:54`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], {binary: true});
  const {beats, pacing} = findBeats(measure(gray.stdout, 96 * 54), rate, info.duration);

  const analysis = {
    name: id,
    source: path.basename(src),
    ...info,
    secondsPerStill: r2(step),
    stills: made,
    sheets,
    palette: palette(color.stdout),
    pacing,
    beats,
  };
  fs.writeFileSync(path.join(dir, 'analysis.json'), `${JSON.stringify(analysis, null, 2)}\n`);
  return {dir, analysis};
};

/** A close look at a few seconds, many frames per second, to study one move or transition. */
export const zoomReference = async ({file, from, to, out}) => {
  const src = path.resolve(file);
  if (!fs.existsSync(src)) throw new UserError(`Can't find "${file}".`);
  const info = await probe(src);
  if (!(to > from) || from < 0 || from >= info.duration) throw new UserError(`--from and --to need to be inside the video (0 to ${info.duration}).`);
  const end = Math.min(to, info.duration);
  const cells = 24;
  const rate = Math.min(info.fps, cells / (end - from));
  const n = Math.max(1, Math.min(cells, Math.floor((end - from) * rate)));
  const columns = info.width >= info.height ? 4 : 8;
  fs.mkdirSync(path.dirname(out), {recursive: true});
  await sheet({
    input: ['-ss', String(from), '-t', String(end - from), '-i', src],
    filter: `fps=${rate}`,
    times: Array.from({length: n}, (_, i) => from + i / rate),
    columns,
    cellWidth: columns === 4 ? 480 : 240,
    out,
  });
  return {out, columns, frames: n, secondsPerFrame: Math.round(1000 / rate) / 1000};
};
