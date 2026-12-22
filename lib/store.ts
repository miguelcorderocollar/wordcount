import { BANDS, type Answer } from "./model";
import { newPractice, type PracticeState } from "./practice";

/** Everything the app remembers, in this browser only. Storage can be blocked or full: never let that break the app. */
const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export function loadPractice(): PracticeState | null {
  const s = read("wc:practice") as PracticeState | null;
  const ok = s?.v === 1 && Number.isFinite(s.rating) && Number.isFinite(s.answered) && Array.isArray(s.recent) && s.missed && typeof s.missed === "object";
  return ok ? s : null;
}
export const savePractice = (s: PracticeState) => write("wc:practice", s);
export const practiceOrNew = (rating?: number) => loadPractice() ?? newPractice(rating);

/** Results taken in this browser, newest first; `vs` is the friend's code when it was a challenge. */
export type Mine = { code: string; vs?: string };
export const loadMine = (): Mine[] => {
  const m = read("wc:results");
  return Array.isArray(m) ? m.filter((x): x is Mine => typeof x?.code === "string") : [];
};
export const saveMine = (m: Mine) => write("wc:results", [m, ...loadMine().filter((x) => x.code !== m.code)].slice(0, 20));

/** A test in progress, so a closed tab or a reload doesn't lose it. `key` is the mode, or the friend's code in a challenge. */
export type Unfinished = { v: 1; key: string; rev: number; seed: number; answers: Answer[]; at: number };
const KEEP_FOR = 3 * 60 * 60 * 1000;
export function loadUnfinished(key: string, now = Date.now()): Unfinished | null {
  const u = read("wc:unfinished") as Unfinished | null;
  const ok =
    u?.v === 1 && u.key === key && now - u.at < KEEP_FOR && Number.isInteger(u.seed) && Number.isInteger(u.rev) && Array.isArray(u.answers) && u.answers.length > 0 &&
    u.answers.every((a) => Number.isInteger(a?.band) && a.band >= 1 && a.band <= BANDS && [0, 1, 2].includes(a.outcome));
  return ok ? u : null;
}
export const saveUnfinished = (u: Omit<Unfinished, "v" | "at">) => write("wc:unfinished", { v: 1, at: Date.now(), ...u });
export const clearUnfinished = () => write("wc:unfinished", null);
