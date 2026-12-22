"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { loadBank, type BankWord } from "@/lib/bank";
import { decodeResult } from "@/lib/code";
import { Model, LIST_SIZE, RIGHT, type Answer, type Estimate } from "@/lib/model";
import { levelFor, LEVELS, NATIVES } from "@/lib/norms";
import { askedBands, fmt, headline, round100 } from "@/lib/present";
import { loadMine } from "@/lib/store";
import { BandChart } from "./BandChart";
import { Compare, type CompareRow } from "./Compare";
import { Score } from "./Score";
import { ShareActions } from "./ShareActions";

const never = () => () => {};
/** Your own result for this code, if it was taken in this browser. "" on the server and for others. */
const mineSnapshot = (code: string) => JSON.stringify(loadMine().find((m) => m.code === code) ?? "");

export function ResultView({ code, origin, answers, estimate }: { code: string; origin: string; answers: Answer[]; estimate: Estimate }) {
  const mineJson = useSyncExternalStore(never, () => mineSnapshot(code), () => '""');
  const mine = useMemo(() => JSON.parse(mineJson) as { vs?: string } | "", [mineJson]);
  const own = mine !== "";
  const friend = useMemo(() => {
    const r = mine && mine.vs ? decodeResult(mine.vs) : null;
    return r ? headline(new Model(r.answers).estimate()).size : null;
  }, [mine]);
  const { size, low, high } = headline(estimate);
  const level = levelFor(estimate.first5k);
  const missed = answers.filter((a) => a.outcome !== RIGHT).length;
  const you = own ? "You" : "This person";

  const everyone: CompareRow[] = [
    { name: you, value: size, you: true },
    ...(friend === null ? [] : [{ name: "Your friend", value: friend }]),
    ...NATIVES.map((g) => ({ name: g.name, value: g.mid, low: g.low, high: g.high })),
  ];
  const common = round100(estimate.first5k);
  const learners: CompareRow[] = [
    { name: you, value: estimate.first5k, label: fmt(common), you: true },
    ...LEVELS.map((l) => ({ name: `Learners, ${l.level}`, value: (l.from + l.to) / 2, low: l.from, high: l.to, label: l.from ? `${(l.from / 1000).toLocaleString("en")}–${(l.to / 1000).toLocaleString("en")}k` : `under ${(l.to / 1000).toLocaleString("en")}k` })),
  ];

  return (
    <main className="main">
      <div className="result">
        <section className="headline score-box">
          <p className="score-label">{own ? "You know about" : "They know about"}</p>
          <h1>
            <Score value={size} reveal={own} />
            <span className="score-unit">English words</span>
          </h1>
          <p className="score-range num">Most likely between {fmt(low)} and {fmt(high)}</p>
          <div className="chips"><span className="chip"><b>{level.level}</b> {level.name}</span></div>
          {friend !== null && <p style={{ margin: "var(--wc-space-4) 0 0" }}>{versus(size, friend)}</p>}
          {own ? (
            <ShareActions code={code} size={size} origin={origin} />
          ) : (
            <div className="actions">
              <Link className="btn btn--block" href="/">Take the test</Link>
              <Link className="btn btn--block btn--ghost" href={`/c/${code}`}>Take it with the same words</Link>
            </div>
          )}
        </section>

        <div className="detail">
          <section className="section">
            <h2 className="h2">{own ? "Where your words run out" : "Where their words run out"}</h2>
            <BandChart curve={estimate.curve} asked={askedBands(answers)} subject={own ? "you" : "they"} />
          </section>

          <section className="section">
            <h2 className="h2">{own ? "You and native speakers" : "Next to native speakers"}</h2>
            <Compare rows={everyone} max={LIST_SIZE} />
            <p className="scale-note">The dot is the middle of the group. Nine in ten people fall inside the grey band. <Link href="/how-it-works#groups">Where these come from</Link></p>
            <h2 className="h2">{own ? "You and learners" : "Next to learners"}</h2>
            <p className="section-note">Learners are compared on the 5,000 most common words. {own ? "You" : "They"} know about {fmt(common)} of them.</p>
            <Compare rows={learners} max={5000} />
          </section>

          {own && (
            <section className="section actions">
              <h2 className="h2" style={{ marginBottom: "var(--wc-space-1)" }}>Keep going</h2>
              <Link className="btn btn--block btn--ghost" href="/practice">{missed ? `Practice the ${missed === 1 ? "word" : `${missed} words`} you missed` : "Practice at your level"}</Link>
              <Link className="btn btn--block btn--quiet" href="/">Take another test</Link>
              {missed > 0 && <MissedWords code={code} />}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

function versus(size: number, friend: number): string {
  if (size === friend) return `A tie: your friend knows about ${fmt(friend)} words too.`;
  return size > friend ? `You beat your friend, who knows about ${fmt(friend)}.` : `Your friend is ahead, with about ${fmt(friend)}.`;
}

/** The words you didn't know, with their meanings. Loads the bank only when opened. */
function MissedWords({ code }: { code: string }) {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState<BankWord[] | null>(null);
  useEffect(() => {
    if (!open || words) return;
    let live = true;
    loadBank().then((bank) => {
      const r = decodeResult(code)!;
      if (live) setWords(bank.deck(r.seed, r.rev).missed(r.answers));
    }, () => {});
    return () => {
      live = false;
    };
  }, [open, words, code]);
  return (
    <details className="more" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>See the words you missed</summary>
      <ul className="words">
        {(words ?? []).map((w) => (
          <li key={w.lemma}><b>{w.lemma}</b>: {w.definition}<p>{w.example}</p></li>
        ))}
      </ul>
    </details>
  );
}
