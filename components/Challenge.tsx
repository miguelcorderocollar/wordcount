"use client";

import Link from "next/link";
import { useState } from "react";
import type { ModeSlug } from "@/lib/plan";
import { fmt } from "@/lib/present";
import { Shell } from "./Shell";
import { TestRunner } from "./TestRunner";

export function Challenge({ code, mode, size, words }: { code: string; mode: ModeSlug; size: number; words: number }) {
  const [started, setStarted] = useState(false);
  if (started) return <TestRunner mode={mode} challenge={code} />;
  return (
    <Shell>
      <main className="main">
        <div className="message">
          <h1 className="display">
            Can you beat <span className="mark">{fmt(size)}</span> words?
          </h1>
          <p>Your friend knows about {fmt(size)} English words. Take the same test, with the same {words} words, and see who knows more.</p>
          <button type="button" className="btn" onClick={() => setStarted(true)}>Take the challenge</button>
          <Link className="btn btn--quiet" href="/">Take a different test</Link>
        </div>
      </main>
    </Shell>
  );
}
