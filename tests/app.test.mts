import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Bank, type BankWord } from "../lib/bank";
import { decodeResult, encodeResult } from "../lib/code";
import { BANDS, DONT_KNOW, RIGHT, WRONG, type Answer } from "../lib/model";
import { levelFor } from "../lib/norms";
import { nextBand } from "../lib/plan";
import { curveSentence } from "../lib/present";
import { addMissed, answer, newPractice, pickWord } from "../lib/practice";
import { root } from "../lib/rules";
import { clearUnfinished, loadUnfinished, saveUnfinished } from "../lib/store";

const word = (lemma: string, rank: number, rev = 1): BankWord => ({ lemma, pos: "noun", rank, rev, definition: `the ${lemma}`, context: "", example: "", distractors: [] });
/** 8 made-up words per band, chained as each other's distractors. */
const words = Array.from({ length: BANDS * 8 }, (_, i) => word(`w${i}`, i * 125 + 1));
words.forEach((w, i) => (w.distractors = [1, 2, 3].map((d) => words[(i + d) % words.length].lemma)));
const bank = new Bank(words);

const quick = (): Answer[] => Array.from({ length: 24 }, (_, i) => ({ band: (i * 5) % BANDS + 1, outcome: ([RIGHT, WRONG, DONT_KNOW] as const)[i % 3] }));

test("result codes round-trip and reject changes", () => {
  const r = { mode: "quick" as const, rev: 3, seed: 4_000_000_000, answers: quick() };
  const code = encodeResult(r);
  assert.deepEqual(decodeResult(code), r);
  assert.ok(code.length < 50);
  for (let i = 0; i < code.length; i++) assert.equal(decodeResult(code.slice(0, i) + (code[i] === "A" ? "B" : "A") + code.slice(i + 1)), null);
  assert.equal(decodeResult(code.slice(0, -1)), null);
  assert.equal(decodeResult("../../etc"), null);
  assert.equal(decodeResult(encodeResult({ ...r, answers: r.answers.slice(1) })), null);
});

test("the same code gives the same words, options and order", () => {
  const seq = quick().map((a) => a.band);
  const ask = (b: Bank) => seq.map((_, i) => { const q = b.deck(9, 1).question(seq, i)!; return [q.word.lemma, q.exercise, q.right, ...q.options.map((o) => o.lemma)]; });
  assert.deepEqual(ask(bank), ask(bank));
  // Growing the bank must not change an old challenge.
  assert.deepEqual(ask(new Bank([...words, ...Array.from({ length: 200 }, (_, i) => word(`x${i}`, i * 200 + 7, 2))])), ask(bank));
});

test("no word is asked twice, even in the longest test", () => {
  const deck = bank.deck(5);
  const answers: Answer[] = [];
  const bands: number[] = [];
  const seen = new Set<string>();
  while (answers.length < 120) {
    bands.push(nextBand(answers, 5, deck.available));
    const q = deck.question(bands, answers.length)!;
    assert.equal(q.options.length, 4);
    assert.ok(!seen.has(q.word.lemma));
    seen.add(q.word.lemma);
    answers.push({ band: bands.at(-1)!, outcome: bands.at(-1)! < 14 ? RIGHT : DONT_KNOW });
  }
  assert.equal(deck.missed(answers).length, answers.filter((a) => a.outcome !== RIGHT).length);
});

test("missed words come back three times, then leave the pile", () => {
  const w = words[80];
  let s = answer(newPractice(), w, "wrong").state;
  assert.ok(s.rating < 1000);
  let reviews = 0;
  for (let i = 0; i < 90; i++) {
    const p = pickWord(s, bank, () => 0.5);
    if (p.word.lemma === w.lemma) {
      assert.ok(p.review);
      reviews++;
    }
    s = answer(s, p.word, "right").state;
  }
  assert.equal(reviews, 3);
  assert.deepEqual(s.missed, {});
});

test("a wrong guess costs more rating than I don't know, and right answers raise it", () => {
  const s = newPractice(1200);
  const d = (g: "right" | "wrong" | "dontknow") => answer(s, words[80], g).delta;
  assert.ok(d("wrong") < d("dontknow") && d("dontknow") < 0 && d("right") > 0);
});

test("words missed in a test are practised first", () => {
  const s = addMissed(newPractice(), ["w5", "w9"]);
  assert.equal(pickWord(s, bank).word.lemma, "w5");
});

test("levels and the curve sentence", () => {
  assert.deepEqual([0, 1600, 2600, 5900, 9000, 17000, 30000].map((n) => levelFor(n).level), ["A1", "A2", "A2", "B1", "C1", "C1", "C2"]);
  const curve = Array.from({ length: BANDS }, (_, i) => (i < 5 ? 0.95 : i < 9 ? 0.6 : 0.1));
  assert.equal(curveSentence(curve), "You know nearly all of the first 5,000 words. After 9,000, it's fewer than half.");
  assert.match(curveSentence(curve.map(() => 0.99)), /43,000 words\. Even among the rarest/);
  assert.match(curveSentence(curve.map(() => 0.1)), /^You know fewer than half of the first 1,000/);
});

test("the client never bundles the word-list rules", () => {
  assert.ok(root("huskiness"));
  for (const f of ["lib/bank.ts", "lib/practice.ts", "components/TestRunner.tsx"]) assert.doesNotMatch(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), /from ".*rules"/);
});

test("an unfinished test is kept for a while, for the same test only", () => {
  const kept = new Map<string, string>();
  const stub = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) };
  Object.defineProperty(globalThis, "localStorage", { value: stub, configurable: true });
  const answers = quick().slice(0, 5);
  saveUnfinished({ key: "quick", rev: 3, seed: 9, answers });
  assert.deepEqual(loadUnfinished("quick")?.answers, answers);
  assert.equal(loadUnfinished("standard"), null);
  assert.equal(loadUnfinished("quick", Date.now() + 4 * 3600_000), null);
  clearUnfinished();
  assert.equal(loadUnfinished("quick"), null);
  saveUnfinished({ key: "quick", rev: 3, seed: 9, answers: [{ band: 99, outcome: RIGHT }] });
  assert.equal(loadUnfinished("quick"), null);
});
