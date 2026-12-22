import assert from "node:assert/strict";
import { test } from "node:test";
import { checkBank, checkWriting, hardWords, neutralContext, parseWordList, rankOf, sharedRoots, usesWord } from "../lib/rules";

const list = parseWordList(
  "rank\tlemma\tband\tzipf\tpos\tstatus\treasons\talso_name\n" +
    [
      [50, "dog", "noun"], [60, "care", "noun,verb"], [70, "small", "adj"], [80, "detail", "noun"], [8000, "canine", "noun,adj"],
      [9001, "meticulous", "adj"], [9002, "brazen", "adj"], [9003, "frugal", "adj"], [9004, "nimble", "adj"], [30000, "coruscant", "adj"],
    ].map(([r, l, p]) => `${r}\t${l}\t${Math.ceil(Number(r) / 1000)}\t3\t${p}\ttest\t\t`).join("\n"),
);
const word = (lemma: string, rank: number, definition: string, distractors: string[]) => ({
  lemma, pos: "adj", rank, cefr: "C1", definition, distractors, synset: `oewn-0000${rank}-a`, rev: 1,
  context: neutralContext(lemma, "adj")!, example: `The ${lemma} one was easy to notice there.`,
});
const four = () => [
  word("meticulous", 9001, "very careful about every small detail", ["brazen", "frugal", "nimble"]),
  word("brazen", 9002, "bold and without any shame", ["meticulous", "frugal", "nimble"]),
  word("frugal", 9003, "spending very little money", ["brazen", "meticulous", "nimble"]),
  word("nimble", 9004, "quick and light in movement", ["brazen", "frugal", "meticulous"]),
];

test("root check catches families, not look-alikes", () => {
  assert.deepEqual(sharedRoots("huskiness", "the quality of being husky"), ["husky"]);
  assert.deepEqual(sharedRoots("meticulously", "in a meticulous way"), ["meticulous"]);
  assert.deepEqual(sharedRoots("decision", "a choice you make after thinking"), []);
});

test("usesWord accepts inflections", () => {
  assert.ok(usesWord("carry", "She carried it home."));
  assert.ok(!usesWord("carry", "She took it home."));
});

test("hard words are found through regular endings", () => {
  assert.equal(rankOf("dogs", list), 50);
  assert.deepEqual(hardWords({ definition: "like coruscant dogs", rank: 40000 }, list), ["coruscant"]);
});

test("a good bank passes", () => assert.deepEqual(checkBank(four(), list).errors, []));

test("a wrong option can't share the word's meaning", () => {
  const words = four();
  words[1].synset = words[0].synset;
  assert.ok(checkBank(words, list).errors.includes("meticulous: distractor brazen means the same"));
});

test("bad items are reported", () => {
  const bank = four();
  bank[0].definition = "being meticulous about things";
  bank[1].distractors = ["meticulous", "frugal", "frugal"];
  bank[2].distractors = ["brazen", "nimble", "missing"];
  const errors = checkBank(bank, list).errors.join("\n");
  assert.match(errors, /gives the word away/);
  assert.match(errors, /distractors repeat/);
  assert.match(errors, /missing isn't in the bank/);
});

test("rank and part of speech must match the list", () => {
  const w = { ...four()[0], pos: "noun" as const, rank: 5, cefr: "C1" as const };
  assert.match(checkWriting(w, list).join(), /rank 5 should be 9001.*part|parts of speech/);
});
