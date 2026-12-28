import {UserError} from './paths.mjs';

/**
 * Parses `--flag value`, `--flag=value` and boolean flags against a spec:
 * {name: 'string' | 'number' | 'boolean' | 'list'}. Unknown flags are errors,
 * so a typo never gets ignored silently.
 */
export const parseArgs = (argv, spec) => {
  const out = {_: []};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) {
      out._.push(a);
      continue;
    }
    const eq = a.indexOf('=');
    const name = a.slice(2, eq === -1 ? undefined : eq);
    const type = spec[name];
    if (!type) {
      const known = Object.keys(spec).map((k) => `--${k}`).join(', ');
      throw new UserError(`Unknown option --${name}.${known ? ` This command takes: ${known}` : ' This command takes no options.'}`);
    }
    if (type === 'boolean') {
      if (eq !== -1) throw new UserError(`--${name} doesn't take a value.`);
      out[name] = true;
      continue;
    }
    const value = eq === -1 ? argv[++i] : a.slice(eq + 1);
    if (value === undefined || (eq === -1 && value.startsWith('--'))) throw new UserError(`--${name} needs a value.`);
    if (type === 'number') {
      const n = Number(value);
      if (value === '' || !Number.isFinite(n)) throw new UserError(`--${name} needs a number, not "${value}".`);
      out[name] = n;
    } else if (type === 'list') {
      out[name] = value.split(',').map((v) => v.trim()).filter(Boolean);
    } else {
      out[name] = value;
    }
  }
  return out;
};

/** '1,2.5,4' as numbers. */
export const numbers = (list, flag) =>
  list.map((v) => {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) throw new UserError(`--${flag} needs times in seconds, like 1,2.5,4. "${v}" isn't one.`);
    return n;
  });
