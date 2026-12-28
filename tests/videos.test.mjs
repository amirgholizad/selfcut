import assert from 'node:assert/strict';
import {test} from 'node:test';
import {assertName, slugify} from '../cli/lib/paths.mjs';
import {parseFormats, readVideo} from '../cli/lib/videos.mjs';

test('titles become safe folder names', () => {
  assert.equal(slugify('Spring Launch!'), 'spring-launch');
  assert.equal(slugify('Café & Crème: 50% off'), 'cafe-creme-50-off');
  assert.equal(slugify('../../etc'), 'etc');
  assert.equal(slugify('سلام'), '');
});

test('names can never leave their folder', () => {
  for (const bad of ['..', '../x', 'a/b', '', 'Über', undefined]) assert.throws(() => assertName(bad, 'video'), /isn't a valid video name/);
  assert.equal(assertName('my-brand-2', 'design'), 'my-brand-2');
});

test('formats accept 16:9 and 16x9', () => {
  assert.deepEqual(parseFormats(['16x9', '9:16', '16:9']), ['16:9', '9:16']);
  assert.throws(() => parseFormats(['3:2']), /isn't a format/);
  assert.throws(() => parseFormats([]), /at least one/);
});

test('the example video is readable', () => {
  assert.deepEqual(readVideo('example').formats, ['16:9', '9:16']);
  assert.throws(() => readVideo('missing'), /no video called "missing"/);
});
