import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, evaluate, answerAt, newPerson } from '../model.js';

test('All 32 answer combinations match the source decision tree', () => {
  for (let mask = 0; mask < 32; mask++) {
    const a = Object.fromEntries(QUESTIONS.map((q, i) => [q.id, Boolean(mask & (1 << i))]));
    const expected = !a.breathing ? 'black' : !a.normal || !a.bleeding || !a.movement ? 'red' : a.minor ? 'green' : 'yellow';
    assert.equal(evaluate(a).category, expected, JSON.stringify(a));
    assert.notEqual(evaluate(a).category, 'blue', 'Blue must never be assigned by the algorithm');
  }
});
test('Missing or invalid observations never silently count as Yes', () => {
  for (let i = 0; i < QUESTIONS.length; i++) {
    const a = Object.fromEntries(QUESTIONS.slice(0, i).map(q => [q.id, true]));
    assert.deepEqual(evaluate(a), { type: 'question', id: QUESTIONS[i].id });
    a[QUESTIONS[i].id] = 'yes';
    assert.equal(evaluate(a).id, QUESTIONS[i].id);
  }
});
test('Editing an earlier answer clears all dependent observations', () => {
  const a = Object.fromEntries(QUESTIONS.map(q => [q.id, true]));
  assert.deepEqual(answerAt(a, 'normal', false), { breathing: true, normal: false });
  assert.equal(evaluate(answerAt(a, 'normal', false)).category, 'red');
  assert.deepEqual(evaluate(answerAt(a, 'normal', true)), { type: 'question', id: 'bleeding' });
});
test('Next person has no inherited observations, actions or medical decision', () => {
  const previous = newPerson(1); previous.answers.breathing = false; previous.actions.airway = true; previous.blue = true; previous.blueConfirmed = true;
  const next = newPerson(previous.number + 1);
  assert.equal(next.number, 2); assert.deepEqual(next.answers, {}); assert.deepEqual(next.actions, { bleeding: false, airway: false });
  assert.equal(next.blue, false); assert.equal(next.blueConfirmed, false); assert.equal(next.phase, 'actions');
});
