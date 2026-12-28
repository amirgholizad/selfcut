import assert from 'node:assert/strict';
import {test} from 'node:test';
import {findBeats, measure, palette} from '../cli/lib/analysis.mjs';

const pixels = (parts) => Buffer.from(parts.flatMap(([rgb, n]) => Array.from({length: n}, () => rgb).flat()));

test('main colours come out by share, and a small strong colour is an accent', () => {
  const p = palette(pixels([[[14, 14, 14], 900], [[250, 250, 250], 90], [[244, 70, 47], 10]]));
  assert.deepEqual(p.main.map((c) => c.hex), ['#0e0e0e', '#fafafa', '#f4462f']);
  assert.equal(p.main[0].share, 0.9);
  assert.deepEqual(p.accents.map((c) => c.hex), ['#f4462f']);
});

test('near-identical shades are merged', () => {
  assert.equal(palette(pixels([[[14, 14, 14], 50], [[22, 20, 20], 50]])).main.length, 1);
});

test('nothing in, nothing out', () => {
  assert.deepEqual(palette(Buffer.alloc(0)), {main: [], accents: []});
});

/** 10 frames per second of flat grey. */
const video = (levels) => Buffer.from(levels.flatMap((v) => Array(100).fill(v)));
const hold = (v, seconds) => Array(seconds * 10).fill(v);

test('a cut splits two beats and each knows its background', () => {
  const {beats, pacing} = findBeats(measure(video([...hold(10, 3), ...hold(240, 2)]), 100), 10, 5);
  assert.equal(beats.length, 2);
  assert.ok(Math.abs(beats[1].from - 3) <= 0.3);
  assert.deepEqual(beats.map((b) => b.background), ['dark', 'light']);
  assert.equal(pacing.beats, 2);
});

test('a slow dissolve is found too', () => {
  const fade = Array.from({length: 8}, (_, i) => 20 + i * 12);
  const {beats} = findBeats(measure(video([...hold(20, 3), ...fade, ...hold(116, 3)]), 100), 10, 6.8);
  assert.equal(beats.length, 2);
});

test('a still video is one beat', () => {
  assert.equal(findBeats(measure(video(hold(50, 4)), 100), 10, 4).beats.length, 1);
});
