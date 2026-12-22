import { hash } from "./rng";
import { bandOf, wordSchema, type Word } from "./schema";

/** One row of content/wordlist/lemmas.tsv. */
export type ListEntry = { rank: number; pos: string[]; status: string };
export type WordList = Map<string, ListEntry>;

export function parseWordList(tsv: string): WordList {
  const out: WordList = new Map();
  for (const line of tsv.trim().split("\n").slice(1)) {
    const [rank, lemma, , , pos, status] = line.split("\t");
    out.set(lemma, { rank: Number(rank), pos: pos.split(","), status });
  }
  return out;
}

const SUFFIXES = /(?:iveness|fulness|ousness|ically|ation|ition|ness|less|ment|able|ible|ical|ally|ship|hood|tion|sion|ity|ism|ist|ive|ous|ful|ify|ise|ize|ing|ied|ies|ier|ial|ian|ant|ent|ate|ary|ery|ory|ily|al|ic|ly|er|or|ed|en|es|s|y|e)$/;

/** Rough root: suffixes off, final y/i and doubled consonants levelled. At least 4 letters stay. */
export function root(word: string): string {
  let w = word.toLowerCase();
  for (let i = 0; i < 3; i++) {
    const next = w.replace(SUFFIXES, "");
    if (next === w || next.length < 4) break;
    w = next;
  }
  return w.replace(/i$/, "y").replace(/([^aeiou])\1$/, "$1");
}

export const tokens = (text: string) => text.toLowerCase().match(/[a-z]+/g) ?? [];

/** Words in `text` that share the target's root ("husky" for "huskiness"). */
export function sharedRoots(lemma: string, text: string): string[] {
  const r = root(lemma);
  return tokens(text).filter((t) => {
    if (t === lemma) return true;
    if (t.length < 4 || r.length < 4) return false;
    const u = root(t);
    return u === r || (r.length >= 5 && t.startsWith(r)) || (u.length >= 5 && lemma.startsWith(u));
  });
}

/** Does the sentence contain the word (or a regular inflection of it)? */
export function usesWord(lemma: string, sentence: string): boolean {
  const stem = lemma.replace(/[ey]$/, "");
  return tokens(sentence).some((t) => t === lemma || (t.startsWith(stem) && t.length <= lemma.length + 4));
}

/** Rank of a token as a lemma, trying the regular endings; undefined when unknown (irregular, function word). */
export function rankOf(token: string, list: WordList): number | undefined {
  const tries = [token];
  for (const [suffix, repl] of [["ies", "y"], ["ied", "y"], ["es", ""], ["es", "e"], ["s", ""], ["ed", ""], ["ed", "e"], ["ing", ""], ["ing", "e"], ["er", ""], ["est", ""]]) {
    if (token.endsWith(suffix)) tries.push(token.slice(0, -suffix.length) + repl);
  }
  for (const t of [...tries]) if (/([^aeiou])\1$/.test(t)) tries.push(t.slice(0, -1));
  const ranks = tries.map((t) => list.get(t)?.rank).filter((r) => r !== undefined);
  return ranks.length ? Math.min(...ranks) : undefined;
}

/** Definition words that are too rare: rarer than the target, or past the 9,000 most common. */
export function hardWords(word: Pick<Word, "definition" | "rank">, list: WordList): string[] {
  const limit = Math.min(9000, Math.max(3000, word.rank));
  return tokens(word.definition).filter((t) => (rankOf(t, list) ?? 0) > limit);
}

export const DISTRACTOR_BANDS = 8;

/**
 * Contexts for nouns and adjectives come from fixed frames. In the pilot a
 * tester who couldn't see the word got 86% right from hand-written contexts
 * (25% is chance), so the sentence now shows how the word is used and no more.
 */
const FRAMES = {
  noun: ["They talked about the _.", "She told me about the _.", "I asked about the _.", "He remembered the _."],
  adj: ["They said it was _.", "It seemed _ to me.", "I thought it was _.", "She called it _."],
} as const;
export function neutralContext(lemma: string, pos: Word["pos"]): string | undefined {
  if (pos !== "noun" && pos !== "adj") return undefined;
  return FRAMES[pos][hash(3, lemma) % 4].replace("_", lemma);
}

/** Every rule a word must pass on its own, without distractors. */
export function checkWriting(w: Omit<Word, "distractors">, list: WordList): string[] {
  const errors: string[] = [];
  const entry = list.get(w.lemma);
  if (!entry) return ["not in the word list"];
  if (entry.status !== "test") errors.push("count-only word, can't be tested");
  if (entry.rank !== w.rank) errors.push(`rank ${w.rank} should be ${entry.rank}`);
  if (!entry.pos.includes(w.pos)) errors.push(`${w.pos} isn't one of its parts of speech (${entry.pos})`);
  const shared = sharedRoots(w.lemma, w.definition);
  if (shared.length) errors.push(`definition gives the word away: ${shared.join(", ")}`);
  const hard = hardWords(w, list);
  if (hard.length) errors.push(`definition uses words harder than allowed: ${hard.join(", ")}`);
  const frame = neutralContext(w.lemma, w.pos);
  if (frame && w.context !== frame) errors.push(`context should be "${frame}"`);
  if (!usesWord(w.lemma, w.context)) errors.push("context doesn't use the word");
  if (!usesWord(w.lemma, w.example)) errors.push("example doesn't use the word");
  if (w.pos === "verb" && !w.definition.startsWith("to ")) errors.push('verb definitions start with "to "');
  if (w.pos !== "verb" && w.definition.startsWith("to ")) errors.push('only verb definitions start with "to "');
  if (w.pos === "noun" && !/^(a|an|the|one|either|any) /.test(w.definition)) errors.push("noun definitions start with a, an, the, one, either or any");
  if (/[^\x20-\x7e]/.test(w.definition + w.context + w.example)) errors.push("use plain ASCII punctuation");
  return errors;
}

/** Why `o` can't be a wrong option for `w`, or null. Whether it is close enough, but not also right, is for people and agents to judge. */
export function distractorProblem(w: Word, o: Word): string | null {
  if (o.lemma === w.lemma) return `${o.lemma} is the word itself`;
  if (o.pos !== w.pos) return `distractor ${o.lemma} is a ${o.pos}`;
  if (o.synset === w.synset) return `distractor ${o.lemma} means the same`;
  const gap = Math.abs(bandOf(o.rank) - bandOf(w.rank));
  if (gap > DISTRACTOR_BANDS) return `distractor ${o.lemma} is ${gap} bands away`;
  if (root(o.lemma) === root(w.lemma)) return `distractor ${o.lemma} has the same root`;
  if (sharedRoots(w.lemma, o.definition).length) return `the definition of ${o.lemma} contains the word's root`;
  return null;
}

/** Validate the whole bank. Returns "lemma: problem" lines. */
export function checkBank(raw: unknown[], list: WordList): { words: Word[]; errors: string[] } {
  const errors: string[] = [];
  const words: Word[] = [];
  for (const r of raw) {
    const p = wordSchema.safeParse(r);
    if (p.success) words.push(p.data);
    else errors.push(`${(r as { lemma?: string }).lemma ?? "?"}: ${p.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }
  const byLemma = new Map(words.map((w) => [w.lemma, w]));
  if (byLemma.size !== words.length) errors.push("the bank has duplicate lemmas");
  const definitions = new Map<string, string>();
  for (const w of words) {
    const fail = (m: string) => errors.push(`${w.lemma}: ${m}`);
    checkWriting(w, list).forEach(fail);
    const twin = definitions.get(w.definition);
    if (twin) fail(`same definition as ${twin}`);
    definitions.set(w.definition, w.lemma);
    if (new Set([w.lemma, ...w.distractors]).size !== 4) fail("distractors repeat");
    for (const d of w.distractors) {
      const o = byLemma.get(d);
      if (!o) fail(`distractor ${d} isn't in the bank`);
      else {
        const why = distractorProblem(w, o);
        if (why) fail(why);
      }
    }
  }
  return { words, errors };
}
