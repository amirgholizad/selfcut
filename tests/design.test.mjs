import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {contrast, designDir, validateTheme} from '../cli/lib/design.mjs';

const starter = () => JSON.parse(fs.readFileSync(new URL('../designs/starter/theme.json', import.meta.url), 'utf8'));

test('the starter design is valid, with no warnings', () => {
  assert.deepEqual(validateTheme(starter(), designDir('starter')), {errors: [], warnings: []});
});

test('contrast follows WCAG', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#fff', '#ffffff'), 1);
});

test('bad values are named', () => {
  const t = starter();
  t.accent = 'red';
  t.motion.pace = 9;
  t.motion.reveal = 'explode';
  delete t.fonts.body;
  const {errors} = validateTheme(t, designDir('starter'));
  assert.match(errors.join('\n'), /accent must be a hex colour/);
  assert.match(errors.join('\n'), /motion\.pace must be a number from 0\.5 to 3/);
  assert.match(errors.join('\n'), /motion\.reveal must be one of/);
  assert.match(errors.join('\n'), /fonts\.body is missing/);
});

test('files must exist and stay inside the design folder', () => {
  const t = starter();
  t.logo.onDark = '../../secret.png';
  t.logo.onLight = 'nope.svg';
  const {errors} = validateTheme(t, designDir('starter'));
  assert.match(errors.join('\n'), /logo\.onDark must be a path inside/);
  assert.match(errors.join('\n'), /"nope\.svg" isn't in designs\/starter/);
});

test('hard-to-read text is a warning, swapped palettes are an error', () => {
  const t = starter();
  t.dark.text = '#333333';
  assert.match(validateTheme(t).warnings.join('\n'), /dark\.text on dark\.background/);
  const u = starter();
  [u.dark, u.light] = [u.light, u.dark];
  assert.match(validateTheme(u).errors.join('\n'), /look swapped/);
});

test('a faint accent asks for accentText, and accepts it', () => {
  const t = starter();
  t.accent = '#ffd54a';
  assert.match(validateTheme(t).warnings.join('\n'), /Set light\.accentText to a darker shade/);
  t.light.accentText = '#8a6400';
  assert.doesNotMatch(validateTheme(t).warnings.join('\n'), /accentText/);
  t.light.accentText = 'gold';
  assert.match(validateTheme(t).errors.join('\n'), /light\.accentText must be a hex/);
});
