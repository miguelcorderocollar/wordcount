const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Check = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.6" {...stroke}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const Cross = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2.6" {...stroke}><path d="M7 7l10 10M17 7L7 17" /></svg>
);
export const Close = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

/** Streak as tally marks, grouped in fives. */
export function Tally({ n }: { n: number }) {
  const groups = Array.from({ length: Math.ceil(n / 5) }, (_, g) => Math.min(5, n - g * 5));
  const d = groups.map((k, g) => {
    const x = 3 + g * 27;
    return Array.from({ length: Math.min(k, 4) }, (_, i) => `M${x + 2 + i * 5} 3v14`).join("") + (k === 5 ? `M${x - 1} 14L${x + 20} 6` : "");
  });
  const last = groups.at(-1) ?? 0;
  const width = 3 + (groups.length - 1) * 27 + (last === 5 ? 23 : last * 5 + 1);
  return (
    <span className="tally">
      <svg viewBox={`0 0 ${width} 20`} strokeWidth="2.4" {...stroke}><path d={d.join("")} /></svg>
    </span>
  );
}
