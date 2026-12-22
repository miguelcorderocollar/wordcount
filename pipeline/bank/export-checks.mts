/**
 * Writes the checkers' files for one revision: NN.check.md (with the answers)
 * and NN.blind.md (the word blanked out, so only a giveaway leads to the answer).
 *   tsx pipeline/bank/export-checks.mts <rev> <files>
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { Bank } from "../../lib/bank";
import { bandOf, type Word } from "../../lib/schema";
import { readBank, workDir } from "./common.mts";

export function exportChecks(words: readonly Word[], rev: number, files: number): void {
  const dir = workDir(rev);
  const bank = new Bank(words);
  const todo = words.filter((w) => w.rev === rev).sort((a, b) => a.rank - b.rank);
  const size = Math.ceil(todo.length / files);
  for (let i = 0; i < files; i++) {
    const part = todo.slice(i * size, (i + 1) * size);
    const id = String(i + 1).padStart(2, "0");
    const check = part.map((w) => {
      const others = w.distractors.map((d) => bank.get(d)!);
      return `## ${w.lemma} (${w.pos}, band ${bandOf(w.rank)})\ndefinition: ${w.definition}\ncontext: ${w.context}\nexample: ${w.example}\n${others.map((o) => `- ${o.lemma}: ${o.definition}`).join("\n")}`;
    });
    const questions = part.map((w) => bank.question(w, "meaning", 99));
    const blind = questions.map((q, n) => {
      const masked = q.word.context.replace(new RegExp(`\\b${q.word.lemma.replace(/[ey]$/, "")}[a-z]*`, "gi"), "_____");
      return `${n + 1}. ${masked}  (${q.word.pos})\n${q.options.map((o, k) => `   ${k + 1}) ${o.definition}`).join("\n")}`;
    });
    writeFileSync(join(dir, `${id}.check.md`), check.join("\n") + "\n");
    writeFileSync(join(dir, `${id}.blind.md`), blind.join("\n") + "\n");
    writeFileSync(join(dir, `${id}.blind-key.json`), JSON.stringify(questions.map((q) => ({ lemma: q.word.lemma, right: q.right + 1 }))));
  }
  console.log(`${files} check files of up to ${size} words in ${dir}`);
}

if (process.argv[1]?.endsWith("export-checks.mts")) exportChecks(readBank(), Number(process.argv[2]), Number(process.argv[3]));
