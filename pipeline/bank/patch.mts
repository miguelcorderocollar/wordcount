/** Applies a fixer's file (JSON lines: lemma plus the fields to change, or reject): tsx pipeline/bank/patch.mts <rev> <file.jsonl> */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { checkWriting, neutralContext } from "../../lib/rules";
import { addRejected, list, readBank, readJson, workDir, writeBank } from "./common.mts";
import { fillDistractors } from "./distractors.mts";

const [rev, file] = process.argv.slice(2);
const bannedFile = join(workDir(Number(rev)), "banned.json");
const words = new Map(readBank().map((w) => [w.lemma, w]));
const problems: string[] = [];
let changed = 0;
for (const line of readFileSync(file, "utf8").trim().split("\n")) {
  const d = JSON.parse(line) as { lemma: string; reject?: string; definition?: string; context?: string; example?: string };
  const w = words.get(d.lemma);
  if (!w) { problems.push(`${d.lemma}: not in the bank`); continue; }
  if (d.reject) { words.delete(d.lemma); addRejected([{ lemma: d.lemma, rev: Number(rev), reason: d.reject }]); continue; }
  const next = { ...w, definition: d.definition ?? w.definition, example: d.example ?? w.example, context: neutralContext(w.lemma, w.pos) ?? d.context ?? w.context };
  const errors = checkWriting(next, list);
  if (errors.length) problems.push(`${d.lemma}: ${errors.join("; ")}`);
  else { words.set(d.lemma, next); changed++; }
}
if (problems.length) { console.log(problems.join("\n")); process.exit(1); }
writeBank(fillDistractors([...words.values()], new Set(existsSync(bannedFile) ? readJson<string[]>(bannedFile) : [])));
console.log(`OK: ${changed} changed`);
