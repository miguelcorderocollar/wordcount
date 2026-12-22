import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { BANDS, LIST_SIZE } from "@/lib/model";
import { fmt } from "@/lib/present";

export const metadata: Metadata = { title: "How it works", description: "How Wordcount estimates your vocabulary, what counts as a word, and where the comparison numbers come from." };

const EXAMPLE = [
  ["1k", 98],
  ["5k", 90],
  ["10k", 49],
  ["15k", 9],
] as const;

export default function HowItWorks() {
  return (
    <Shell>
      <main className="main how">
        <h1 className="display">How we count your words</h1>
        <div className="prose">
          <p className="lede" style={{ maxWidth: "46ch" }}>Nobody can ask you every word in English. So we ask a few from each level, and work out the rest.</p>

          <ol className="steps">
            <li><div>We sort {fmt(LIST_SIZE)} English words from the most common to the rarest, and cut the list into {BANDS} groups of 1,000.</div></li>
            <li><div>We ask you words from different groups, mostly around the point where you start to miss them.</div></li>
            <li><div>Your answers tell us the share you know in each group. We add up all the groups.</div></li>
          </ol>

          <div className="formula" role="group" aria-label={`Example: four of the ${BANDS} groups and the total`}>
            <div className="row small muted"><span>Group</span><span>You know</span><span /><span className="r">Words</span></div>
            {EXAMPLE.map(([name, share]) => (
              <div className="row" key={name}>
                <span>{name}</span>
                <span className="b"><span style={{ width: `${share}%` }} /></span>
                <span className="r">{share}%</span>
                <span className="r">{share * 10}</span>
              </div>
            ))}
            <div className="total"><span>All {BANDS} groups together</span><span className="num">9,400</span></div>
          </div>

          <h2>Why you should say “I don&apos;t know”</h2>
          <p>With four answers, a blind guess is right one time in four. Wrong answers tell us you are guessing, so your right answers count for less. “I don&apos;t know” doesn&apos;t do that, so being honest gives you the best number.</p>

          <h2>Why there&apos;s a range</h2>
          <p>We only ask a sample, so your real number could be a little higher or lower. The range is wide enough to be right about nine times in ten in our simulated tests. Longer tests give a narrower one.</p>

          <h2>What counts as a word</h2>
          <p>A word and its forms count once: <b>run</b>, <b>runs</b> and <b>running</b> are one word. Words built from it count separately: <b>happy</b> and <b>happiness</b> are two. Names don&apos;t count. Other tests count differently, so don&apos;t compare their numbers with ours.</p>
          <p>The list stops at {fmt(LIST_SIZE)}. Beyond that, words are so rare that nobody can say which is rarer. If you know nearly all of them, your real number is higher than we can measure.</p>

          <h2 id="groups">Where the comparison comes from</h2>
          <p><b>Native speakers.</b> A 2016 study of 221,268 people found that the middle 20-year-old knows 42,000 of a list of 61,800 words, and the middle 60-year-old 48,200. Our list is shorter, so we worked out what the same people would score on it, using published figures for how many people of each age know each word: about 31,200 and 36,100. The grey band runs from the lowest 5% to the highest 5%.</p>
          <p><b>Learners.</b> A1 to B1 come from a study of learners who took Cambridge exams. B2 to C2 come from the word counts of 46,877 people who gave their IELTS score on testyourvocab.com. They count words in a slightly different way, so treat your level as a guide, not a certificate.</p>
          <p>In all of these studies people ticked the words they knew. Picking the right meaning is harder, so your number here may be a little lower.</p>

          <h2>Questions</h2>
          <div className="faq">
            <details open><summary>Is this my English level?</summary><p>It&apos;s one part of it. Vocabulary size says a lot about how well you read, and less about how well you speak or write.</p></details>
            <details><summary>Can I take it again?</summary><p>Yes. You&apos;ll get different words, so expect a slightly different number.</p></details>
            <details><summary>What do you store?</summary><p>Nothing. Your practice history and past results stay in your browser. A result link contains your answers, so anyone with the link can see your score.</p></details>
            <details><summary>How does a challenge work?</summary><p>Your friend gets exactly the words you got, in the same order. If your levels are far apart, their range will be wider.</p></details>
            <details><summary>Who wrote the questions?</summary><p>AI agents wrote the meanings and sentences from two open dictionaries. Other agents checked each one for mistakes, second right answers and clues. The words were drawn at random, so some will be strange.</p></details>
          </div>

          <h2>Sources</h2>
          <ul>
            <li>Method: based on the <a href="https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-tests">Vocabulary Size Test</a> by Paul Nation and David Beglar.</li>
            <li>How common each word is: <a href="https://github.com/rspeer/wordfreq">wordfreq</a> by Robyn Speer, data under CC BY-SA 4.0. Our word list has the same licence.</li>
            <li>Meanings: written for this test, based on <a href="https://github.com/globalwordnet/english-wordnet">Open English WordNet</a> (CC BY 4.0, derived from Princeton WordNet) and checked against <a href="https://kaikki.org/dictionary/English/">Wiktionary</a> (CC BY-SA 4.0).</li>
            <li>Native speakers: Brysbaert, Stevens, Mandera and Keuleers (2016), <a href="https://www.frontiersin.org/articles/10.3389/fpsyg.2016.01116/full">How many words do we know?</a>, rescaled with Brysbaert and others (2019), <a href="https://doi.org/10.3758/s13428-018-1077-9">Word prevalence norms for 62,000 English lemmas</a>.</li>
            <li>Learners: Milton (2010), <a href="https://www.eurosla.org/monographs/EM01/211-232Milton.pdf">The development of vocabulary breadth across the CEFR levels</a>; <a href="https://web.archive.org/web/20130831015933/http://testyourvocab.com/blog/2013-05-07-IELTS-and-TOEFL">testyourvocab.com on IELTS and TOEFL</a>; <a href="https://ielts.org/organisations/ielts-for-organisations/compare-ielts/ielts-and-the-cefr">IELTS and the CEFR</a>.</li>
          </ul>
          <p style={{ marginTop: "var(--wc-space-6)" }}><Link className="btn" style={{ background: "var(--wc-ink)", color: "var(--wc-on-ink)" }} href="/">Take the test</Link></p>
        </div>
      </main>
    </Shell>
  );
}
