/**
 * Simulated test takers: how close does each test length get, and does the
 * 90% range hold? Prints the table used in docs/method.md.
 *
 * To avoid marking our own homework, the simulated people don't follow the
 * scoring model exactly: every word has its own difficulty on top of its band
 * and there are flatter and steeper people.
 */
import { BANDS, DONT_KNOW, LIST_SIZE, Model, RIGHT, WRONG, type Answer, type Outcome } from "../lib/model";
import { isDone, MODES, nextBand } from "../lib/plan";

const people = Number(process.argv[2] ?? 60);
let state = 12345 + Number(process.argv[3] ?? 0);
const rnd = () => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 0x1_0000_0000;
};
const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

/** Optional second argument: only this true size, so sizes can run in parallel. */
const TARGETS = process.argv[3] ? [Number(process.argv[3])] : [1500, 4000, 8000, 14000, 20000, 27000, 34000, 40000];
const ITEM_SD = 0.8; // word-to-word difficulty, on the logit scale

function person(target: number) {
  const slope = (target < 6000 ? 1 : target < 15000 ? 3 : 6) * (0.7 + 0.6 * rnd());
  const k = (b: number, theta: number, noise = 0) => 1 / (1 + Math.exp((b - 0.5 - theta) / slope - noise));
  let lo = -20;
  let hi = 90;
  const size = (th: number) => Array.from({ length: BANDS }, (_, i) => 1000 * k(i + 1, th)).reduce((a, b) => a + b);
  while (hi - lo > 0.01) {
    const mid = (lo + hi) / 2;
    if (size(mid) < target) lo = mid;
    else hi = mid;
  }
  const guess = rnd();
  return (band: number): Outcome => {
    if (rnd() < k(band, lo, ITEM_SD * normal())) return rnd() < 0.03 ? WRONG : RIGHT;
    if (rnd() >= guess) return DONT_KNOW;
    return rnd() < 0.25 ? RIGHT : WRONG;
  };
}

const header = !process.argv[3];
if (header) console.log(`${people} simulated people per cell; error = median |estimate - truth|\n`);
if (header) console.log("| True size | " + MODES.map((m) => `${m.name}: error, range, in range`).join(" | ") + " | Adaptive length |");
if (header) console.log("| ---: |" + MODES.map(() => " --- |").join("") + " ---: |");
const median = (xs: number[]) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const cover: Record<string, number[]> = {};
for (const target of TARGETS) {
  const cells: string[] = [];
  let length = 0;
  for (const mode of MODES) {
    const err: number[] = [];
    const half: number[] = [];
    const len: number[] = [];
    let inside = 0;
    for (let p = 0; p < people; p++) {
      const answer = person(target);
      const answers: Answer[] = [];
      const model = new Model();
      const seed = Math.floor(rnd() * 2 ** 32);
      while (!isDone(mode.slug, answers, model)) {
        const band = nextBand(answers, seed, () => 40, model);
        const a = { band, outcome: answer(band) };
        answers.push(a);
        model.add(a);
      }
      const e = model.estimate();
      err.push(Math.abs(e.size - target));
      half.push((e.high - e.low) / 2);
      len.push(answers.length);
      if (e.low <= target && target <= e.high) inside++;
    }
    (cover[mode.slug] ??= []).push(inside / people);
    cells.push(`${Math.round(median(err) / 50) * 50}, ±${Math.round(median(half) / 50) * 50}, ${Math.round((100 * inside) / people)}%`);
    if (mode.slug === "adaptive") length = median(len);
  }
  console.log(`| ${target.toLocaleString("en")} | ${cells.join(" | ")} | ${length} |`);
}
if (header) console.log("\nin range overall:", Object.entries(cover).map(([m, xs]) => `${m} ${Math.round((100 * xs.reduce((a, b) => a + b)) / xs.length)}%`).join(", "), `(list size ${LIST_SIZE})`);
