/**
 * Applies the checkers' findings to the bank.
 *   tsx pipeline/bank/apply.mts <rev> <workflow output json>
 *
 * Text repairs are taken if they pass the rules, banned distractors are
 * replaced, rejections leave the bank. Questions the blind test taker got
 * right with confidence, and text repairs that failed, go to <rev>/fix.md.
 */
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkWriting, neutralContext } from "../../lib/rules";
import { addRejected, list, readBank, readJson, workDir, writeBank } from "./common.mts";
import { fillDistractors } from "./distractors.mts";

type Issue = { lemma: string; problem: string; kind: string; definition?: string; context?: string; example?: string; ban?: string[]; reject?: boolean };
type Row = { id: string; kind: "check"; issues: Issue[] } | { id: string; kind: "blind"; picks: [number, number, number][] };
const SURE = 70;

const [revArg, file] = process.argv.slice(2);
const rev = Number(revArg);
const dir = workDir(rev);
const out = readJson<{ result: Row[] } | Row[]>(file);
const rows = Array.isArray(out) ? out : out.result;
const words = new Map(readBank().map((w) => [w.lemma, w]));
const bannedFile = join(dir, "banned.json");
const banned = new Set<string>(existsSync(bannedFile) ? readJson<string[]>(bannedFile) : []);
const fix = new Map<string, string>();
const touched = new Set<string>();
const count = { text: 0, banned: 0, rejected: 0, blindRight: 0, blindTotal: 0, giveaways: 0, unknown: 0 };

for (const r of rows) {
  if (r.kind !== "check") continue;
  for (const i of r.issues) {
    const w = words.get(i.lemma);
    if (!w) { count.unknown++; continue; }
    if (i.reject) {
      words.delete(i.lemma);
      addRejected([{ lemma: i.lemma, rev, reason: i.problem }]);
      count.rejected++;
      continue;
    }
    for (const d of i.ban ?? []) if (w.distractors.includes(d)) { banned.add(`${i.lemma}/${d}`); count.banned++; }
    const next = { ...w, definition: i.definition?.trim() || w.definition, context: neutralContext(w.lemma, w.pos) ?? (i.context?.trim() || w.context), example: i.example?.trim() || w.example };
    if (next.definition === w.definition && next.context === w.context && next.example === w.example) {
      if (!i.ban?.length) fix.set(i.lemma, i.problem);
      continue;
    }
    const errors = checkWriting(next, list);
    if (errors.length) fix.set(i.lemma, `${i.problem} The suggested repair broke a rule: ${errors.join("; ")}`);
    else { words.set(i.lemma, next); touched.add(i.lemma); count.text++; }
  }
}
for (const r of rows) {
  if (r.kind !== "blind") continue;
  const key = readJson<{ lemma: string; right: number }[]>(join(dir, `${r.id}.blind-key.json`));
  for (const [n, option, sure] of r.picks) {
    const k = key[n - 1];
    if (!k) continue;
    count.blindTotal++;
    if (option !== k.right) continue;
    count.blindRight++;
    if (sure >= SURE && words.has(k.lemma) && !touched.has(k.lemma)) {
      count.giveaways++;
      fix.set(k.lemma, [fix.get(k.lemma), `The context gives the meaning away: a tester who couldn't see the word still found it (${sure}% sure).`].filter(Boolean).join(" "));
    }
  }
}
writeFileSync(bannedFile, JSON.stringify([...banned]));
const done = fillDistractors([...words.values()], banned);
writeBank(done);
writeFileSync(join(dir, "fix.md"), [...fix].filter(([l]) => words.has(l)).map(([l, why]) => {
  const w = done.find((x) => x.lemma === l)!;
  return `## ${l} (${w.pos})\nproblem: ${why}\ndefinition: ${w.definition}\ncontext: ${w.context}\nexample: ${w.example}\nother options: ${w.distractors.map((d) => words.get(d)?.definition).join(" | ")}`;
}).join("\n") + "\n");
console.log(JSON.stringify(count), `blind score ${Math.round((100 * count.blindRight) / Math.max(1, count.blindTotal))}% (25% is chance)`, `${fix.size} left in fix.md`);
