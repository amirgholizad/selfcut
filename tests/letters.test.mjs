import assert from 'node:assert/strict';
import {test} from 'node:test';
import {letterStarts} from '../kit/letters.ts';

// every letter is 10 wide, and these pairs tuck together like they do in a real font
const kerning = {Yo: -2, We: -1};
const widthOf = (text) => {
  const letters = [...text];
  return letters.reduce((w, c, i) => w + 10 + (kerning[(letters[i - 1] ?? '') + c] ?? 0), 0);
};

test('a kerned letter moves together with the letters after it', () => {
  assert.deepEqual(letterStarts([...'Your'], widthOf), [0, 8, 18, 28]);
  assert.deepEqual(letterStarts([...'We r'], widthOf), [0, 9, 19, 29]);
});

test('letters without kerning sit side by side', () => {
  assert.deepEqual(letterStarts([...'pipe'], widthOf), [0, 10, 20, 30]);
});

test('letter spacing is added after each letter, and never before the first', () => {
  assert.deepEqual(letterStarts([...'Your'], widthOf, 3), [0, 11, 24, 37]);
  assert.deepEqual(letterStarts([], widthOf, 3), []);
});
