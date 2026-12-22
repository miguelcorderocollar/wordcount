"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { decodeResult } from "@/lib/code";
import { Model } from "@/lib/model";
import { fmt, headline } from "@/lib/present";
import { loadMine } from "@/lib/store";

const never = () => () => {};

/** A way back to the newest result taken in this browser. */
export function LastResult() {
  const code = useSyncExternalStore(never, () => loadMine()[0]?.code ?? "", () => "");
  const size = useMemo(() => {
    const r = code ? decodeResult(code) : null;
    return r && headline(new Model(r.answers).estimate()).size;
  }, [code]);
  if (!size) return null;
  return (
    <Link className="practice-link" href={`/r/${code}`}>
      <b>Your last result</b>
      <span>{fmt(size)} words</span>
    </Link>
  );
}
