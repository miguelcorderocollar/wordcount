/** A writer runs this on its own file until it passes: tsx pipeline/bank/check-draft.mts <rev> <batch> */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { checkWriting, neutralContext } from "../../lib/rules";
import { wordSchema } from "../../lib/schema";
import { list, workDir } from "./common.mts";

const [rev, batch] = process.argv.slice(2);
const base = join(workDir(Number(rev)), batch.padStart(2, "0"));
const input = readFileSync(`${base}.in.md`, "utf8");
const wanted = new Set([...input.matchAll(/^## ([a-z]+)/gm)].map((m) => m[1]));
const draft = wordSchema.omit({ distractors: true, rank: true, rev: true });
const problems: string[] = [];
const seen = new Set<string>();
let rejected = 0;
readFileSync(`${base}.out.jsonl`, "utf8").trim().split("\n").forEach((line, i) => {
  let d;
  try {
    d = JSON.parse(line);
  } catch {
    return problems.push(`line ${i + 1}: not valid JSON`);
  }
  if (!wanted.has(d.lemma)) return problems.push(`${d.lemma}: not in the input`);
  if (seen.has(d.lemma)) problems.push(`${d.lemma}: twice`);
  seen.add(d.lemma);
  if (d.reject) return rejected++;
  if (neutralContext(d.lemma, d.pos)) d.context = neutralContext(d.lemma, d.pos);
  const p = draft.safeParse(d);
  if (!p.success) return problems.push(`${d.lemma}: ${p.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`);
  if (!input.includes(d.synset)) problems.push(`${d.lemma}: synset isn't in the input`);
  for (const e of checkWriting({ ...p.data, rank: list.get(d.lemma)!.rank, rev: 1 }, list)) problems.push(`${d.lemma}: ${e}`);
});
for (const w of wanted) if (!seen.has(w)) problems.push(`${w}: missing`);
console.log(problems.length ? problems.join("\n") : `OK: ${seen.size - rejected} written, ${rejected} rejected`);
process.exit(problems.length ? 1 : 0);
