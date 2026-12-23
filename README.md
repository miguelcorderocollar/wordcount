[![Wordcount: How many English words do you know? A free test in 3 minutes, no sign-up.](docs/images/banner.png)](https://wordcount.miguelcorderocollar.com)

# Wordcount

**How many English words do you know?** Take a short test and get one number, a
likely range and your level. For learners and native speakers.

### [Take the test →](https://wordcount.miguelcorderocollar.com)

![Three phone screens: choosing a test, a question about the word "cleanly", and a result of 9,200 words](docs/images/screens.png)

- **Four lengths**, from 24 words in about 3 minutes to 96 in about 12, or
  Adaptive, which stops when it's sure enough.
- **See where you stand** next to native speakers and to learners from A2 to C2,
  with figures from published research and user surveys.
- **Challenge a friend** with exactly the words you got.
- **Practice without end.** Words you miss come back until you know them.
- **Nothing is stored.** No accounts and no database. Your answers are scored in
  the browser, and a result lives in its own link.

## How it works

The 43,000 most common English words are ranked and cut into 43 groups of 1,000.
The test asks words from different groups, mostly around the point where you
start to miss them, and works out how many you know in each. *Run*, *runs* and
*running* count as one word.

"I don't know" is a real answer. Wrong answers show how much you guess, and the
score allows for it.

**How accurate is it?** In simulations, the true size fell inside the range shown
89% of the time on average. It has not been checked against real people yet, so
read the number as a good estimate, and the CEFR level as a guide.

The maths, the limits and the source of every figure are in
[docs/method.md](docs/method.md).

## The words

The bank has 1,698 words, 38 to 40 in each group, drawn at random. AI agents wrote
the meanings and example sentences using two open dictionaries, and other agents
checked them for mistakes, second right answers and clues.
[Growing the bank](docs/growing-the-bank.md) describes the process.

Found a wrong meaning, or a question with two good answers?
[Open an issue](https://github.com/miguelcorderocollar/wordcount/issues/new) with
the word.

## Run it

You need Node 24 and pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm check      # validate the bank, lint, types, tests, build
pnpm review     # a page of random words from the bank, to spot-check
pnpm simulate   # accuracy of each test length on simulated people
```

| Path | What |
| --- | --- |
| `app/`, `components/`, `lib/` | The Next.js app and the scoring |
| `content/wordlist/` | The 43,000 ranked words |
| `content/words/` | The question bank, one file per group |
| `pipeline/` | Scripts and prompts that build both |
| `docs/` | Method, research, design and how to add words |

## Offline

Wordcount installs as an app and works without a connection after the first visit.
`public/sw.js` keeps the pages, their files and the word bank; `/offline` draws a
result from its link. It only runs in production builds: `pnpm build && pnpm start`.

## Licences and credits

- **Code:** [MIT](LICENSE).
- **Word list and questions:** [CC BY-SA 4.0](content/LICENSE.md). They build on
  [wordfreq](https://github.com/rspeer/wordfreq) by Robyn Speer,
  [Open English WordNet](https://github.com/globalwordnet/english-wordnet)
  (derived from Princeton WordNet) and [Wiktionary](https://en.wiktionary.org).
- **Font:** Bricolage Grotesque, [SIL Open Font License](assets/fonts/OFL.txt).
