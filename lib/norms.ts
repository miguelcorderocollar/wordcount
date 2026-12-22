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

/** Words known among the 5,000 most frequent, by CEFR level: Milton (2010), XK_LEX English test. */
export const LEVELS: readonly { level: Level; name: string; from: number; to: number }[] = [
  { level: "A1", name: "Beginner", from: 0, to: 1500 },
  { level: "A2", name: "Elementary", from: 1500, to: 2500 },
  { level: "B1", name: "Intermediate", from: 2750, to: 3250 },
  { level: "B2", name: "Upper intermediate", from: 3250, to: 3750 },
  { level: "C1", name: "Advanced", from: 3750, to: 4500 },
  { level: "C2", name: "Proficient", from: 4500, to: 5000 },
];

/** Milton leaves 2,500 to 2,750 open; we count it as A2, so a level is never given too early. */
export const levelFor = (first5k: number) => LEVELS.findLast((l) => first5k >= l.from)!;
