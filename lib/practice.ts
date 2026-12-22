import type { Bank, BankWord } from "./bank";
import { BANDS } from "./model";
import { bandOf } from "./schema";

/**
 * Endless practice. All state lives in localStorage.
 *
 * Rating: Elo, as in Endless AI. Each band has a fixed rating (840 to 2,520),
 * you move after every new word. Missed words come back after 4, then 12, then
 * 40 questions, and leave the pile after three right answers.
 */
export type PracticeState = {
  v: 1;
  rating: number;
  answered: number;
  streak: number;
  /** Missed words: right answers so far, and the question count when they are due. */
  missed: Record<string, { box: number; due: number }>;
  /** Recently seen lemmas, newest last. */
  recent: string[];
};

export const START_RATING = 1000;
const GAPS = [4, 12, 40];
const RECENT = 300;

export const newPractice = (rating = START_RATING): PracticeState => ({ v: 1, rating, answered: 0, streak: 0, missed: {}, recent: [] });
export const bandRating = (band: number) => 800 + 40 * band;

/** Starting rating from a test: the band where the person knows half the words. */
export function ratingFromCurve(curve: readonly number[]): number {
  const half = curve.findIndex((k) => k < 0.5);
  return bandRating(half === -1 ? BANDS : Math.max(1, half));
}

/** Put words missed in a test on the pile, spread out so they mix with new ones. */
export function addMissed(s: PracticeState, lemmas: readonly string[]): PracticeState {
  const missed = { ...s.missed };
  lemmas.filter((l) => !missed[l]).forEach((l, i) => (missed[l] = { box: 0, due: s.answered + Math.floor(i * 1.5) }));
  return { ...s, missed };
}

export function pickWord(s: PracticeState, bank: Bank, random: () => number = Math.random): { word: BankWord; review: boolean } {
  const due = Object.entries(s.missed)
    .filter(([l, m]) => m.due <= s.answered && bank.get(l) && l !== s.recent.at(-1))
    .sort((a, b) => a[1].due - b[1].due)[0];
  if (due) return { word: bank.get(due[0])!, review: true };
  // Aim a little under your rating: about 7 in 10 right keeps it fun.
  const centre = (s.rating - 150 - 800) / 40 + (random() + random() - 1) * 5;
  const skip = new Set([...s.recent.slice(-Math.min(RECENT, Math.floor(bank.words.length / 2))), ...Object.keys(s.missed)]);
  let best: BankWord | null = null;
  let bestScore = Infinity;
  for (const w of bank.words) {
    if (skip.has(w.lemma)) continue;
    const score = Math.abs(bandOf(w.rank) - Math.min(BANDS, Math.max(1, centre))) + random();
    if (score < bestScore) [best, bestScore] = [w, score];
  }
  return { word: best ?? bank.words[Math.floor(random() * bank.words.length)], review: false };
}

export type Grade = "right" | "wrong" | "dontknow";

export function answer(s: PracticeState, word: BankWord, grade: Grade): { state: PracticeState; delta: number } {
  const old = s.missed[word.lemma];
  const right = grade === "right";
  let delta = 0;
  if (!old) {
    const expected = 1 / (1 + 10 ** ((bandRating(bandOf(word.rank)) - s.rating) / 400));
    const k = s.answered < 30 ? 48 : 20;
    // A wrong guess costs a bit more than "I don't know".
    delta = Math.round(k * ((right ? 1 : grade === "wrong" ? -0.2 : 0) - expected));
  }
  const answered = s.answered + 1;
  const missed = { ...s.missed };
  if (!right) missed[word.lemma] = { box: 0, due: answered + GAPS[0] };
  else if (old) {
    if (old.box + 1 >= GAPS.length) delete missed[word.lemma];
    else missed[word.lemma] = { box: old.box + 1, due: answered + GAPS[old.box + 1] };
  }
  return {
    delta,
    state: {
      v: 1,
      rating: Math.max(400, s.rating + delta),
      answered,
      streak: right ? s.streak + 1 : 0,
      missed,
      recent: [...s.recent.filter((l) => l !== word.lemma), word.lemma].slice(-RECENT),
    },
  };
}
