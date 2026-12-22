"use client";

import { useEffect, useRef } from "react";
import type { Question as Q } from "@/lib/bank";
import type { Exercise } from "@/lib/plan";
import { Check, Cross } from "./icons";

export type Pick = number | "idk";
export const TASK: Record<Exercise, string> = { meaning: "Pick the meaning", word: "Pick the word" };
const POS = { noun: "noun", verb: "verb", adj: "adjective", adv: "adverb" } as const;

/** The context sentence with the tested word in bold. */
function Context({ lemma, text }: { lemma: string; text: string }) {
  const parts = text.split(new RegExp(`\\b(${lemma.replace(/[ey]$/, "")}[a-z]*)`, "i"));
  return <p className="context">{parts.map((p, i) => (i === 1 ? <b key={i}>{p}</b> : p))}</p>;
}

/** One question. `picked` is null until the person answers. Keys 1-4 answer, 5 is "I don't know". */
export function Question({ q, picked, onPick, practice = false }: { q: Q; picked: Pick | null; onPick: (p: Pick) => void; practice?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { word, exercise, options, right } = q;
  const answered = picked !== null;

  // Move screen readers to the new prompt, and start it at the top on short screens.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [word.lemma]);

  useEffect(() => {
    if (answered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) {
        e.preventDefault();
        onPick(n === 5 ? "idk" : n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, onPick]);

  const words = exercise === "word";
  const label = (i: number) => (words ? options[i].lemma : options[i].definition);
  const grid = words && options.every((o) => o.lemma.length <= 12);

  return (
    <main className={`question fade ${practice ? "question--practice" : ""}`}>
      <div className="prompt">
        <span className="task">{TASK[exercise]}</span>
        <h1 className={words ? "definition" : "word"} tabIndex={-1} ref={heading}>{words ? word.definition : word.lemma}</h1>
        <span className="pos" style={words ? { display: "block", marginTop: "var(--wc-space-2)" } : undefined}>{POS[word.pos]}</span>
        {!words && <Context lemma={word.lemma} text={word.context} />}
      </div>
      <p className="sr-only" role="status">
        {answered && (picked === right ? "Right." : `${picked === "idk" ? "" : "Wrong. "}The right answer is: ${label(right)}.`)}
      </p>
      <div className={`answers ${grid ? "answers--grid" : ""} ${answered ? "is-locked" : ""}`} role="group" aria-label="Answers">
        {options.map((o, i) => {
          const state = !answered ? "" : i === right ? "is-right" : i === picked ? "is-wrong" : "is-dim";
          return (
            <button key={o.lemma} type="button" className={`option ${words ? "option--word" : ""} ${state}`} disabled={answered} onClick={() => onPick(i)}>
              <span className="key" aria-hidden="true">{i + 1}</span>
              <span className="option-text">{label(i)}</span>
              <span className="verdict">
                {state === "is-right" ? <Check /> : state === "is-wrong" ? <Cross /> : null}
                <span className="sr-only">{state === "is-right" ? "Right" : state === "is-wrong" ? "Wrong" : ""}</span>
              </span>
            </button>
          );
        })}
        <button type="button" className="idk" disabled={answered} style={answered ? { visibility: "hidden" } : undefined} onClick={() => onPick("idk")}>
          <span>I don&apos;t know</span>
          <span className="key" aria-hidden="true">5</span>
        </button>
      </div>
    </main>
  );
}

const LINES: Record<Exercise, string> = {
  meaning: "You'll see a word. Choose the meaning that fits it.",
  word: "You'll read a meaning. Choose the word that fits it.",
};

/** Full screen shown before each batch. Waits for a tap or Enter, never times out. */
export function BatchSwitch({ exercise, first, onContinue }: { exercise: Exercise; first: boolean; onContinue: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus({ preventScroll: true }), [exercise]);
  return (
    <main className="switch fade">
      <h1 className="display">
        {first ? "Pick the" : "Now pick the"} <span className="mark is-drawing">{exercise}</span>
      </h1>
      <p className="lede">{LINES[exercise]} {first && "If you don't know, say so: a wrong guess costs you more."}</p>
      <button ref={button} type="button" className="btn btn--block" style={{ marginTop: "var(--wc-space-6)" }} onClick={onContinue}>
        Continue <span className="key key--on-ink" aria-hidden="true">Enter</span>
      </button>
    </main>
  );
}
