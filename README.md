# Wordcount

How many English words do you know? A short test that estimates your vocabulary
size, compares it with published reference groups, and lets you challenge a
friend with the same words. Plus endless practice with the words you missed.

No accounts, no database: tests are scored in the browser, and a result lives in
its link.

## Run it

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm check      # validate the bank, lint, types, tests, build
pnpm review     # a page with random words from the bank, to spot-check
pnpm simulate   # accuracy of each test length on simulated people
```

## Where things are

| Path | What |
| --- | --- |
| `docs/method.md` | What counts as a word, the scoring maths, sources of every figure |
| `content/wordlist/` | The 43,000 ranked words |
| `content/words/` | The question bank, one file per band of 1,000 |
| `pipeline/` | Scripts and prompts that build both |
| `lib/`, `app/`, `components/` | The app |

`docs/growing-the-bank.md` explains how to add words.

## Licences

Code: MIT (`LICENSE`). Word list and question bank: CC BY-SA 4.0
(`content/LICENSE.md`, with credits). Fonts: SIL Open Font License.
