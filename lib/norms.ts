/**
 * Reference groups. Every number here is sourced; docs/method.md explains how
 * the native figures were moved onto our 43,000-word list.
 */

/**
 * Native speakers, words known on our list: 5th percentile, median, 95th.
 * From Brysbaert et al. (2016), Table 4, for a 61,800-lemma list: 27,100 /
 * 42,000 / 51,700 at age 20 and 35,100 / 48,200 / 56,400 at age 60. Rescaled
 * with the word-by-word data by age of Brysbaert et al. (2019).
 */
export const NATIVES = [
  { name: "Native, age 20", low: 21300, mid: 31200, high: 37200 },
  { name: "Native, age 60", low: 27800, mid: 36100, high: 40500 },
] as const;

export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

/**
 * Learners by CEFR level. `from` is where the level starts for the label;
 * `low`-`high` is what the studies found.
 *
 * A1 to B1: Meara & Milton (2003), in Milton (2010), Table 5. Their test covers
 * the 5,000 most common words, nearly all that learners at these levels know.
 * B1's top and B2 to C2: median sizes by IELTS band from testyourvocab.com
 * (46,877 learners), with IELTS's own mapping of bands to the CEFR (7 to 8 is
 * C1, 8.5 and up is C2).
 */
export const LEVELS: readonly { level: Level; name: string; from: number; low: number; high: number }[] = [
  { level: "A1", name: "Beginner", from: 0, low: 0, high: 1500 },
  { level: "A2", name: "Elementary", from: 1500, low: 1500, high: 2500 },
  { level: "B1", name: "Intermediate", from: 2750, low: 2750, high: 5500 },
  { level: "B2", name: "Upper intermediate", from: 6000, low: 6000, high: 7400 },
  { level: "C1", name: "Advanced", from: 8400, low: 8400, high: 13300 },
  { level: "C2", name: "Proficient", from: 18200, low: 18200, high: 26800 },
];

/** The highest level whose starting size you reach. In a gap between two levels you get the lower one. */
export const levelFor = (size: number) => LEVELS.findLast((l) => size >= l.from) ?? LEVELS[0];
