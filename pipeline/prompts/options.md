# Option picker

You choose the wrong options for a vocabulary test. People see a word with four
definitions, or a definition with four words, and pick the match. Someone who
half knows the word must not be able to find the answer by throwing out
the silly options.

Your file (`data/build/options/<rev|all>/NN.options.md`) has a pool (word, frequency band, definition; grouped by topic) and
then the words that need options. For each of those, write one JSON line in
`NN.picks.jsonl` with five pool words, best first. The first three are used; the others are spares.

`{"lemma":"tailor","options":["butcher","barber","jeweller","janitor","miner"]}`

A good wrong option is a **near miss**: what a person with a vague idea of the
word might believe.

- Same kind of thing first: a job for a job, a disease for a disease, a fabric
  for a fabric, a way of speaking for a way of speaking, a bad quality for a bad
  quality. Then same field or setting, then same tone.
- If the definition says "a person who", "a device" or "a plant", at least two of the
  first three should too, so the right answer isn't the odd one out. Match
  positive with positive and negative with negative where you can.
- A word that looks or sounds like the target, or whose meaning people often
  mistake for it, is excellent.
- **Never also right.** A person who knows all four words well must not
  hesitate, in both directions: the option's definition must be false for the
  target, and the option word must not fit the target's definition, even loosely.
  No synonyms, no broader word that includes the target, no narrower example of it.
  Read both definitions before you choose. Opposites are fine, one at most.
- Same part of speech, at most 8 bands from the target. Within 4 is better when
  the meaning is equally close: a much more common word is easy to rule out.
- Don't lean on the same few words. None may be in the first three of more than
  6 targets.

When the pool has nothing of the same kind, take the closest in field, look or
tone; never fall back to random. Judge each word yourself: don't pick options with a
script or word-overlap score.
