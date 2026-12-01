import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeStart, encodeStart, type StartView } from '../app/domain/start';
import type { Exercise, PracticeSet } from '../app/types';

const sets = [
  { id: 'a2-reading-01', level: 'A2', part: 'reading', number: 1, ids: ['x1', 'x2'] },
] as PracticeSet[];
const catalogue = [{ id: 'x1' }, { id: 'x2' }, { id: 'd1' }] as Exercise[];
const view: StartView = {
  level: 'A2',
  returning: true,
  panel: { kind: 'set', set: 'a2-reading-01', begun: true, unit: 1, parts: [1, 0.5], left: 3 },
  offerCheck: false,
  latest: { startedAt: 1, at: 2, correct: 7, total: 10, parts: [['reading', 3, 4]] },
  rest: [{ set: 'a2-reading-01', index: 2, total: 5, closed: true }],
  drafts: ['d1'],
  done: [1, 0, 0, 0, 2],
  words: { due: 4, practised: 30 },
};
const cookie = (value: unknown) => encodeURIComponent(JSON.stringify(value));

test('the start cookie carries the start page the server renders', () => {
  assert.deepEqual(decodeStart(cookie(encodeStart(view)), catalogue, sets), view);
  const check = { ...view, panel: { kind: 'check', index: 3, total: 10 } as const, words: null };
  assert.deepEqual(decodeStart(cookie(encodeStart(check)), catalogue, sets), check);
});

test('a stale or edited start cookie falls back to the plain page', () => {
  const encoded = encodeStart(view);
  for (const broken of [
    { ...encoded, p: ['s', 'a2-reading-99', 1, 0, [0, 0], -1] },
    { ...encoded, p: ['s', 'a2-reading-01', 1, 0, [0], -1] },
    { ...encoded, p: ['s', 'a2-reading-01', 1, 5, [0, 0], -1] },
    { ...encoded, d: ['not-an-item'] },
    { ...encoded, k: [1, 2] },
    { ...encoded, v: 2 },
  ])
    assert.equal(decodeStart(cookie(broken), catalogue, sets), null);
  assert.equal(decodeStart('%7Bnot json', catalogue, sets), null);
  assert.equal(decodeStart('x'.repeat(4000), catalogue, sets), null);
  assert.equal(decodeStart(undefined, catalogue, sets), null);
});
