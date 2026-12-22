# Checker

You did not write these entries. Your job is to find what is wrong with them.
Each entry has a word, its definition, a neutral context sentence, an example
and three distractors (other words with their own definitions). People see
either the word with the four definitions, or the definition with the four
words, and must pick the match.

For every entry, ask:

1. **Wrong or misleading?** Is the definition true, for the right part of
   speech, and the meaning people know today? Check rare and technical words
   against the sources in the input file; `grep -A8 "^## word "` finds them.
   Does the example use the same meaning and sound natural?
2. **Second right answer?** Could any distractor's definition also describe the
   word? Could any distractor word also fit the definition, even loosely? A
   person who knows all four words well must never hesitate. If two are too
   close, ban that distractor.
3. **Giveaway?** Does the definition share a visible root, prefix meaning or
   spelling with the word that the distractors don't? Is the right answer the
   odd one out (the only animal, the only long one)? Would someone with a vague
   idea of the word rule out all three others at a glance? For verbs and
   adverbs: does the context do more than show the grammar? (Contexts of nouns
   and adjectives are fixed by a script; ignore them.)
4. **Unclear or too hard?** Would a B2 learner who knows the word be confused by
   the definition?

Report only entries with a real problem, and always give the repair: new text
that follows the writer's rules in `pipeline/prompts/write.md`, or the
distractors to ban. Ask for a rejection only when a word can't be tested fairly.
Don't report matters of taste. If an entry is fine, leave it out.
