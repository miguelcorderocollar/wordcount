"use client";

import { useState } from "react";
import { BANDS } from "@/lib/model";
import { curveSentence, dropBand, fmt } from "@/lib/present";

const pct = (k: number) => Math.round(k * 100);
const range = (i: number) => `${fmt(i * 1000 + 1)} to ${fmt((i + 1) * 1000)}`;

/** One bar per 1,000 words, always every band, so charts from different people compare. */
export function BandChart({ curve, asked, subject }: { curve: readonly number[]; asked: ReadonlySet<number>; subject: "you" | "they" }) {
  const [on, setOn] = useState(-1);
  const drop = dropBand(curve);
  const move = (i: number) => setOn(Math.max(0, Math.min(BANDS - 1, i)));
  const sentence = curveSentence(curve);
  return (
    <>
      <p className="bands-readout" aria-live="polite">
        {on >= 0 ? `Words ${range(on)}: ${subject} know ${pct(curve[on])}%` : subject === "you" ? sentence : sentence.replaceAll("You know", "They know").replace("you know", "they know")}
      </p>
      <div className="bands">
        <div
          className="bands-plot"
          role="group"
          tabIndex={0}
          aria-label="Share of words known in each group of 1,000, from the most common to the rarest. Use the arrow keys, or the table below."
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            move(Math.floor(((e.clientX - r.left) / r.width) * BANDS));
          }}
          onPointerLeave={() => setOn(-1)}
          onBlur={() => setOn(-1)}
          onKeyDown={(e) => {
            const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (d) {
              e.preventDefault();
              move(on + d);
            }
          }}
        >
          {curve.map((k, i) => (
            <i key={i} aria-hidden="true" className={[asked.has(i + 1) ? "" : "inferred", i + 1 === drop ? "drop" : "", i === on ? "is-on" : ""].join(" ").trim()} style={{ "--k": `${k * 100}%` } as React.CSSProperties} />
          ))}
        </div>
        <div className="bands-axis" aria-hidden="true">
          <span style={{ "--x": "0%" } as React.CSSProperties}>Common</span>
          {[10, 20, 30].map((k) => (
            <span key={k} style={{ "--x": `${(k / BANDS) * 100}%` } as React.CSSProperties}>{k}k</span>
          ))}
          <span style={{ "--x": "100%" } as React.CSSProperties}>Rare, {BANDS}k</span>
        </div>
        <div className="bands-legend">
          <span><i />Known</span>
          {drop > 0 && <span><i className="dr" />First below half</span>}
          {asked.size < BANDS && <span><i className="inf" />Estimated, not asked</span>}
        </div>
      </div>
      <details className="more">
        <summary>Show as a table</summary>
        <table className="table">
          <thead><tr><th scope="col">Words by how common they are</th><th scope="col">Known</th></tr></thead>
          <tbody>
            {curve.map((k, i) => (
              <tr key={i}><td>{range(i)}</td><td>{pct(k)}%</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
