import fs from 'node:fs';
import path from 'node:path';
import {assertName, show, slugify, TEMPLATES, UserError, VIDEOS} from './paths.mjs';

export const FORMATS = {
  '16:9': {id: '16x9', width: 1920, height: 1080},
  '9:16': {id: '9x16', width: 1080, height: 1920},
  '1:1': {id: '1x1', width: 1080, height: 1080},
  '4:5': {id: '4x5', width: 1080, height: 1350},
};

export const parseFormats = (list) => {
  const out = [...new Set(list.map((f) => f.replace(/x/i, ':')))];
  for (const f of out) {
    if (!FORMATS[f]) throw new UserError(`"${f}" isn't a format. Choose from: ${Object.keys(FORMATS).join(', ')}.`);
  }
  if (!out.length) throw new UserError(`Choose at least one format: ${Object.keys(FORMATS).join(', ')}.`);
  return out;
};

export const listVideos = () =>
  fs.existsSync(VIDEOS)
    ? fs
        .readdirSync(VIDEOS, {withFileTypes: true})
        .filter((d) => d.isDirectory() && fs.existsSync(path.join(VIDEOS, d.name, 'video.json')))
        .map((d) => d.name)
        .sort()
    : [];

/** The full name of a video, given all of it or just the part after the date. */
export const findVideo = (name) => {
  assertName(name, 'video');
  const all = listVideos();
  if (all.includes(name)) return name;
  const near = all.filter((v) => v.replace(/^\d{4}-\d{2}-\d{2}-/, '') === name);
  if (near.length > 1) throw new UserError(`"${name}" could be any of: ${near.join(', ')}. Use the full name.`);
  return near[0] ?? name;
};

export const videoDir = (slug) => path.join(VIDEOS, assertName(slug, 'video'));

export const readVideo = (slug) => {
  const file = path.join(videoDir(slug), 'video.json');
  if (!fs.existsSync(file)) {
    const have = listVideos();
    throw new UserError(`There's no video called "${slug}".${have.length ? ` You have: ${have.join(', ')}.` : ''}`);
  }
  let v;
  try {
    v = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new UserError(`${show(file)} isn't valid JSON: ${err.message}`);
  }
  const fps = v.fps ?? 30;
  if (![24, 25, 30, 50, 60].includes(fps)) throw new UserError(`${show(file)}: fps must be 24, 25, 30, 50 or 60.`);
  if (!Array.isArray(v.formats)) throw new UserError(`${show(file)}: formats must be a list, like ["16:9"].`);
  return {title: v.title ?? slug, design: assertName(v.design, 'design'), fps, formats: parseFormats(v.formats)};
};

/** Creates videos/<date>-<slug>/ from the template. */
export const createVideo = ({title, design, formats, fps = 30, today}) => {
  const slug = `${today}-${slugify(title) || 'video'}`;
  const dir = path.join(VIDEOS, slug);
  if (fs.existsSync(dir)) throw new UserError(`${show(dir)} already exists. Pick another title.`);
  fs.cpSync(path.join(TEMPLATES, 'video'), dir, {recursive: true});
  fs.mkdirSync(path.join(dir, 'assets'), {recursive: true});
  fs.writeFileSync(path.join(dir, 'video.json'), `${JSON.stringify({title, design, formats, fps}, null, 2)}\n`);
  const brief = path.join(dir, 'BRIEF.md');
  fs.writeFileSync(brief, fs.readFileSync(brief, 'utf8').replaceAll('{{title}}', () => title));
  return {slug, dir};
};
