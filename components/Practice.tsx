"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadBank, type Bank, type Question as Q } from "@/lib/bank";
import type { Exercise } from "@/lib/plan";
import { answer, newPractice, pickWord, type Grade, type PracticeState } from "@/lib/practice";
import { fmt } from "@/lib/present";
import { randomSeed } from "@/lib/rng";
import { loadPractice, savePractice } from "@/lib/store";
import { Check, Close, Cross, Tally } from "./icons";
import { BatchSwitch, Question, type Pick } from "./Question";

/** Types switch every 10 questions, as in the test. */
const BATCH = 10;
type Turn = { q: Q; review: boolean; picked: Pick | null; delta: number; intro: boolean; n: number };

const exerciseFor = (n: number): Exercise => (Math.floor(n / BATCH) % 2 === 0 ? "meaning" : "word");

export function Practice() {
  const router = useRouter();
  const [bank, setBank] = useState<Bank | null>(null);
  const [state, setState] = useState<PracticeState>(newPractice);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [failed, setFailed] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);

  const deal = useCallback((b: Bank, s: PracticeState, n: number) => {
    const { word, review } = pickWord(s, b);
    setTurn({ q: b.question(word, exerciseFor(n), randomSeed()), review, picked: null, delta: 0, intro: n % BATCH === 0, n });
  }, []);

  useEffect(() => {
    let live = true;
    loadBank().then(
      (b) => {
        if (!live) return;
        const s = loadPractice() ?? newPractice();
        setBank(b);
        setState(s);
        deal(b, s, 0);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [deal]);

  const pick = useCallback(
    (picked: Pick) => {
      if (!turn || turn.picked !== null) return;
      const grade: Grade = picked === "idk" ? "dontknow" : picked === turn.q.right ? "right" : "wrong";
      const r = answer(state, turn.q.word, grade);
      setState(r.state);
      savePractice(r.state);
      setTurn({ ...turn, picked, delta: r.delta });
    },
    [turn, state],
  );

  const answered = turn?.picked != null;
  // Focus the button so Enter works, and keep the right answer above the sheet.
  useEffect(() => {
    if (!answered) return;
    nextButton.current?.focus({ preventScroll: true });
    const sheet = nextButton.current?.closest(".sheet")?.getBoundingClientRect();
    const right = document.querySelector(".option.is-right")?.getBoundingClientRect();
    if (sheet && right && right.bottom > sheet.top) window.scrollBy({ top: right.bottom - sheet.top + 16, behavior: "smooth" });
  }, [answered]);

  if (failed) {
    return (
      <main className="switch">
        <h1 className="display">The words didn&apos;t load</h1>
        <p className="lede">Check your connection and try again.</p>
        <button type="button" className="btn btn--block" style={{ marginTop: "var(--wc-space-6)" }} onClick={() => window.location.reload()}>Try again</button>
      </main>
    );
  }

  const right = answered && turn!.picked === turn!.q.right;
  return (
    <div className="page">
      <header>
        <div className="test-bar">
          <button type="button" className="icon-btn" aria-label="Leave practice" onClick={() => router.push("/")}><Close /></button>
          {bank && (
            <div className="stats">
              <span className="stat">
                <span className="stat-label">Rating</span> <b>{fmt(state.rating)}</b>
                {answered && turn!.delta !== 0 && <span className={`delta ${turn!.delta < 0 ? "delta--down" : ""}`}>{turn!.delta > 0 ? "+" : "−"}{Math.abs(turn!.delta)}</span>}
              </span>
              {state.streak > 0 && (
                <span className="stat">{state.streak <= 15 && <Tally n={state.streak} />} {state.streak} in a row</span>
              )}
            </div>
          )}
        </div>
      </header>
      {!turn && <main className="switch" aria-busy="true"><p className="lede">Getting your words…</p></main>}
      {turn?.intro && <BatchSwitch key={turn.n} exercise={exerciseFor(turn.n)} first={turn.n === 0} onContinue={() => setTurn({ ...turn, intro: false })} />}
      {turn && !turn.intro && <Question key={turn.n} q={turn.q} picked={turn.picked} onPick={pick} practice />}
      {turn && answered && (
        <aside className="sheet" aria-label="Answer">
          <div className="sheet-inner">
            <p className={`verdict-line ${right || turn.picked === "idk" ? "right" : "wrong"}`}>
              {right ? <Check /> : turn.picked === "idk" ? null : <Cross />}
              {right ? "Right" : turn.picked === "idk" ? "Now you know" : "Not this time"}
            </p>
            <p className="answer">{turn.q.word.example}</p>
            {right && turn.review && <p className="why">{state.missed[turn.q.word.lemma] ? "You missed this one before. It'll come back once more to be sure." : "You missed this one before. It's back in the pile of words you know."}</p>}
            {!right && <p className="why">You&apos;ll see this word again soon.</p>}
            <button ref={nextButton} type="button" className="btn btn--block" onClick={() => deal(bank!, state, turn.n + 1)}>
              Next word <span className="key key--on-ink" aria-hidden="true">Enter</span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
