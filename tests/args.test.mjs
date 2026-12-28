import assert from 'node:assert/strict';
import {test} from 'node:test';
import {numbers, parseArgs} from '../cli/lib/args.mjs';

const spec = {title: 'string', count: 'number', at: 'list', draft: 'boolean'};

test('reads every kind of option', () => {
  assert.deepEqual(parseArgs(['--title', 'A b', '--count=3', '--at', '1, 2.5', '--draft'], spec), {_: [], title: 'A b', count: 3, at: ['1', '2.5'], draft: true});
});

test('typos and missing values are errors', () => {
  assert.throws(() => parseArgs(['--tilte', 'x'], spec), /Unknown option --tilte/);
  assert.throws(() => parseArgs(['--title'], spec), /needs a value/);
  assert.throws(() => parseArgs(['--title', '--draft'], spec), /needs a value/);
  assert.throws(() => parseArgs(['--count', 'many'], spec), /needs a number/);
  assert.throws(() => parseArgs(['--draft=yes'], spec), /doesn't take a value/);
  assert.throws(() => numbers(['1', 'x'], 'at'), /"x" isn't one/);
  assert.throws(() => numbers(['-1'], 'at'), /seconds/);
});
