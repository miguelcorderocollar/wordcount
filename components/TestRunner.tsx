"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadBank, type Bank, type Deck, type Question as Q } from "@/lib/bank";
import { decodeResult, encodeResult } from "@/lib/code";
import { DONT_KNOW, Model, RIGHT, WRONG, type Answer } from "@/lib/model";
import { BLOCK, exerciseAt, isDone, modeBySlug, nextBand, STOP, type ModeSlug } from "@/lib/plan";
import { addMissed, newPractice, ratingFromCurve } from "@/lib/practice";
import { randomSeed } from "@/lib/rng";
import { clearUnfinished, loadPractice, loadUnfinished, saveMine, savePractice, saveUnfinished } from "@/lib/store";
import { Close } from "./icons";
import { BatchSwitch, Question, type Pick } from "./Question";

type Session = { bank: Bank; deck: Deck; mode: ModeSlug; /** Bands to ask, fixed when it's a challenge. */ fixed: number[] | null };
type View = { q: Q; bands: number[]; picked: Pick | null; intro: boolean };

/** A level test. With `challenge` (a friend's result code) it asks exactly the friend's words. */
export function TestRunner({ mode, challenge }: { mode: ModeSlug; challenge?: string }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [failed, setFailed] = useState<"load" | "challenge" | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [view, setView] = useState<View | null>(null);
  const [progress, setProgress] = useState(0);
  const quit = useRef<HTMLDialogElement>(null);
  const timer = useRef<number>(undefined);
  /** The next screen, worked out while the marks are showing. */
  const upcoming = useRef<(() => void) | null>(null);

  useEffect(() => {
    let live = true;
    loadBank().then(
      (bank) => {
        if (!live) return;
        const from = challenge ? decodeResult(challenge) : null;
        const saved = loadUnfinished(challenge ?? mode);
        // Pick up where they left off, unless the bank has changed since.
        const old = saved && saved.rev === (from?.rev ?? bank.rev) && (!from || (saved.seed === from.seed && saved.answers.length < from.answers.length)) ? saved : null;
        const deck = from ? bank.deck(from.seed, from.rev) : bank.deck(old?.seed ?? randomSeed());
        const fixed = from ? from.answers.map((a) => a.band) : null;
        if (challenge && (!from || from.rev > bank.rev || fixed!.some((_, i) => !deck.question(fixed!, i)))) return setFailed("challenge");
        const done = old?.answers ?? [];
        const bands = [...done.map((a) => a.band), fixed ? fixed[done.length] : nextBand(done, deck.seed, deck.available)];
        setSession({ bank, deck, mode: from?.mode ?? mode, fixed });
        setAnswers(done);
        setProgress(done.length / 120);
        setView({ q: deck.question(bands, done.length)!, bands, picked: null, intro: true });
      },
      () => live && setFailed("load"),
    );
    return () => {
      live = false;
      window.clearTimeout(timer.current);
    };
  }, [mode, challenge]);

  const advance = useCallback(() => {
    window.clearTimeout(timer.current);
    const go = upcoming.current;
    upcoming.current = null;
    go?.();
  }, []);

  const pick = useCallback(
    (picked: Pick) => {
      if (!session || !view || view.picked !== null || view.intro) return;
      const { deck, fixed } = session;
      const outcome = picked === "idk" ? DONT_KNOW : picked === view.q.right ? RIGHT : WRONG;
      const next: Answer[] = [...answers, { band: view.bands[answers.length], outcome }];
      setAnswers(next);
      setView({ ...view, picked });
      // Let the marks paint first, then do the maths for the next word.
      window.setTimeout(() => {
        const model = new Model(next);
        const done = fixed ? next.length >= fixed.length : isDone(session.mode, next, model);
        if (session.mode === "adaptive" && !fixed) {
          const e = model.estimate();
          const close = Math.max(STOP.words, STOP.relative * e.size) / Math.max(1, (e.high - e.low) / 2);
          setProgress((p) => Math.max(p, Math.min(0.97, close * Math.min(1, next.length / (2 * BLOCK))), next.length / 120));
        }
        if (done) {
          const code = encodeResult({ mode: session.mode, rev: deck.rev, seed: deck.seed, answers: next });
          upcoming.current = () => {
            clearUnfinished();
            saveMine({ code, vs: challenge });
            savePractice(addMissed(loadPractice() ?? newPractice(ratingFromCurve(model.estimate().curve)), deck.missed(next).map((w) => w.lemma)));
            router.replace(`/r/${code}`);
          };
        } else {
          saveUnfinished({ key: challenge ?? mode, rev: deck.rev, seed: deck.seed, answers: next });
          const bands = [...view.bands, fixed ? fixed[next.length] : nextBand(next, deck.seed, deck.available, model)];
          const q = deck.question(bands, next.length)!;
          upcoming.current = () => setView({ q, bands, picked: null, intro: next.length % BLOCK === 0 });
        }
      }, 30);
      timer.current = window.setTimeout(advance, outcome === RIGHT ? 600 : 2400);
    },
    [session, view, answers, advance, router, challenge, mode],
  );

  const marking = view?.picked != null;
  useEffect(() => {
    if (!marking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || ["Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key) || !upcoming.current) return;
      e.preventDefault();
      advance();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [marking, advance]);

  if (failed) {
    return (
      <main className="switch">
        <h1 className="display">{failed === "load" ? "The words didn't load" : "This challenge doesn't work"}</h1>
        <p className="lede">{failed === "load" ? "Check your connection and try again." : "The link may be cut off, or its words have changed. You can still take a test of your own."}</p>
        <p style={{ marginTop: "var(--wc-space-6)" }}>
          <button type="button" className="btn btn--block" onClick={() => (failed === "load" ? window.location.reload() : router.push("/"))}>{failed === "load" ? "Try again" : "Pick a test"}</button>
        </p>
      </main>
    );
  }

  const n = answers.length;
  const activeMode = session?.mode ?? mode;
  const total = session?.fixed?.length ?? (activeMode === "adaptive" ? null : modeBySlug(activeMode)!.length);
  const done = marking ? n - 1 : n;
  const share = total ? done / total : progress;
  return (
    <div className="page" onClick={() => marking && upcoming.current && advance()}>
      <header>
        <div className="test-bar">
          <button type="button" className="icon-btn" aria-label="Quit the test" onClick={() => (n ? quit.current?.showModal() : router.push("/"))}><Close /></button>
          <div className="count">{total ? `${Math.min(done + 1, total)} of ${total}` : `${done} answered`}</div>
          <span />
        </div>
        <div className="progress-wrap">
          <div className="progress" role="progressbar" aria-label="Test progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
            <span style={{ width: `${share * 100}%` }} />
          </div>
        </div>
      </header>
      {view?.intro && <BatchSwitch key={n} exercise={exerciseAt(n)} first={n === 0} onContinue={() => setView({ ...view, intro: false })} />}
      {view && !view.intro && <Question key={view.bands.length} q={view.q} picked={view.picked} onPick={pick} />}
      {!view && <main className="switch" aria-busy="true"><p className="lede">Getting your words…</p></main>}
      <dialog ref={quit} className="quit" aria-labelledby="quit-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="quit-title">Quit the test?</h2>
        <p>Your answers won&apos;t be saved.</p>
        <div className="actions">
          <button type="button" className="btn" onClick={() => quit.current?.close()}>Keep going</button>
          <button type="button" className="btn btn--quiet" onClick={() => { clearUnfinished(); router.push("/"); }}>Quit</button>
        </div>
      </dialog>
    </div>
  );
}
