# Growing the bank

One batch is one bank revision (`rev`). Work files go to
`data/build/batches/rev<N>/` (ignored). You need `data/build/` from the
word-list step (`content/wordlist/README.md`).

1. **Pick words**: `npx tsx pipeline/bank/prepare.mts <rev> <words per band> <files>`.
   Draws them at random and writes one `NN.in.md` per writer.
2. **Write**: one agent per file, with `pipeline/prompts/write.md`. It writes
   `NN.out.jsonl` and runs `check-draft.mts <rev> <NN>` until that prints OK.
3. **Assemble**: `npx tsx pipeline/bank/assemble.mts <rev> <files>`. Adds the
   words to the bank with placeholder wrong options.
4. **Choose the wrong options**: `npx tsx pipeline/bank/options.mts export <rev> <files>`,
   one agent per file with `pipeline/prompts/options.md`, then
   `options.mts apply <rev>` and `export-checks.mts <rev> <files>` for the
   checkers' files. The placeholders ignore meaning and are too easy to rule out:
   never ship them.
5. **Check**: fresh agents, one per file, with `pipeline/prompts/check.md`. For
   one or two files also a blind tester (`blind.md`), who answers without seeing
   the word; it should score near chance, 25%.
6. **Repair**: `apply.mts <rev> <findings.json>`, then fix what it lists in
   `fix.md` with a JSON-lines file and `patch.mts <rev> <file>`. Put turned-down
   options in `data/build/options/<rev>/banned.json` (`["word/option"]`) and run
   `options.mts apply <rev>` last, so the picker's spares replace them.
7. `pnpm validate`, `pnpm review`, and a PR with the words per band.

About 85 words per agent works well. Batches so far:

| Rev | Words added | Writers | Checkers and blind testers | Agent tokens |
| --- | ---: | ---: | ---: | ---: |
| 1 (pilot) | 336 | 8 | 16, plus a blind retest and a fixer | 1.33M |
| 2 | 679 | 16 | 9 | 1.31M |
| 3 | 683 | 8 | 9 | 1.00M |

On 2026-12-22 the wrong options of all 1,698 words were chosen again by meaning
(10 pickers, 6 checkers, 1.27M tokens). Before that they matched only in word
class, rarity and length, and most could be ruled out at a glance.

Never change a published word's `rev`: old challenge links depend on it. Changing
its wrong options keeps the link and the score, but the friend sees different
options than the challenger did, so do it only for a good reason.
