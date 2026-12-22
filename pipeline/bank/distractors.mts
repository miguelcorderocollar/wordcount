import { DISTRACTOR_BANDS, root, sharedRoots, tokens } from "../../lib/rules";
import { hash } from "../../lib/rng";
import { bandOf, type Word } from "../../lib/schema";
import { list } from "./common.mts";

export type Entry = Omit<Word, "distractors"> & { distractors?: string[] };

const ENDINGS = ["ness", "ment", "tion", "sion", "less", "able", "ible", "ship", "ity", "ous", "ful", "ing", "ism", "ist", "ant", "ent", "ive", "ify", "ize", "ise", "ate", "ed", "er", "or", "al", "ic", "ly"];
const ending = (w: string) => ENDINGS.find((e) => w.endsWith(e) && w.length > e.length + 2) ?? "";
const content = (d: string) => new Set(tokens(d).filter((t) => t.length > 3 && (list.get(t)?.rank ?? 0) > 400));

/** Best distractors first: same part of speech, similar band, shape and definition length, not overused. */
export function rankDistractors(w: Entry, pool: readonly Entry[], used: ReadonlyMap<string, number>, banned: ReadonlySet<string> = new Set()): Entry[] {
  const mine = content(w.definition);
  return pool
    .filter((o) => o.lemma !== w.lemma && o.pos === w.pos && o.rev <= w.rev && o.synset !== w.synset && !banned.has(`${w.lemma}/${o.lemma}`) && !banned.has(`${o.lemma}/${w.lemma}`))
    .filter((o) => Math.abs(bandOf(o.rank) - bandOf(w.rank)) <= DISTRACTOR_BANDS)
    .filter((o) => root(o.lemma) !== root(w.lemma) && !sharedRoots(w.lemma, o.definition).length && !sharedRoots(o.lemma, w.definition).length)
    .map((o) => {
      const overlap = [...content(o.definition)].filter((t) => mine.has(t)).length;
      const cost =
        Math.abs(bandOf(o.rank) - bandOf(w.rank)) +
        (ending(o.lemma) === ending(w.lemma) ? 0 : 1.5) +
        0.5 * Math.abs(tokens(o.definition).length - tokens(w.definition).length) +
        3 * overlap +
        1.5 * (used.get(o.lemma) ?? 0) +
        (hash(1, `${w.lemma}/${o.lemma}`) % 100) / 100;
      return { o, cost };
    })
    .sort((a, b) => a.cost - b.cost)
    .map((x) => x.o);
}

/**
 * Fill in every missing distractor. For new words these are only placeholders:
 * they ignore meaning, so they are easy to rule out. options.mts replaces them.
 * `banned` holds "word/distractor" pairs a checker turned down.
 */
export function fillDistractors(words: Entry[], banned: ReadonlySet<string> = new Set()): Word[] {
  const used = new Map<string, number>();
  const known = new Set(words.map((w) => w.lemma));
  for (const w of words) for (const d of w.distractors ?? []) used.set(d, (used.get(d) ?? 0) + 1);
  return words.map((w) => {
    const keep = (w.distractors ?? []).filter((d) => known.has(d) && !banned.has(`${w.lemma}/${d}`));
    for (const o of rankDistractors(w, words, used, banned)) {
      if (keep.length >= 3) break;
      if (keep.includes(o.lemma)) continue;
      keep.push(o.lemma);
      used.set(o.lemma, (used.get(o.lemma) ?? 0) + 1);
    }
    if (keep.length < 3) console.warn(`${w.lemma}: only ${keep.length} distractors`);
    return { ...w, distractors: keep.slice(0, 3) };
  });
}
