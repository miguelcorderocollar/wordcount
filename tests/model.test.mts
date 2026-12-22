import assert from "node:assert/strict";
import { test } from "node:test";
import { DONT_KNOW, LIST_SIZE, Model, RIGHT, WRONG, type Answer, type Outcome } from "../lib/model";
import { BLOCK, exerciseAt, isDone, MODES, nextBand } from "../lib/plan";

const run = (length: number, answer: (band: number, i: number) => Outcome, seed = 7) => {
  const answers: Answer[] = [];
  while (answers.length < length) {
    const band = nextBand(answers, seed, () => 40);
    answers.push({ band, outcome: answer(band, answers.length) });
  }
  return { answers, ...new Model(answers).estimate() };
};

test("a sharp cut-off is recovered", () => {
  for (const cut of [5, 15, 30]) {
    const e = run(48, (b) => (b <= cut ? RIGHT : DONT_KNOW));
    assert.ok(Math.abs(e.size - cut * 1000) < 1500, `cut ${cut}: ${e.size}`);
    assert.ok(e.low <= e.size && e.size <= e.high);
  }
});

test("extremes stay on the scale", () => {
  assert.ok(run(24, () => RIGHT).size > 38000);
  assert.ok(run(24, () => RIGHT).high <= LIST_SIZE);
  assert.ok(run(24, () => DONT_KNOW).size < 1200);
});

test("a wrong answer costs more than I don't know", () => {
  const base: Answer[] = [1, 2, 5, 9, 12, 15, 8, 3, 6, 17].map((band) => ({ band, outcome: RIGHT }));
  for (const n of [1, 3, 6]) {
    const size = (o: Outcome) => new Model([...base, ...[20, 25, 18, 30, 22, 28].slice(0, n).map((band) => ({ band, outcome: o }))]).estimate().size;
    assert.ok(size(WRONG) < size(DONT_KNOW), `${n}: ${size(WRONG)} vs ${size(DONT_KNOW)}`);
    assert.ok(size(DONT_KNOW) < size(RIGHT));
  }
});

test("random clicking doesn't look like knowledge", () => {
  const e = run(48, (_, i) => (i % 4 === 0 ? RIGHT : WRONG));
  assert.ok(e.size < 3000, `${e.size}`);
});

test("more questions, narrower range", () => {
  const width = (n: number) => { const e = run(n, (b, i) => (b < 12 || (b < 20 && i % 2) ? RIGHT : DONT_KNOW)); return e.high - e.low; };
  assert.ok(width(96) < width(24));
});

test("every mode has the same half-and-half mix", () => {
  for (const m of MODES) {
    assert.equal(m.length % (2 * BLOCK), 0);
    const meaning = Array.from({ length: m.length }, (_, i) => exerciseAt(i)).filter((e) => e === "meaning").length;
    assert.equal(meaning, m.length / 2);
  }
});

test("same seed and answers, same bands; bands are not drained", () => {
  const a = run(24, (b) => (b < 12 ? RIGHT : DONT_KNOW)).answers;
  assert.deepEqual(a, run(24, (b) => (b < 12 ? RIGHT : DONT_KNOW)).answers);
  assert.throws(() => nextBand([], 1, () => 0));
});

test("adaptive stops only after a pair of blocks", () => {
  const answers: Answer[] = Array.from({ length: 24 }, (_, i) => ({ band: (i * 7) % 43 + 1, outcome: RIGHT }));
  assert.equal(isDone("adaptive", answers.slice(0, 23)), false);
  assert.equal(isDone("quick", answers), true);
});
