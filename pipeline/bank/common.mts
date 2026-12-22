import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseWordList, type WordList } from "../../lib/rules";
import { bandOf, type Word } from "../../lib/schema";

export const ROOT = join(import.meta.dirname, "../..");
export const WORDS = join(ROOT, "content/words");
export const REJECTED = join(ROOT, "content/words/rejected.tsv");
export const list: WordList = parseWordList(readFileSync(join(ROOT, "content/wordlist/lemmas.tsv"), "utf8"));
export const workDir = (rev: number) => {
  const d = join(ROOT, `data/build/batches/rev${rev}`);
  mkdirSync(d, { recursive: true });
  return d;
};
export const readJson = <T,>(p: string) => JSON.parse(readFileSync(p, "utf8")) as T;

export function readBank(): Word[] {
  return readdirSync(WORDS).filter((f) => /^band-\d\d\.json$/.test(f)).sort().flatMap((f) => readJson<Word[]>(join(WORDS, f)));
}

export function writeBank(words: Word[]): void {
  const bands = new Map<number, Word[]>();
  for (const w of [...words].sort((a, b) => a.rank - b.rank)) bands.set(bandOf(w.rank), [...(bands.get(bandOf(w.rank)) ?? []), w]);
  for (const [b, ws] of bands) writeFileSync(join(WORDS, `band-${String(b).padStart(2, "0")}.json`), JSON.stringify(ws, null, 2) + "\n");
}

export type Rejection = { lemma: string; rev: number; reason: string };
export const readRejected = (): Rejection[] =>
  existsSync(REJECTED)
    ? readFileSync(REJECTED, "utf8").trim().split("\n").slice(1).map((l) => { const [lemma, rev, reason] = l.split("\t"); return { lemma, rev: Number(rev), reason }; })
    : [];
export function addRejected(more: Rejection[]): void {
  const all = new Map([...readRejected(), ...more].map((r) => [r.lemma, r]));
  writeFileSync(REJECTED, "lemma\trev\treason\n" + [...all.values()].sort((a, b) => (a.lemma < b.lemma ? -1 : 1)).map((r) => `${r.lemma}\t${r.rev}\t${r.reason.replace(/\s+/g, " ")}`).join("\n") + "\n");
}

/** What a writer hands in, one JSON object per line. */
export type Draft = Omit<Word, "distractors" | "rank" | "rev">;
