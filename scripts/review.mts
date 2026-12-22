/**
 * Writes review/index.html: a random sample of the bank to spot-check, with
 * the questions as people see them. Open it in a browser, tick what is wrong
 * and copy the list.
 *   pnpm review [words per band, default 4] [rev]
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Bank } from "../lib/bank";
import { seededOrder } from "../lib/rng";
import { bandOf, type Word } from "../lib/schema";

const root = join(import.meta.dirname, "..");
const perBand = Number(process.argv[2] ?? 4);
const rev = process.argv[3] ? Number(process.argv[3]) : undefined;
const dir = join(root, "content/words");
const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
const words = files.flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Word[]);
const bank = new Bank(words);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const seed = Date.now() % 1e9;

const bands = Map.groupBy(words.filter((w) => !rev || w.rev === rev), (w) => bandOf(w.rank));
const sections = [...bands].map(([band, all]) => {
  const items = seededOrder(all, seed, (w) => w.lemma).slice(0, perBand).sort((a, b) => a.rank - b.rank);
  return `<h2>${band}k</h2>` + items.map((w) => {
    const q = bank.question(w, "meaning", seed);
    const options = q.options.map((o, i) => `<li${i === q.right ? ' class="right"' : ""}>${esc(o.definition)} <i>${esc(o.lemma)}</i></li>`).join("");
    return `<article><label><input type="checkbox" value="${esc(w.lemma)}"> <b>${esc(w.lemma)}</b> <small>${w.pos}, ${w.cefr}, number ${w.rank}</small></label><p>${esc(w.context)}</p><ol>${options}</ol><p class="ex">${esc(w.example)}</p></article>`;
  }).join("");
});
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Wordcount: check the words</title>
<style>:root{color-scheme:light dark}body{font:17px/1.5 system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:1rem 1rem 6rem}article{border-top:1px solid #8886;padding:.75rem 0}label{font-size:1.25rem;cursor:pointer}input{width:1.1rem;height:1.1rem}p{margin:.25rem 0}ol{margin:.4rem 0;padding-left:1.5rem}i,small,.ex{opacity:.65}.right{font-weight:700}article:has(:checked){background:#ff4d6a22}footer{position:fixed;inset:auto 0 0;padding:.75rem 1rem;background:Canvas;border-top:1px solid #8886;text-align:center}button{font:inherit;padding:.4rem 1rem}</style>
<h1>Check the words</h1><p>A random sample: ${perBand} words per band out of ${words.length}. The right meaning is bold. Tick a word if its meaning is wrong, another answer also fits, or you'd not want it in the test. Then copy the list and paste it to the agent.</p>
${sections.join("")}<footer><button>Copy ticked words (<span>0</span>)</button></footer>
<script>const t=()=>[...document.querySelectorAll(":checked")].map(x=>x.value);document.onchange=()=>document.querySelector("span").textContent=t().length;document.querySelector("button").onclick=()=>navigator.clipboard.writeText(t().join(", "))</script></html>`;
mkdirSync(join(root, "review"), { recursive: true });
const out = join(root, "review/index.html");
writeFileSync(out, html);
console.log(out);
