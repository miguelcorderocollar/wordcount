/**
 * Picks the next words for the bank and writes one input file per writer.
 *   tsx pipeline/bank/prepare.mts <rev> <target words per band> <batches>
 *
 * Words are drawn at random within each band (fixed order per word), never
 * hand-picked: the test assumes a band's words represent that band.
 */
import { createReadStream, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";
import { join } from "node:path";
import { BANDS } from "../../lib/model";
import { seededOrder } from "../../lib/rng";
import { bandOf } from "../../lib/schema";
import { list, readBank, readJson, readRejected, ROOT, workDir } from "./common.mts";

const [rev, target, batches] = process.argv.slice(2).map(Number);
const taken = new Set([...readBank().map((w) => w.lemma), ...readRejected().map((r) => r.lemma)]);
const have = new Array<number>(BANDS + 1).fill(0);
for (const w of readBank()) have[bandOf(w.rank)]++;

const names = new Set<string>();
const { readFileSync } = await import("node:fs");
for (const l of readFileSync(join(ROOT, "content/wordlist/lemmas.tsv"), "utf8").split("\n")) if (l.endsWith("\tname")) names.add(l.split("\t")[1]);

const picked: { lemma: string; rank: number }[] = [];
for (let b = 1; b <= BANDS; b++) {
  const pool = [...list].filter(([l, e]) => e.status === "test" && bandOf(e.rank) === b && !taken.has(l)).map(([lemma, e]) => ({ lemma, rank: e.rank }));
  picked.push(...seededOrder(pool, 2026, (w) => w.lemma).slice(0, Math.max(0, target - have[b])));
}

type Oewn = Record<string, { senses: { pos: string; synset: string; def: string }[] }>;
const oewn = readJson<Oewn>(join(ROOT, "data/build/oewn.json"));
const want = new Set(picked.map((p) => p.lemma));
const wikt = new Map<string, string[]>();
const skip = new Set(["obsolete", "archaic", "form-of", "alt-of"]);
for await (const line of createInterface({ input: createReadStream(join(ROOT, "data/build/wikt.jsonl.gz")).pipe(createGunzip()) })) {
  const w = /^\{"w": "([a-z]+)"/.exec(line)?.[1];
  if (!w || !want.has(w)) continue;
  const d = JSON.parse(line) as { p: string; s: { g: string; t: string[] }[] };
  const out = wikt.get(w) ?? [];
  for (const s of d.s.filter((s) => !s.t.some((t) => skip.has(t))).slice(0, 3)) {
    const tags = s.t.filter((t) => !/countable|transitive|comparable/.test(t));
    out.push(`${d.p}${tags.length ? ` [${tags.join(",")}]` : ""}: ${s.g.slice(0, 160)}`);
  }
  wikt.set(w, out);
}

const dir = workDir(rev);
const size = Math.ceil(picked.length / batches);
for (let i = 0; i < batches; i++) {
  const text = picked.slice(i * size, (i + 1) * size).map(({ lemma, rank }) => {
    const senses = oewn[lemma].senses.slice(0, 6).map((s) => `  W ${s.synset} ${s.pos}: ${s.def}`);
    return [`## ${lemma} (band ${bandOf(rank)}${names.has(lemma) ? ", also a proper name" : ""})`, ...senses, ...(wikt.get(lemma) ?? []).slice(0, 6).map((g) => `  K ${g}`)].join("\n");
  });
  writeFileSync(join(dir, `${String(i + 1).padStart(2, "0")}.in.md`), text.join("\n") + "\n");
}
console.log(`${picked.length} words in ${batches} batches of up to ${size}: ${dir}`);
