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
          <p className="lede">We ask you a few words from each level, and work out the rest.</p>

          <ol className="steps">
            <li><div>We sort {fmt(LIST_SIZE)} words from common to rare, in {BANDS} groups of 1,000.</div></li>
            <li><div>We ask mostly around the point where you start to miss them.</div></li>
            <li><div>We work out the share you know in each group, and add them up.</div></li>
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

          <h2>Good to know</h2>
          <div className="faq">
            <details><summary>Why say “I don&apos;t know”?</summary><p>Wrong guesses make your right answers count for less. “I don&apos;t know” doesn&apos;t.</p></details>
            <details><summary>Why is there a range?</summary><p>We only ask a sample. In our simulated tests, the real number is inside the range about nine times in ten. Longer tests give a narrower one.</p></details>
            <details><summary>What counts as a word?</summary><p><b>Run</b>, <b>runs</b> and <b>running</b> count once. <b>Happy</b> and <b>happiness</b> count as two. Names don&apos;t count. Other tests count differently, so don&apos;t compare their numbers with ours.</p></details>
            <details><summary>What if I know nearly all {fmt(LIST_SIZE)}?</summary><p>Then your real number is higher than we can measure.</p></details>
            <details><summary>Is this my English level?</summary><p>Only part of it. It says more about reading than about speaking or writing.</p></details>
            <details><summary>What do you store?</summary><p>Nothing. Your results stay in your browser. Anyone you send a result link to can see your score.</p></details>
            <details><summary>Does it work offline?</summary><p>Yes, after your first visit. You can install it from your browser&apos;s menu. On an iPhone, tap Share, then Add to Home Screen.</p></details>
            <details><summary>Who wrote the questions?</summary><p>AI agents, using two open dictionaries. Other agents checked them. The words are drawn at random, so some are strange.</p></details>
          </div>

          <h2 id="groups">Who we compare you with</h2>
          <p><b>Native speakers:</b> a 2016 study of 221,268 people. Its word list was longer, so we worked out what the same people would score on ours.</p>
          <p><b>Learners:</b> people who took Cambridge exams (A1 to B1), and 46,877 people who gave their IELTS score (B2 to C2). It&apos;s a guide, not a certificate.</p>
          <p>They ticked the words they knew. Picking the meaning is harder, so you may land a little lower.</p>

          <details className="more">
            <summary>Sources and licences</summary>
            <ul>
              <li>Method: based on the <a href="https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-tests">Vocabulary Size Test</a> by Paul Nation and David Beglar.</li>
              <li>How common each word is: <a href="https://github.com/rspeer/wordfreq">wordfreq</a> by Robyn Speer, data under CC BY-SA 4.0. Our word list has the same licence.</li>
              <li>Meanings: written for this test, based on <a href="https://github.com/globalwordnet/english-wordnet">Open English WordNet</a> (CC BY 4.0, derived from Princeton WordNet) and checked against <a href="https://kaikki.org/dictionary/English/">Wiktionary</a> (CC BY-SA 4.0).</li>
              <li>Native speakers: Brysbaert, Stevens, Mandera and Keuleers (2016), <a href="https://www.frontiersin.org/articles/10.3389/fpsyg.2016.01116/full">How many words do we know?</a>, rescaled with Brysbaert and others (2019), <a href="https://doi.org/10.3758/s13428-018-1077-9">Word prevalence norms for 62,000 English lemmas</a>.</li>
              <li>Learners: Milton (2010), <a href="https://www.eurosla.org/monographs/EM01/211-232Milton.pdf">The development of vocabulary breadth across the CEFR levels</a>; <a href="https://web.archive.org/web/20130831015933/http://testyourvocab.com/blog/2013-05-07-IELTS-and-TOEFL">testyourvocab.com on IELTS and TOEFL</a>; <a href="https://ielts.org/organisations/ielts-for-organisations/compare-ielts/ielts-and-the-cefr">IELTS and the CEFR</a>.</li>
            </ul>
          </details>
          <p style={{ marginTop: "var(--wc-space-6)" }}><Link className="btn" style={{ background: "var(--wc-ink)", color: "var(--wc-on-ink)" }} href="/">Take the test</Link></p>
        </div>
      </main>
    </Shell>
  );
}
