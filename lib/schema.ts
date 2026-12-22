import { z } from "zod";
import { BANDS } from "./model";

export const POS = ["noun", "verb", "adj", "adv"] as const;
export const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

/** One word in the bank: content/words/band-NN.json holds an array of these, by rank. */
export const wordSchema = z.strictObject({
  lemma: z.string().regex(/^[a-z]{3,}$/),
  pos: z.enum(POS),
  /** Rank in content/wordlist/lemmas.tsv. The band is ceil(rank / 1000). */
  rank: z.int().min(1).max(BANDS * 1000),
  /** The writer's estimate of the level where learners meet the word. Not used for scoring. */
  cefr: z.enum(CEFR),
  /** Our own learner-style definition of the most common sense. */
  definition: z.string().min(8).max(110).regex(/^[a-z(]/, "starts in lower case").regex(/[^.;:,\s]$/, "has no closing punctuation"),
  /** Shown in the test. Uses the word but doesn't give the meaning away. */
  context: z.string().min(10).max(110).regex(/^[A-Z"'].*[.?!]["']?$/, "is a full sentence"),
  /** Shown after answering, in practice and results. Makes the meaning clear. */
  example: z.string().min(15).max(160).regex(/^[A-Z"'].*[.?!]["']?$/, "is a full sentence"),
  /** Three bank words of the same part of speech and a similar band. */
  distractors: z.array(z.string().regex(/^[a-z]+$/)).length(3),
  /** The Open English WordNet synset the sense is grounded in. */
  synset: z.string().regex(/^oewn-\d{8}-[nvasr]$/),
  /** Bank revision that added the word. Links pin it, so old challenges keep their word set. */
  rev: z.int().min(1).max(255),
});
export type Word = z.infer<typeof wordSchema>;
export const bandOf = (rank: number) => Math.ceil(rank / 1000);
