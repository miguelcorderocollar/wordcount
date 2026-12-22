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
