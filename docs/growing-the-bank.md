# Growing the bank

One batch is one bank revision (`rev`). Work files go to
`data/build/batches/rev<N>/` (ignored). You need `data/build/` from the
word-list step (`content/wordlist/README.md`).

1. **Pick words**: `npx tsx pipeline/bank/prepare.mts <rev> <words per band> <files>`.
   Draws them at random and writes one `NN.in.md` per writer.
2. **Write**: one agent per file, with `pipeline/prompts/write.md`. It writes
   `NN.out.jsonl` and runs `check-draft.mts <rev> <NN>` until that prints OK.
3. **Assemble**: `npx tsx pipeline/bank/assemble.mts <rev> <files>`. Picks the
   wrong options and writes the checkers' files.
4. **Check**: fresh agents, one per file, with `pipeline/prompts/check.md`. For
   one or two files also a blind tester (`blind.md`), who answers without seeing
   the word; it should score near chance, 25%.
5. **Repair**: `apply.mts <rev> <findings.json>`, then fix what it lists in
   `fix.md` with a JSON-lines file and `patch.mts <rev> <file>`.
6. `pnpm validate`, `pnpm review`, and a PR with the words per band.

About 85 words per agent works well. Batches so far:

| Rev | Words added | Writers | Checkers and blind testers | Agent tokens |
| --- | ---: | ---: | ---: | ---: |
| 1 (pilot) | 336 | 8 | 16, plus a blind retest and a fixer | 1.33M |
| 2 | 679 | 16 | 9 | 1.31M |
| 3 | 683 | 8 | 9 | 1.00M |

Never change a published word's `rev`, and never give a word a wrong option from
a later revision: old challenge links depend on both.
