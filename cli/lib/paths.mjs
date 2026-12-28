import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DESIGNS = path.join(ROOT, 'designs');
export const VIDEOS = path.join(ROOT, 'videos');
export const REFERENCES = path.join(ROOT, 'references');
export const TEMPLATES = path.join(ROOT, 'templates');
export const CACHE = path.join(ROOT, '.cache');

/** The design that ships with the repo. It's for the example, not anyone's brand. */
export const STARTER = 'starter';

/** Path for messages: relative to the project, with forward slashes. */
export const show = (p) => {
  const rel = path.relative(ROOT, p);
  return (rel && !rel.startsWith('..') ? rel : p).split(path.sep).join('/');
};

/** 'Spring Launch!' -> 'spring-launch'. Letters of any language become ASCII where possible. */
export const slugify = (text) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');

const SAFE = /^[a-z0-9][a-z0-9-]*$/;

/** Names become folder names, so nothing that could leave the folder is allowed. */
export const assertName = (name, what) => {
  if (typeof name !== 'string' || !SAFE.test(name)) {
    throw new UserError(`"${name}" isn't a valid ${what} name. Use lowercase letters, numbers and hyphens.`);
  }
  return name;
};

/** A problem the user can fix. Printed without a stack trace. */
export class UserError extends Error {}
