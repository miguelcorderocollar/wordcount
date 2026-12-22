"use client";

import { useEffect, useRef, useState } from "react";
import { fmt } from "@/lib/present";

/** The big number. Counts up once on your own fresh result, then the marker sweeps in. */
export function Score({ value, reveal }: { value: number; reveal: boolean }) {
  const [shown, setShown] = useState<number | null>(null);
  const [width, setWidth] = useState<number>();
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!reveal || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let t0 = 0;
    const tick = (t: number) => {
      if (!t0) {
        t0 = t;
        setWidth(el.current?.offsetWidth);
      }
      const p = Math.min(1, (t - t0) / 1200);
      setShown(p < 1 ? Math.round((value * (1 - (1 - p) ** 4)) / 10) * 10 : null);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reveal]);

  return (
    <>
      <span className="sr-only">{fmt(value)} </span>
      <span ref={el} aria-hidden="true" className={`score mark ${shown === null ? "is-drawing" : "is-waiting"}`} style={{ minWidth: width }}>
        {fmt(shown ?? value)}
      </span>
    </>
  );
}
