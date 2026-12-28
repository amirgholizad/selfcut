import assert from 'node:assert/strict';
import {test} from 'node:test';
import {LABEL, labelFrames} from '../cli/lib/labels.mjs';

test('one frame per time, each different and never empty', () => {
  const size = LABEL.width * LABEL.height * 3;
  const b = labelFrames([0, 1.5, 123.45]);
  assert.equal(b.length, size * 3);
  const frames = [0, 1, 2].map((i) => b.subarray(i * size, (i + 1) * size));
  for (const f of frames) assert.ok(f.includes(255));
  assert.notDeepEqual(frames[0], frames[1]);
});
