<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Wordcount: notes for agents

- Read `PLAN.md` for what was agreed and `docs/method.md` before touching
  scoring, word selection or reference figures.
- No database, no accounts, no stored results. Scoring runs in the browser.
- Don't publish a number you can't source. Figures live in `lib/norms.ts`, with
  their evidence in `docs/research/vocabulary-norms.md`.
- Open licences only, and our own wording: never copy dictionary text.
- `content/wordlist/` and `lib/generated/` are generated. Add words with
  `docs/growing-the-bank.md`, not by hand-picking.
- Result links are permanent. A change to `lib/code.ts`, `lib/plan.ts`,
  `lib/rng.ts`, option order or a word's `rev` can break them: bump the version
  in `lib/code.ts` if you must.
- The design source is `docs/design/`. Follow it; don't edit it from app work.
- Interface text: plain, short English. Readers include beginners.
- Gate: `pnpm check`. CI runs the same steps.
