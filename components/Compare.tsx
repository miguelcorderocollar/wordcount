import { fmt } from "@/lib/present";

export type CompareRow = { name: string; value: number; low?: number; high?: number; label?: string; you?: boolean };

/** Groups on one scale from 0 to `max`, sorted by value, with you in place. */
export function Compare({ rows, max }: { rows: CompareRow[]; max: number }) {
  const at = (n: number) => `${Math.min(100, (n / max) * 100)}%`;
  return (
    <ul className="compare">
      {[...rows].sort((a, b) => a.value - b.value).map((r) => (
        <li key={r.name} className={r.you ? "you" : undefined}>
          <span>{r.name}</span>
          <span className="rail" aria-hidden="true">
            {r.low !== undefined && r.high !== undefined && <span className="range" style={{ left: at(r.low), width: `${((r.high - r.low) / max) * 100}%` }} />}
            {(!r.label || r.you) && <span className="dot" style={{ left: at(r.value) }} />}
          </span>
          <span className="val">{r.label ?? fmt(r.value)}</span>
        </li>
      ))}
    </ul>
  );
}
