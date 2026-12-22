/**
 * Wrong options chosen by meaning. Pickers read NN.options.md and write
 * NN.picks.jsonl: {"lemma":"tailor","options":["best","second","third","spare","spare"]}
 *   tsx pipeline/bank/options.mts export <rev|all> <files>
 *   tsx pipeline/bank/options.mts check <rev|all> <NN>
 *   tsx pipeline/bank/options.mts apply <rev|all>
 *
 * Work files go to data/build/options/<rev|all>/. `apply` takes the first three options
 * of each word that aren't in banned.json ("word/option"), so a turned-down
 * option is replaced by the next spare.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DISTRACTOR_BANDS, distractorProblem } from "../../lib/rules";
import { bandOf, type Word } from "../../lib/schema";
import { ROOT, readBank, readJson, writeBank } from "./common.mts";

/** One word shouldn't turn up as a wrong option again and again. */
const MAX_USES = 12;
const [command, a, b] = process.argv.slice(2);
if (!/^(all|\d+)$/.test(a ?? "")) throw new Error("say which words: a revision number, or all");
const dir = join(ROOT, "data/build/options", a);
mkdirSync(dir, { recursive: true });
const words = readBank();
const byLemma = new Map(words.map((w) => [w.lemma, w]));

type Pick = { lemma: string; options: string[] };
const readPicks = (id: string) => readFileSync(join(dir, `${id}.picks.jsonl`), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Pick);

function problems(p: Pick): string[] {
  const w = byLemma.get(p.lemma);
  if (!w) return [`${p.lemma}: not in the bank`];
  const out = new Set(p.options).size === p.options.length ? [] : [`${p.lemma}: an option repeats`];
  if (p.options.length < 3) out.push(`${p.lemma}: fewer than 3 options`);
  for (const d of p.options) {
    const o = byLemma.get(d);
    const why = o ? distractorProblem(w, o) : `${d} isn't in the bank`;
    if (why) out.push(`${p.lemma}: ${why}`);
  }
  return out;
}

if (command === "export") {
  const todo = words.filter((w) => a === "all" || w.rev === Number(a));
  const oewn = readJson<Record<string, { senses: { synset: string; lexfile: string }[] }>>(join(ROOT, "data/build/oewn.json"));
  const topic = (w: Word) => oewn[w.lemma]?.senses.find((s) => s.synset === w.synset)?.lexfile ?? `${w.pos}.other`;
  const size = Math.ceil(todo.length / Number(b));
  for (let i = 0; i < Number(b); i++) {
    const part = todo.slice(i * size, (i + 1) * size);
    const [low, high] = [bandOf(part[0].rank) - DISTRACTOR_BANDS, bandOf(part.at(-1)!.rank) + DISTRACTOR_BANDS];
    const pool = words.filter((w) => bandOf(w.rank) >= low && bandOf(w.rank) <= high);
    const groups = [...Map.groupBy(pool, topic)].sort(([x], [y]) => (x < y ? -1 : 1));
    const text = groups.map(([t, ws]) => `## ${t}\n${ws.map((w) => `${w.lemma} [${bandOf(w.rank)}]: ${w.definition}`).join("\n")}`).join("\n");
    const id = String(i + 1).padStart(2, "0");
    writeFileSync(join(dir, `${id}.options.md`), `# Pool: word [band]: definition\n${text}\n\n# Words that need options\n${part.map((w) => `${w.lemma} [${bandOf(w.rank)}] ${w.pos}`).join("\n")}\n`);
    writeFileSync(join(dir, `${id}.todo.json`), JSON.stringify(part.map((w) => w.lemma)));
  }
  console.log(`${b} files of up to ${size} words in ${dir}`);
} else if (command === "check") {
  const picks = readPicks(b);
  const done = new Set(picks.map((p) => p.lemma));
  const errors = [...picks.flatMap(problems), ...readJson<string[]>(join(dir, `${b}.todo.json`)).filter((l) => !done.has(l)).map((l) => `${l}: missing`)];
  const used = new Map<string, number>();
  for (const p of picks) for (const d of p.options.slice(0, 3)) used.set(d, (used.get(d) ?? 0) + 1);
  for (const [d, n] of used) if (n > MAX_USES / 2) errors.push(`${d}: in the first three of ${n} words, use it for ${MAX_USES / 2} at most`);
  console.log(errors.length ? errors.join("\n") : `OK: ${picks.length} words`);
  process.exit(errors.length ? 1 : 0);
} else if (command === "apply") {
  const picks = new Map(readdirSync(dir).filter((f) => f.endsWith(".picks.jsonl")).sort().flatMap((f) => readPicks(f.slice(0, 2))).map((p) => [p.lemma, p]));
  const bannedFile = join(dir, "banned.json");
  const banned = new Set(existsSync(bannedFile) ? readJson<string[]>(bannedFile) : []);
  const used = new Map<string, number>();
  const short: string[] = [];
  const next = words.map((w) => {
    const p = picks.get(w.lemma);
    const distractors = p ? p.options.filter((d) => !banned.has(`${w.lemma}/${d}`) && !banned.has(`${d}/${w.lemma}`)).slice(0, 3) : w.distractors;
    if (distractors.length < 3) short.push(w.lemma);
    for (const d of distractors) used.set(d, (used.get(d) ?? 0) + 1);
    return { ...w, distractors };
  });
  const errors = [...picks.values()].flatMap(problems);
  if (short.length) errors.push(`fewer than 3 options left: ${short.join(", ")}`);
  if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
  writeBank(next);
  const over = [...used].filter(([, n]) => n > MAX_USES);
  console.log(`${picks.size} words updated. Used more than ${MAX_USES} times: ${over.map(([l, n]) => `${l} ${n}`).join(", ") || "none"}`);
} else throw new Error("export, check or apply");
