# Wordcount: how many English words do you know?

> The original plan, agreed with Miguel 2026-12-22 and kept as written. The
> **[decide]** items are settled in [docs/method.md](docs/method.md), which wins
> where the two differ.

How many English words do you know? A short test that estimates your
vocabulary size, gives you a number you can compare with other people, and an
endless practice mode to learn the words you missed.

Sister project of Worldview (same spirit: simple, honest, shareable, no
accounts) and ai-endless-quiz (the endless loop with Elo).

## 1. What we measure

**Receptive vocabulary size**: how many English word families you recognise
and understand. It is the best single predictor of reading level, it can be
measured in a few minutes, and it gives a number people understand
("you know about 14,000 words").

How: words are ranked by frequency and grouped into bands of 1,000
(1k, 2k, … up to ~40k). We test a sample from each band. The share you get right in
a band × 1,000, summed over bands, is your estimated size. This is the method
behind the Vocabulary Size Test (Nation & Beglar) and testyourvocab.com.

The result shows:
- Estimated vocabulary size, with a range (e.g. 12,400–14,100).
- A CEFR level (A1–C2) for learners, mapped from the size.
- Where you sit compared with reference groups from published research
  (learners by CEFR level, native speakers by age). The figures must be
  sourced and verified before launch.
- A per-band chart: where your knowledge starts to drop off.

## Audience

Everyone, from every country: learners, advanced speakers and natives. The
headline is the **size** (a number natives and learners can both compare);
the CEFR level is shown as a secondary label. So the bank must reach far into
the rare words (to roughly 30k–40k) or natives will all hit the ceiling.
Interface in English for v1. The counting unit (lemmas vs word families) must
match the published norms we compare with **[decide in build, documented]**.

Look: fresh and minimalist, clearly different from Worldview.

## 2. Two modes

1. **Level test**: fixed rules, comparable between people, shareable result.
   - Adaptive: start in the common bands, move up while you get them right,
     stop testing a band once it is clearly known or clearly unknown. This
     keeps it short without losing accuracy at high levels.
   - Four ways to take it: Quick (~25 items, ~3 min), Standard (~50, ~6 min),
     Precise (~100, ~12 min), and **Adaptive**, which stops by itself once the
     estimate is confident. The range on the result narrows with length.
   - Every question has an **"I don't know"** button, so guessing is not
     rewarded (and a wrong guess costs more than "I don't know").
2. **Practice (endless)**: infinite questions, all exercise types, at your
   level. Words you missed come back later (simple spaced repetition in the
   browser). A running level (Elo, as in ai-endless-quiz) shows progress.

## 3. Exercise types

Level test and practice (v1) use two types:
- **Word → meaning**: "*meticulous*" → pick the right definition out of 4,
  plus "I don't know". The word is shown with a short, neutral context
  sentence that does not give the meaning away (as the VST does).
- **Meaning → word** (reverse): a definition → pick the word out of 4,
  plus "I don't know".

The type changes **in batches, not every question** (e.g. a block of 10
word → meaning, then a block of 10 meaning → word), with a clear header when
it switches. Every test length has the same mix, so scores stay comparable.

Later, in practice only:
- **Fill the gap**: a sentence with the word removed, pick the word.
- **Real or fake?**: is this a real English word? Uses made-up but plausible
  words (LexTALE style). Fast, fun, and a guessing check.
- Later: synonyms/opposites, collocations ("make / do a mistake"), phrasal
  verbs, idioms, spelling.

## 4. The word bank

Each word is one entry in `content/words/*.json`:
- `lemma`, `pos`, `band` (frequency band), `rank`, `cefr` estimate.
- `sense`: the most common sense only (the one we test).
- `definition`: our own short learner-style definition. It never contains the
  word or its root, and it uses simpler words than the target.
- `context`: one short sentence for the test (non-revealing) and one for
  fill-the-gap (revealing enough to have one answer).
- `distractors`: definitions of other words of the **same part of speech and
  similar band**, so you cannot eliminate options by how hard they sound.
- `source`: the dictionary sense the definition is grounded in.

Sources (open licences only) **[decide / verify licences]**:
- Frequency: `wordfreq` (open data from many corpora) or SUBTLEX-US,
  lemmatised into word families.
- Definitions grounded in **Open English WordNet** (CC BY 4.0) and checked
  against **Wiktionary** (via kaikki.org JSON). We write our own definitions
  rather than copying, so the bank is ours to license.
- Pseudowords for "Real or fake?": generated (Wuggy-style) and checked against
  the dictionaries so none is a real word.
- Excluded: proper nouns, offensive words, very regional or archaic words,
  words with no dominant sense.

Size: the test needs ~40–60 words per band × ~35 bands ≈ 1,500–2,000 words.
Practice wants more (3,000–10,000). Pilot: ~300 across all bands.

## 5. Pipeline (agents)

1. **Word list** (script, no agents): frequency list → lemmas → bands →
   filters → candidate list.
2. **Write** (many agents in parallel, one batch per band): sense, definition,
   context sentences, CEFR estimate, grounded in the dictionary entry.
3. **Distractors** (script): picked from the bank by POS and band, then
   checked by an agent that no distractor is also a correct meaning.
4. **Adversarial check** (fresh agents): sees only the item; tries to answer
   it without knowing the word (giveaway?), finds ambiguity, a second correct
   option, or a definition that is wrong or too hard.
5. **Validation** (CI): schema, no target word in its definition, distractor
   POS/band rules, duplicate check, licence/attribution fields.
6. **Human review**: Miguel spot-checks a sample per batch on a review page.

Calibration (later): check that band difficulty really rises with band
number, using real answer data if we ever collect it, or by having models of
different strength take the test.

## 6. The app

- Pages: Home, Take the test (Quick/Standard/Precise), Result (shareable URL +
  OG image), Practice (endless), How it works (method + sources).
- Stack: Next.js App Router on Vercel, bank bundled as JSON, scoring in the
  browser, `next/og` for share images. Same as Worldview.
- Comparison with others: **no database**. You are compared with sourced
  reference groups and can challenge a friend (same word set via a seed in
  the link). A percentile against all players is out of scope.
- Sharing: result encoded in the URL, OG image with the number, Web Share API,
  copy link, X / WhatsApp / LinkedIn.
- Mobile first: one-thumb answering, big tap targets, keyboard 1–4 on desktop.

## 7. Two threads

- **Design thread**: name, identity, the screens (home, question, feedback,
  result + share card, practice), mobile and desktop, delivered as a design
  doc + mockups the build thread follows. Must look different from Worldview.
- **Build thread**: repo, word-list scripts, schema + validator, agent
  pipeline, pilot bank, app, deploy. Starts with the bank and the engine (no
  design needed), picks up the design when it lands.

## Phases

1. **Method + schema**: banding, scoring maths, item schema, validator.
2. **Pilot bank**: ~300 words through the full pipeline; tune.
3. **MVP site**: test, result, sharing, practice, method page.
4. **Grow**: bank to full test coverage, then practice volume.
