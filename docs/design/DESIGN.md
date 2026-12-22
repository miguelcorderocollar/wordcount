# Wordcount design

Direction **Marker**, picked by Miguel on 2026-12-22: "i like the simple UI,
big things, simple buttons!"

- [tokens.css](tokens.css): every colour, size, space and duration. Import it as is.
- [mockups/index.html](mockups/index.html): all screens at phone and desktop size.
- [mockups/wordcount.css](mockups/wordcount.css): reference component styles, all states included.
- [og/og-card.html](og/og-card.html): the 1200×630 share card.
- [assets/](assets/): wordmark, icons, and font files for the share card.

If this document and the mockups disagree, this document wins.

## Concept

A highlighter on a white page. You mark what you know. Yellow is the brand and
your score, green is a right answer, pink a wrong one. Everything else is black
type on white, set large.

Four rules:

1. **One big thing per screen.** Headline, word, or number. Nothing else competes.
2. **The marker means something.** It shows your choice, your progress or your
   score. Never use it as decoration.
3. **Few parts, plain parts.** Pill buttons, outlined options, hairline rows. No
   cards around content, no icons beside labels, no gradients.
4. **Plain words.** Sentence case, short sentences, readable by a B1 learner.

## Type

One family: **Bricolage Grotesque** (OFL). Its width axis does the work: condensed
and heavy for big things, normal for reading. There is no italic, so never set
`font-style: italic` (browsers fake it).

```ts
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],       // without this, the condensed cuts don't load
  variable: "--font-bricolage",
});
```

| Role | Phone | Desktop (960px+) | Weight | Axes token |
| --- | --- | --- | --- | --- |
| Score | 42% of its column, 96 to 240px | same | 800 | `--wc-axes-score` |
| Display (home, batch switch) | 40px | 72 to 88px | 760 | `--wc-axes-display` |
| Tested word | 44px | 72px | 720 | `--wc-axes-word` |
| Definition as prompt | 24px | 32px | 560 | `"opsz" 32, "wdth" 96` |
| Word as an option | 22px | 26px | 680 | `--wc-axes-word` |
| Section heading | 20px | 22px | 700 | `"opsz" 32, "wdth" 92` |
| Body, options | 17px | 18px | 400 | `--wc-axes-text` |
| Small | 14px | 14px | 400 | `--wc-axes-text` |
| Chart labels | 12px | 12px | 400 | `--wc-axes-text` |

Numbers: format with `toLocaleString("en")`. Use tabular figures for anything
that changes in place (score, count, rating). The score's parent needs
`container-type: inline-size`; six characters ("28,600") fit at 320px.

## Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `paper` | `#ffffff` | `#18181b` | page |
| `paper-2` | `#f5f5f6` | `#212125` | hover, the formula box |
| `ink` | `#1c1c1f` | `#f3f3f1` | text, main button, bars |
| `ink-2` | `#5d5d66` | `#a9a9b2` | secondary text |
| `line` / `line-strong` | `#e4e4e8` / `#c9c9d0` | `#2e2e34` / `#46464e` | row rules / option borders |
| `mark` | `#ffe14d` | `#f7d93c` | highlighter |
| `right` | `#94efa4` | `#7fdc90` | behind a right answer |
| `wrong` | `#ffb3cd` | `#f6a0be` | behind a wrong answer |
| `on-mark` | `#1c1c1f` | `#1c1c1f` | text on any highlighter |

- All text pairs pass WCAG AA (lowest measured: 5.98:1, `ink-2` on `paper-2`).
- Yellow on white is 1.3:1. **Never use yellow for text, thin lines or the only
  sign of a state.** Progress always has its count, a chosen test is a checked radio.
- Right and wrong always come with a check or a cross, plus a screen-reader word.
- Dark mode follows the system. `data-theme="light"` or `"dark"` on `<html>` forces it.

### The marker stroke

The `.mark` class. A block behind the text, `rotate(-1deg) skewX(-10deg)`, with
uneven corners.

- **Light:** covers the lower 60% of the letters. Letters stay ink.
- **Dark:** covers the whole word, and the letters turn ink. Light letters on
  yellow can't be read, so never keep the half-height stroke in dark mode.

At most one marked piece of text per screen, not counting the wordmark.

## Layout

- 4px grid. Side gutter 20px on phones, 40px from 960px.
- Test and practice: one 640px column. Home and result: 1120px, two columns from 960px.
- **Phone questions:** prompt at the top, answers at the bottom under the thumb.
- **Desktop questions:** prompt and answers together, centred in the window.
- Left-aligned everywhere. Only button labels and one-word options are centred.
- Shape: options 16px, sheet 24px, buttons and chips fully round, bars 2px.
- The site header (wordmark, Practice, How it works) shows on every page except
  the test and practice, which only have a close button.

## Components

### Buttons

| Kind | Look | Use |
| --- | --- | --- |
| Main | ink pill, 56px high | one per view |
| Outline | 1.5px ink outline, 56px | second action |
| Quiet | text only, 44px | share links, "Take another test" |

Press: scale to 0.98 in 120ms. Focus: 2px ink ring, 3px offset, yellow halo.
Labels say what happens: "Start the Standard test", "Next word".

### Test picker (home)

A radio group drawn as rows with hairlines. The chosen row gets the marker,
drawn left to right in 180ms. Standard is chosen by default. The button names the
choice. Practice is a separate outlined link below, because it isn't a test.

### Answer option

At least 56px high (64px desktop), 1.5px `line-strong` border, 16px radius. The
right 48px (56px desktop) is always reserved for the check or cross, so **nothing
moves when you answer**.

| State | Look |
| --- | --- |
| Rest | white, bordered |
| Hover | `paper-2`, border `ink-3` |
| Pressed | scale 0.985 |
| Right | green fills left to right in 180ms, check |
| Your wrong pick | pink fills the same way, cross; the right option turns green |
| Not picked, after answering | text `ink-2`, border `line` |

- **Word to meaning:** four full-width rows.
- **Meaning to word:** 2×2 grid, words centred, 72px high (88px desktop). Keys
  run left to right, then down. If any option is over 12 letters, use four rows.

### "I don't know"

Always last and full width, with a dashed border and `ink-2` text: easy to reach,
clearly not an answer. After it's used, the right option turns green and nothing
turns pink. Its space stays reserved after answering.

### Keyboard

`1` to `4` answer, `5` is "I don't know", `Enter` is Continue or Next word. Key
hints show only with `(hover: hover) and (pointer: fine)`. Mockups force them on
at desktop width so they appear in screenshots; don't copy `.show-keys`.

### Progress

Close button, "12 of 50" centred, a 6px yellow bar on `track` below. The bar shows
finished questions, so question 12 of 50 is 22%.

**Adaptive** has no total: show "12 answered" and fill the bar by how close the
estimate is to its stopping rule. It must never move backwards.

The close button asks "Quit the test? Your answers won't be saved." once at least
one question is answered.

### Batch switch

A full screen when the question type changes: "Now pick the word" or "Now pick the
meaning", one sentence, Continue. The noun is the marked text. It waits for a tap
and never times out. The bar and count stay. It also opens the first batch, without
"Now". A small label ("Pick the meaning") stays above every question.

### Feedback

**Level test:** marks appear in place, then the next question comes by itself after
600ms (right) or 1400ms (wrong or "I don't know"). A tap or any key skips the wait.
With reduced motion the waits stay, since they are reading time.

**Practice:** answers sit right under the prompt instead of at the bottom, so the
sheet doesn't cover them. A sheet rises (380ms) with the verdict, one line and
"Next word". It waits for you. On short screens, scroll the right option into view
above the sheet. The line, by case:

| Case | Line |
| --- | --- |
| Right, new word | no line |
| Right, missed before | You missed this one before. It's back in the pile of words you know. |
| Wrong, or "I don't know" | You'll see this word again soon. |

The verdict is "Right", "Not this time", or "Now you know" after "I don't know".

### Practice header

Rating with the last change in a green or pink pill, and the streak as tally marks
plus "7 in a row". Tally marks group in fives, like the icon. Above 15, show only
the number. At 0, hide the streak.

### Result

Order: "You know about", the score, "English words", the range, the level chip,
share buttons, chart, comparison, what to do next.

- Round the score and range to the nearest 100.
- "Share my result" opens the system share sheet, or copies the link where there is
  none (the label turns to "Link copied" for 2s). "Challenge a friend" shares a link
  with the same words.
- Opened from someone else's link: "They know about", and the main button becomes
  "Take the test". No count-up.

### Band chart

One bar per 1,000 words, always every band in the bank, so charts from different
people compare. The bank has 43 bands today; the mockups draw 40.

- Label every 10,000 at its true position (`left: 10 / bands * 100%`), "Common" at the
  start and "Rare, 43k" at the end. Drop the last 10,000 label if it would touch the end one.
- Height is the share known, on a fixed 0 to 100% scale. 160px high, 2px gaps.
- Solid ink: tested. Hatched: estimated, because the test skipped that band.
- The first band under 50% has a yellow track. If there is none, mark nothing and
  drop it from the legend.
- The sentence above says the same: "You know nearly all of the first 5,000 words.
  After 9,000, it's fewer than half." "Nearly all" is 90% or more in every band up to
  there. If band 1 is under 90%, leave out the first sentence.
- Hover, drag or arrow keys replace that sentence with one band: "Words 9,001 to
  10,000: you know 47%". "Show as a table" has every value.

### Comparison

Rows on one scale, from 0 to the top band, sorted by value, with you in place. Groups are a dot
with a grey band for their usual spread. You are a yellow square with an ink outline.

**Every group and number in the mockup is made up.** Replace them with sourced
norms that use the same counting unit, then remove the sample note.

## Motion

One big moment: the score. Everything else only confirms a tap.

| What | How |
| --- | --- |
| Score | counts from 0 in 1200ms (quartic ease-out, tabular figures, width fixed), then the marker sweeps in, 380ms |
| Marker fill (option, picker) | left to right, 180ms |
| Next question | cross-fade, 160ms, no slide |
| Progress bar | 240ms |
| Sheet | rises, 380ms |

While counting, digits use `ink`; they switch to `on-mark` when the marker arrives
(in dark mode they vanish otherwise). Give screen readers only the final number.
`prefers-reduced-motion`: final state at once.

## Brand

- **Wordmark:** `wordmark.svg` on light, `wordmark-on-dark.svg` on dark. Outlined, so
  it needs no font. 26px high in the header, never under 20px. Always lowercase;
  in text, write "Wordcount".
- **Icon:** a tally of five on yellow. `favicon.svg` for the browser tab,
  `apple-icon.png` (180px), `icon.svg` for larger sizes, `icon-maskable.svg` for the
  web app manifest. The same files work in light and dark.
- `theme-color`: `#ffffff` light, `#18181b` dark.

## Share card

[og/og-card.html](og/og-card.html), rendered by Satori in [og/og-card.png](og/og-card.png).
The inline styles can be copied into `next/og`. Tested with scores of 3 to 5 digits.

- Satori can't read variable fonts. Load the three `.ttf` files in `assets/fonts`
  (fixed cuts of Bricolage Grotesque, licence included).
- Marker width: add up the digit widths, then add 28px.
  `[...text].reduce((w, c) => w + ADV[c] * 0.34 - 3.4, 0) + 28`, where `ADV` is
  `0:424 1:244 2:415 3:400 4:446 5:422 6:443 7:360 8:427 9:434 ",":146`.
- The score needs `position: relative`, or the marker covers it.
- No level: leave the chip out. Home page card: same layout, with "How many English
  words do you know?" in the display font at 130px instead of the score.

## Tailwind v4

```css
@import "tailwindcss";
@import "./tokens.css";
@theme inline {
  --color-paper: var(--wc-paper);
  --color-paper-2: var(--wc-paper-2);
  --color-ink: var(--wc-ink);
  --color-ink-2: var(--wc-ink-2);
  --color-line: var(--wc-line);
  --color-line-strong: var(--wc-line-strong);
  --color-track: var(--wc-track);
  --color-mark: var(--wc-mark);
  --color-right: var(--wc-right);
  --color-wrong: var(--wc-wrong);
  --color-on-mark: var(--wc-on-mark);
  --font-sans: var(--wc-font);
}
```

## Left for the build

- Reference groups, the CEFR mapping and the "Sources" list: sample content only.
- "What counts as a word" on How it works says a word and its forms count once, which
  fits the lemma list. Reword it if the counting unit changes.
- "All 40 groups" on How it works should use the bank's band count.
- Sample words in the mockups aren't from the bank.
