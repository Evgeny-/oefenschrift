import test from 'node:test';
import assert from 'node:assert/strict';
import { keyDrift } from '../scripts/key-drift';

const batch = (options: Record<string, string>, answer: string) => [
  { id: 'A2:knm:test:1', questions: [{ id: 'q1', options, answer }] },
];
const authored = batch(
  {
    A: 'Een keuze van het bedrijf',
    B: 'Een regel van de overheid',
    C: 'Discriminatie, en dat mag niet',
  },
  'C',
);

test('rewriting the keyed option and another one without moving the key asks for a check', () => {
  // The exact edit of batch 110 that shipped with the wrong key.
  const options = {
    A: 'Een gewone keuze van het bedrijf',
    B: 'Een soort discriminatie',
    C: 'Een regel van de wet',
  };
  const drift = keyDrift(authored, batch(options, 'C'));
  assert.equal(drift.warnings.length, 1);
  assert.match(drift.warnings[0], /confirm C is the right answer/);
  assert.deepEqual(keyDrift(authored, batch(options, 'B')), { failures: [], warnings: [] });
});

test('a keyed option that moved to another letter fails when the key stays behind', () => {
  const { A, B, C } = authored[0].questions[0].options;
  assert.equal(keyDrift(authored, batch({ A, B: C, C: B }, 'C')).failures.length, 1);
  assert.deepEqual(keyDrift(authored, batch({ A, B: C, C: B }, 'B')).failures, []);
});

test('edits that leave the keyed option or the distractors alone stay silent', () => {
  const { A, B, C } = authored[0].questions[0].options;
  for (const options of [
    { A, B, C },
    { A: 'Iets anders', B: 'Nog iets', C },
    { A, B, C: 'Discriminatie' },
  ])
    assert.deepEqual(keyDrift(authored, batch(options, 'C')), { failures: [], warnings: [] });
});
