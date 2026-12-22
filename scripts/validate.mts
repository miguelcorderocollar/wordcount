/**
 * Validates content/words. With --write, also bundles the bank for the app
 * into lib/generated/bank.json. Exits 1 on any problem; CI runs it.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BANDS } from "../lib/model";
import { checkBank, parseWordList } from "../lib/rules";
import { bandOf } from "../lib/schema";

const root = join(import.meta.dirname, "..");
const dir = join(root, "content/words");
const list = parseWordList(readFileSync(join(root, "content/wordlist/lemmas.tsv"), "utf8"));
const raw: unknown[] = [];
const errors: string[] = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const m = /^band-(\d\d)\.json$/.exec(file);
  const items = JSON.parse(readFileSync(join(dir, file), "utf8")) as { lemma: string; rank: number }[];
  if (!m) errors.push(`${file}: unexpected file name`);
  else for (const w of items) if (bandOf(w.rank) !== Number(m[1])) errors.push(`${w.lemma}: is in ${file} but belongs to band ${bandOf(w.rank)}`);
  if (items.some((w, i) => i > 0 && w.rank <= items[i - 1].rank)) errors.push(`${file}: not sorted by rank`);
  raw.push(...items);
}
const result = checkBank(raw, list);
errors.push(...result.errors);

const perBand = Array.from({ length: BANDS }, (_, i) => result.words.filter((w) => bandOf(w.rank) === i + 1).length);
console.log(`${result.words.length} words, ${Math.min(...perBand)}-${Math.max(...perBand)} per band`);
if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  console.error(`${errors.length} problem(s)`);
  process.exit(1);
}
if (process.argv.includes("--write")) {
  const out = join(root, "lib/generated");
  mkdirSync(out, { recursive: true });
  // Only what the app needs: the grounding synset stays in the source files.
  const app = result.words.map(({ lemma, pos, rank, definition, context, example, distractors, rev }) => ({ lemma, pos, rank, definition, context, example, distractors, rev }));
  writeFileSync(join(out, "bank.json"), JSON.stringify(app));
}
