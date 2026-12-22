/**
 * Drafts -> bank, with distractors, plus the files for the two checkers.
 *   tsx pipeline/bank/assemble.mts <rev> <checkers>
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { neutralContext } from "../../lib/rules";
import { addRejected, list, readBank, workDir, writeBank, type Draft } from "./common.mts";
import { exportChecks } from "./export-checks.mts";
import { fillDistractors, type Entry } from "./distractors.mts";

const [rev, checkers] = process.argv.slice(2).map(Number);
const dir = workDir(rev);
const old = readBank().filter((w) => w.rev < rev);
const fresh: Entry[] = [];
const rejected: { lemma: string; rev: number; reason: string }[] = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith(".out.jsonl")).sort()) {
  for (const line of readFileSync(join(dir, f), "utf8").trim().split("\n")) {
    const d = JSON.parse(line) as Draft & { reject?: string };
    if (d.reject) rejected.push({ lemma: d.lemma, rev, reason: d.reject });
    else fresh.push({ lemma: d.lemma, pos: d.pos, rank: list.get(d.lemma)!.rank, cefr: d.cefr, definition: d.definition, context: neutralContext(d.lemma, d.pos) ?? d.context, example: d.example, synset: d.synset, rev });
  }
}
const words = fillDistractors([...old, ...fresh]).map(({ lemma, pos, rank, cefr, definition, context, example, distractors, synset, rev: r }) => ({ lemma, pos, rank, cefr, definition, context, example, distractors, synset, rev: r }));
writeBank(words);
addRejected(rejected);

console.log(`${fresh.length} new words, ${rejected.length} rejected, bank ${words.length}`);
exportChecks(words, rev, checkers);
