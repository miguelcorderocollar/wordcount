import type { Answer } from "./model";
import { exerciseAt, type Exercise } from "./plan";
import { seededOrder } from "./rng";
import { bandOf, type Word } from "./schema";

/** What the app needs of each word (see scripts/validate.mts). */
export type BankWord = Omit<Word, "cefr" | "synset">;

/** The bank is its own chunk: only the test, practice and missed-word lists load it. */
export async function loadBank(): Promise<Bank> {
  return new Bank((await import("./generated/bank.json")).default as BankWord[]);
}

export type Question = { word: BankWord; exercise: Exercise; options: BankWord[]; right: number };

export class Bank {
  readonly rev: number;
  private byLemma: Map<string, BankWord>;

  constructor(readonly words: readonly BankWord[]) {
    this.rev = Math.max(...words.map((w) => w.rev));
    this.byLemma = new Map(words.map((w) => [w.lemma, w]));
  }

  get(lemma: string): BankWord | undefined {
    return this.byLemma.get(lemma);
  }

  /** Words of each band in test order for this seed. Words newer than `rev` are left out, so old links keep their set. */
  deck(seed: number, rev = this.rev): Deck {
    return new Deck(this, seed, rev);
  }

  question(word: BankWord, exercise: Exercise, seed: number): Question {
    const options = seededOrder([word, ...word.distractors.map((d) => this.byLemma.get(d)!)], seed, (w) => `${word.lemma}/${w.lemma}`);
    return { word, exercise, options, right: options.indexOf(word) };
  }
}

export class Deck {
  private bands = new Map<number, BankWord[]>();
  constructor(private bank: Bank, readonly seed: number, readonly rev: number) {
    const pool = bank.words.filter((w) => w.rev <= rev);
    for (const w of seededOrder(pool, seed, (x) => x.lemma)) {
      const b = bandOf(w.rank);
      this.bands.set(b, [...(this.bands.get(b) ?? []), w]);
    }
  }

  available = (band: number) => this.bands.get(band)?.length ?? 0;

  /** The word asked at `index` when the bands so far were `sequence`. */
  question(sequence: readonly number[], index: number): Question | null {
    const band = sequence[index];
    const nth = sequence.slice(0, index).filter((b) => b === band).length;
    const word = this.bands.get(band)?.[nth];
    return word ? this.bank.question(word, exerciseAt(index), this.seed) : null;
  }

  /** Words not known in a finished test, in the order they were asked. */
  missed(answers: readonly Answer[]): BankWord[] {
    const sequence = answers.map((a) => a.band);
    return answers.flatMap((a, i) => (a.outcome === 0 ? [] : (this.question(sequence, i)?.word ?? [])));
  }
}
