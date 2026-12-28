import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readingSeconds, schedule, totalSeconds} from '../kit/schedule.ts';

const d = {transition: 'blur', pace: 1};

test('scenes overlap by their enter transition, so there are no gaps', () => {
  const s = schedule([{id: 'a', dur: 3}, {id: 'b', dur: 4, enter: {type: 'whip', dur: 0.5}}, {id: 'c', dur: 2, enter: {type: 'cut'}}], d);
  assert.deepEqual(s.map((x) => [x.start, x.end]), [[0, 3], [2.5, 6.5], [6.5, 8.5]]);
  assert.equal(totalSeconds(s), 8.5);
});

test('the first scene always starts at zero with a cut', () => {
  const [a] = schedule([{id: 'a', dur: 3, enter: {type: 'sweep'}}], d);
  assert.equal(a.start, 0);
  assert.equal(a.enterType, 'cut');
});

test('each scene knows how it leaves', () => {
  const [a, b] = schedule([{id: 'a', dur: 3}, {id: 'b', dur: 3, enter: {type: 'push', dur: 0.6}}], d);
  assert.deepEqual([a.exitType, a.exitDur], ['push', 0.6]);
  assert.deepEqual([b.exitType, b.exitDur], ['cut', 0]);
});

test('the design decides the default transition and pace stretches it', () => {
  const [, b] = schedule([{id: 'a', dur: 3}, {id: 'b', dur: 3}], {transition: 'whip', pace: 2});
  assert.equal(b.enterType, 'whip');
  assert.equal(b.enterDur, 0.9);
});

test('mistakes are explained', () => {
  assert.throws(() => schedule([], d), /at least one scene/);
  assert.throws(() => schedule([{id: 'a', dur: 1}, {id: 'a', dur: 1}], d), /both called "a"/);
  assert.throws(() => schedule([{id: 'a', dur: 0}], d), /greater than 0/);
  assert.throws(() => schedule([{id: 'a', dur: 0.3}, {id: 'b', dur: 3}], d), /transitions in and out take 0.5s/);
});

test('reading time grows with the number of words', () => {
  assert.equal(readingSeconds('Hello'), 0.77);
  assert.ok(readingSeconds('one two three four five six') > readingSeconds('one two'));
});
