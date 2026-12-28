import fs from 'node:fs';
import path from 'node:path';
import {assertName, DESIGNS, show, STARTER, UserError} from './paths.mjs';

const DEFAULT_FILE = path.join(DESIGNS, 'DEFAULT');
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const listDesigns = () =>
  fs.existsSync(DESIGNS)
    ? fs
        .readdirSync(DESIGNS, {withFileTypes: true})
        .filter((d) => d.isDirectory() && fs.existsSync(path.join(DESIGNS, d.name, 'theme.json')))
        .map((d) => d.name)
        .sort()
    : [];

export const defaultDesign = () => {
  const own = listDesigns().filter((d) => d !== STARTER);
  if (fs.existsSync(DEFAULT_FILE)) {
    const name = fs.readFileSync(DEFAULT_FILE, 'utf8').trim();
    if (own.includes(name)) return name;
  }
  return own.length === 1 ? own[0] : null;
};

export const setDefault = (name) => {
  readDesign(name);
  fs.writeFileSync(DEFAULT_FILE, `${name}\n`);
};

export const designDir = (name) => path.join(DESIGNS, assertName(name, 'design'));

export const readDesign = (name) => {
  const file = path.join(designDir(name), 'theme.json');
  if (!fs.existsSync(file)) {
    const have = listDesigns();
    throw new UserError(`There's no design called "${name}".${have.length ? ` You have: ${have.join(', ')}.` : ''}`);
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new UserError(`${show(file)} isn't valid JSON: ${err.message}`);
  }
};

const channel = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
export const luminance = (hex) => {
  const h = hex.slice(1);
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
};
/** WCAG contrast ratio, 1 to 21. */
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const PALETTE = ['background', 'surface', 'text', 'muted', 'border'];
const REVEALS = ['letters', 'words', 'lines', 'type'];
const TRANSITIONS = ['cut', 'blur', 'whip', 'push', 'sweep'];
const BACKGROUNDS = ['glow', 'plain', 'mesh', 'grid'];

/** Checks a theme. Errors stop a render; warnings are worth a look. */
export const validateTheme = (theme, dir) => {
  const errors = [];
  const warnings = [];
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  if (!isObj(theme)) return {errors: ['theme.json must contain an object.'], warnings};

  const hex = (v, where) => {
    if (typeof v === 'string' && HEX.test(v)) return true;
    errors.push(`${where} must be a hex colour like "#1a2b3c".`);
    return false;
  };
  const num = (v, where, min, max) => {
    if (typeof v !== 'number' || v < min || v > max) errors.push(`${where} must be a number from ${min} to ${max}.`);
  };
  const oneOf = (v, where, list) => {
    if (!list.includes(v)) errors.push(`${where} must be one of: ${list.join(', ')}.`);
  };
  const file = (v, where) => {
    if (typeof v !== 'string' || path.isAbsolute(v) || v.split(/[\\/]/).includes('..')) {
      errors.push(`${where} must be a path inside the design folder.`);
    } else if (dir && !fs.existsSync(path.join(dir, v))) {
      errors.push(`${where}: "${v}" isn't in ${show(dir)}/.`);
    }
  };

  if (typeof theme.name !== 'string' || !theme.name.trim()) errors.push('name is missing.');
  oneOf(theme.mode, 'mode', ['dark', 'light']);
  const accentOk = hex(theme.accent, 'accent');
  if (hex(theme.onAccent, 'onAccent') && accentOk) {
    const c = contrast(theme.accent, theme.onAccent);
    if (c < 3) warnings.push(`onAccent on accent has a contrast of ${c.toFixed(1)}:1. Buttons need at least 3:1.`);
  }
  for (const mode of ['dark', 'light']) {
    const p = theme[mode];
    if (!isObj(p)) {
      errors.push(`${mode} is missing.`);
      continue;
    }
    const ok = PALETTE.map((k) => hex(p[k], `${mode}.${k}`)).every(Boolean);
    if (!ok) continue;
    const text = contrast(p.text, p.background);
    const muted = contrast(p.muted, p.background);
    if (text < 4.5) warnings.push(`${mode}.text on ${mode}.background has a contrast of ${text.toFixed(1)}:1. Aim for 4.5:1 or more.`);
    if (muted < 3) warnings.push(`${mode}.muted on ${mode}.background has a contrast of ${muted.toFixed(1)}:1. Aim for 3:1 or more.`);
    if (p.accentText !== undefined && !hex(p.accentText, `${mode}.accentText`)) continue;
    const words = p.accentText ?? theme.accent;
    if (HEX.test(words) && contrast(words, p.background) < 3) {
      const c = contrast(words, p.background).toFixed(1);
      warnings.push(`Accent-coloured words are hard to read on ${mode}.background (${c}:1, aim for 3:1). Set ${mode}.accentText to a ${mode === 'light' ? 'darker' : 'lighter'} shade of the accent.`);
    }
  }
  if (isObj(theme.dark) && isObj(theme.light) && HEX.test(theme.dark.background) && HEX.test(theme.light.background)) {
    if (luminance(theme.dark.background) > luminance(theme.light.background)) errors.push('dark.background is lighter than light.background. They look swapped.');
  }

  for (const role of ['heading', 'body', 'mono']) {
    const f = theme.fonts?.[role];
    if (!f) {
      if (role !== 'mono') errors.push(`fonts.${role} is missing.`);
      continue;
    }
    if (typeof f.family !== 'string' || !f.family) errors.push(`fonts.${role}.family is missing.`);
    num(f.weight, `fonts.${role}.weight`, 1, 1000);
    num(f.tracking, `fonts.${role}.tracking`, -0.2, 1);
    if (!Array.isArray(f.files)) errors.push(`fonts.${role}.files must be a list (empty for a system font).`);
    else {
      if (!f.files.length) warnings.push(`fonts.${role} has no font files, so it renders with whatever "${f.family}" is on each machine.`);
      f.files.forEach((x, i) => file(x?.file, `fonts.${role}.files[${i}].file`));
    }
  }
  num(theme.radius?.brand, 'radius.brand', 0, 200);
  num(theme.radius?.ui, 'radius.ui', 0, 200);
  if (!isObj(theme.logo)) errors.push('logo is missing. Use null for onDark and onLight if there is no logo.');
  else {
    for (const k of ['onDark', 'onLight']) {
      if (theme.logo[k] === null) warnings.push(`logo.${k} is null, so the name is written out instead.`);
      else file(theme.logo[k], `logo.${k}`);
    }
    if (theme.logo.hasName !== undefined && typeof theme.logo.hasName !== 'boolean') errors.push('logo.hasName must be true or false.');
  }
  oneOf(theme.background?.style, 'background.style', BACKGROUNDS);
  num(theme.background?.strength, 'background.strength', 0, 2);
  num(theme.motion?.pace, 'motion.pace', 0.5, 3);
  oneOf(theme.motion?.reveal, 'motion.reveal', REVEALS);
  oneOf(theme.motion?.transition, 'motion.transition', TRANSITIONS);
  num(theme.motion?.drift, 'motion.drift', 0, 0.3);
  return {errors, warnings};
};

export const checkDesign = (name) => validateTheme(readDesign(name), designDir(name));

/** Stops with a readable list when a design can't be used. */
export const requireDesign = (name) => {
  const {errors, warnings} = checkDesign(name);
  if (errors.length) throw new UserError(`The "${name}" design needs fixing:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  return {theme: readDesign(name), warnings};
};
