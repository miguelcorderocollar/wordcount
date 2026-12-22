# Method

How Wordcount turns answers into a number, and where each figure comes from.
The short version for visitors is the "How it works" page.

## What we count

**Receptive size in lemmas.** A lemma is a word with its regular forms: *run*,
*runs* and *running* are one. Words derived from it (*happy*, *happiness*) are
separate. We chose lemmas over word families because the native norms we
compare with use lemmas, and because families credit learners with derived
words they often don't know.

The list is the 43,000 most frequent English lemmas, in 43 bands of 1,000.

- Frequencies come from wordfreq 3.1.1 (large English list). The forms of a
  lemma are added up.
- A word must be in Open English WordNet 2026. Names, abbreviations and
  spelling variants are merged or dropped with the help of Wiktionary's tags.
- The list stops at 43,000 because wordfreq has no reliable frequency below
  that. Someone who knows nearly all of it has a larger vocabulary than we can
  measure, and the page says so.
- 41,743 of the words can be asked about. The rest (function words, one- and
  two-letter words, offensive, regional or dated slang, spelling twins of a
  more common word) count towards their band but are never asked.

Rebuild steps and counts: `content/wordlist/`.

## The questions

Two types, always half and half in a finished test: pick the meaning of a word, or the word for a
meaning. They alternate in blocks of 12. Four options plus "I don't know".

- Words are drawn **at random** within a band. A word is dropped only when it
  can't be tested fairly; the reasons are in `content/words/rejected.tsv`.
- The three wrong options are other bank words with the same part of speech,
  at most 8 bands away. They are chosen by meaning to be near misses: another
  job for a job, another disease for a disease. Separate checkers remove any that
  could also be right. Some words still have weaker ones, because the bank has
  nothing close.
- Nouns and adjectives get a fixed neutral sentence; verbs and adverbs get one
  that only shows the grammar.

The Vocabulary Size Test (Nation and Beglar) asks people to answer everything
and doesn't correct for guessing. We differ on purpose: "I don't know" is an
answer, and guessing is estimated from the wrong answers.

## The score

Code: `lib/model.ts`. The share of words a person knows falls with rarity along
an S-curve. For band *b* (its middle at *b* - 0.5):

    K(b) = 1 / (1 + exp((b - 0.5 - theta) / slope))
    size = sum of 1,000 x K(b) over the 43 bands

| Answer | Knows the word | Doesn't know it |
| --- | ---: | ---: |
| right | 0.94 | g x 0.25 |
| wrong | 0.03 | g x 0.75 |
| I don't know | 0.03 | 1 - g |

*g* is how often this person guesses. The 3% slip and 3% doubt are our own
assumptions, not measured values. We compute the probability of every
combination of theta, slope and g on a grid, starting from equal odds for every
vocabulary size. The size shown is the average, and the range holds 90% of the
probability. Sizes are rounded to 100.

## Which word comes next

Code: `lib/plan.ts`. Six opening words climb the list and stop climbing after
two misses. After that, one word in four comes from a random band, and the rest
from the band expected to narrow the estimate most.

| Mode | Questions |
| --- | --- |
| Quick | 24 |
| Standard | 48 |
| Precise | 96 |
| Adaptive | 24 to 120, in steps of 24 |

Adaptive stops when half the 90% range is at most 1,500 words or 14% of the
size, whichever is larger.

## How accurate it is

`pnpm simulate` runs simulated people through the tests. They don't follow the
scoring model exactly: each word has its own extra difficulty, and people
differ in slope and guessing. 60 people per cell. Each cell shows the typical
(median) error, half the 90% range, and how often the range held the truth.

| True size | Quick | Standard | Precise | Adaptive | Adaptive length |
| ---: | --- | --- | --- | --- | ---: |
| 1,500 | 850, ±2200, 93% | 700, ±1700, 93% | 450, ±1300, 90% | 600, ±1350, 93% | 72 |
| 4,000 | 800, ±2650, 98% | 550, ±1750, 93% | 400, ±1250, 97% | 350, ±1400, 93% | 72 |
| 8,000 | 1350, ±4350, 90% | 1200, ±3200, 92% | 950, ±2150, 90% | 1150, ±2200, 87% | 120 |
| 14,000 | 1750, ±4500, 95% | 1150, ±3000, 97% | 1150, ±2200, 80% | 700, ±1950, 83% | 120 |
| 20,000 | 2700, ±6000, 85% | 1350, ±4350, 88% | 1300, ±3300, 80% | 1450, ±3000, 77% | 120 |
| 27,000 | 2300, ±5600, 88% | 1850, ±4050, 87% | 1000, ±3300, 88% | 1650, ±3500, 82% | 72 |
| 34,000 | 2000, ±4850, 88% | 1700, ±3550, 87% | 1100, ±2700, 87% | 1350, ±3800, 95% | 24 |
| 40,000 | 1300, ±3450, 90% | 900, ±2500, 92% | 800, ±1800, 93% | 1100, ±3400, 90% | 24 |

The range held 77% to 98% of the time, 89% on average. It is a little too narrow
around 14,000 to 20,000 words in the longer tests. This is simulation only: it
has not been checked against real people, and the bank's words have not been
calibrated with real answers.

## Links

A result link holds the whole test: mode, bank revision, seed, and the band and
outcome of each answer (`lib/code.ts`). The score is worked out again from it, so
nothing is stored. Anyone who edits a link by hand can fake a score; there is no
leaderboard, so this doesn't matter.

A challenge asks the friend exactly the same words. Every word carries the bank
revision that added it, so old links keep their words when the bank grows.
Editing or removing a published word changes old challenges slightly.

## Reference groups

Evidence, tables and rejected sources: `docs/research/vocabulary-norms.md`.
Figures live in `lib/norms.ts`. There is no global percentile: we store nothing,
so we can't know one.

### Native speakers

| Group | 5th percentile | Median | 95th |
| --- | ---: | ---: | ---: |
| Age 20 | 21,300 | 31,200 | 37,200 |
| Age 60 | 27,800 | 36,100 | 40,500 |

The source is Brysbaert, Stevens, Mandera and Keuleers (2016), Table 4: 27,100 /
42,000 / 51,700 of 61,800 lemmas at age 20, and 35,100 / 48,200 / 56,400 at age 60
(221,268 American English speakers, online). Our list has 43,000 lemmas, so those
numbers can't be shown next to ours as they are. **The figures in the table are
our own calculation**: with the word-by-word share of people who know each word,
by age (Brysbaert and others, 2019), we found the ability that gives each
published size on their list and applied it to ours.

A separate source points the same way: testyourvocab.com's median at age 50 was
31,196, on its own list and with a self-selected audience.

The 2019 data is CC BY-NC-SA 4.0. The repository holds none of it, only the six
totals above. To repeat the calculation, download it from the paper's OSF page.

### Learners

| Level | Shown from | Range found | Basis |
| --- | ---: | --- | --- |
| A1 | 0 | up to 1,500 | Milton (2010), Table 5 |
| A2 | 1,500 | 1,500 to 2,500 | Milton (2010), Table 5 |
| B1 | 2,750 | 2,750 to 5,500 | Milton; top: IELTS 5.0 |
| B2 | 6,000 | 6,000 to 7,400 | IELTS 5.5 to 6.5 |
| C1 | 8,400 | 8,400 to 13,300 | IELTS 7.0 to 8.0 |
| C2 | 18,200 | 18,200 to 26,800 | IELTS 8.5 to 9.0 |

Milton's test covers only the 5,000 most common words, so its upper levels
(C2 at 4,500 or more) can't be read as total size. From B2 up we use median
sizes by self-reported IELTS score from testyourvocab.com (46,877 people).
IELTS itself places 7 to 8 at C1 and 8.5 to 9 at C2. The line between B1 and
B2 at 5.5 is our reading; IELTS calls band 5 borderline. Between two ranges a
score gets the lower level.

### Limits

- All of these studies used "tick the words you know". Choosing the right
  meaning is stricter, so people may land a little lower here.
- testyourvocab.com counts dictionary headwords, not our lemmas.
- Vocabulary size is one part of a CEFR level. The label is a guide.
