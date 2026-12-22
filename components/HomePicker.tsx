"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LastResult } from "./LastResult";
import { MODES, modeBySlug, type ModeSlug } from "@/lib/plan";

export function HomePicker() {
  const router = useRouter();
  const [mode, setMode] = useState<ModeSlug>("standard");
  return (
    <form
      className="start"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/test/${mode}`);
      }}
    >
      <fieldset>
        <legend className="sr-only">Test length</legend>
        <ul className="modes">
          {MODES.map((m) => (
            <li className="mode" key={m.slug}>
              <input type="radio" name="mode" id={`m-${m.slug}`} value={m.slug} checked={mode === m.slug} onChange={() => setMode(m.slug)} />
              <label htmlFor={`m-${m.slug}`}>
                <span className="mode-name">{m.name}</span>
                <span className="mode-meta">{m.slug === "adaptive" ? "Stops when it's sure" : `${m.length} words, ${m.minutes} min`}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <button className="btn btn--block" type="submit">Start the {modeBySlug(mode)!.name} test</button>
      <p className="fine">Longer tests give a narrower range.</p>
      <Link className="practice-link" href="/practice">
        <b>Practice</b>
        <span>Endless questions at your level</span>
      </Link>
      <LastResult />
    </form>
  );
}
