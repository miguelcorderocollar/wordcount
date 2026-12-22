import { BANDS, Model, type Answer } from "./model";
import { seeded } from "./rng";

/**
 * Which band the next word comes from, and which exercise it uses.
 *
 * Every test alternates blocks of 12 questions: word -> meaning, then
 * meaning -> word, always in pairs, so every length has the same half-and-half
 * mix. In each block, 3 questions are spread over the whole list and 9 go
 * where the next answer narrows the estimate most.
 */
export const BLOCK = 12;
export type Exercise = "meaning" | "word"; // what you pick: the meaning, or the word

export const MODES = [
  { slug: "quick", name: "Quick", length: 24, minutes: 3 },
  { slug: "standard", name: "Standard", length: 48, minutes: 6 },
  { slug: "precise", name: "Precise", length: 96, minutes: 12 },
  { slug: "adaptive", name: "Adaptive", length: 120, minutes: 0 },
] as const;
export type ModeSlug = (typeof MODES)[number]["slug"];
export const modeBySlug = (slug: string) => MODES.find((m) => m.slug === slug);

/** Adaptive stops after a full pair of blocks once the 90% range is this narrow. */
export const STOP = { relative: 0.14, words: 1500 };

export const exerciseAt = (index: number): Exercise => (Math.floor(index / BLOCK) % 2 === 0 ? "meaning" : "word");

/** First questions of a test: easy first, then a quick sweep up the list. */
const OPENING = [1, 4, 9, 16, 26, 38];

export function nextBand(answers: readonly Answer[], seed: number, available: (band: number) => number, model = new Model(answers)): number {
  const i = answers.length;
  const used = new Array<number>(BANDS + 1).fill(0);
  for (const a of answers) used[a.band]++;
  const open = (b: number) => used[b] < available(b);
  const nearest = (b: number) => {
    for (let d = 0; d < BANDS; d++) for (const c of [b - d, b + d]) if (c >= 1 && c <= BANDS && open(c)) return c;
    throw new Error("the bank has no words left");
  };
  if (i < OPENING.length) {
    // Stop climbing once two words in a row weren't known.
    const lastTwo = answers.slice(-2);
    if (!(lastTwo.length === 2 && lastTwo.every((a) => a.outcome !== 0))) return nearest(OPENING[i]);
  }
  if (i % 4 === 3) return nearest(1 + Math.floor(seeded(seed, `spread${i}`) * BANDS));
  let best = 0;
  let bestV = Infinity;
  for (let b = 1; b <= BANDS; b++) {
    if (!open(b)) continue;
    // Small seeded jitter and a cost for reuse, so one band is never drained.
    const v = model.expectedVariance(b) * (1 + 0.01 * seeded(seed, `${i}:${b}`) + 0.01 * used[b]);
    if (v < bestV) [best, bestV] = [b, v];
  }
  return best || nearest(1);
}

export function isDone(mode: ModeSlug, answers: readonly Answer[], model = new Model(answers)): boolean {
  const n = answers.length;
  if (n >= modeBySlug(mode)!.length) return true;
  if (mode !== "adaptive" || n === 0 || n % (2 * BLOCK) !== 0) return false;
  const { size, low, high } = model.estimate();
  return (high - low) / 2 <= Math.max(STOP.words, STOP.relative * size);
}
