/**
 * The scoring model. Pure maths, no bank and no UI: see docs/method.md.
 *
 * A person's knowledge is a falling S-curve over the 43 frequency bands:
 *   K(b) = 1 / (1 + exp((x_b - theta) / slope)),  x_b = middle of band b
 * Each answer is right, wrong or "I don't know":
 *   knows the word   -> right, except for a small slip or a moment of doubt
 *   doesn't know it  -> guesses with probability g (right 1 time in 4),
 *                       otherwise says "I don't know"
 * theta, slope and g are estimated together on a grid. A wrong answer is
 * evidence of guessing, so it lowers the credit for right answers; "I don't
 * know" isn't, so it costs less. Size = sum over bands of 1,000 x K(b).
 */
export const BANDS = 43;
export const BAND_SIZE = 1000;
export const LIST_SIZE = BANDS * BAND_SIZE;
/** Chance that someone who knows the word still gets it wrong, or says "I don't know". */
const SLIP = 0.03;
const DOUBT = 0.03;
const LUCK = 0.25;

export type Outcome = 0 | 1 | 2; // right, wrong, don't know
export const RIGHT: Outcome = 0;
export const WRONG: Outcome = 1;
export const DONT_KNOW: Outcome = 2;
export type Answer = { band: number; outcome: Outcome };

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
const THETAS = range(-4, 62, 0.75);
const SLOPES = [0.8, 1.5, 2.5, 4, 6, 9, 13];
const GUESS = [0.02, 0.2, 0.4, 0.6, 0.8, 0.98];

/** Known share per curve (theta x slope) and band, and the size of each curve. */
const CURVES = THETAS.length * SLOPES.length;
const K = new Float64Array(CURVES * BANDS);
const SIZE = new Float64Array(CURVES);
/** Weight that makes the prior flat over vocabulary size rather than over theta. */
const PRIOR = new Float64Array(CURVES);
THETAS.forEach((theta, t) =>
  SLOPES.forEach((slope, s) => {
    const c = t * SLOPES.length + s;
    for (let b = 0; b < BANDS; b++) {
      const k = 1 / (1 + Math.exp((b + 0.5 - theta) / slope));
      K[c * BANDS + b] = k;
      SIZE[c] += k * BAND_SIZE;
    }
  }),
);
{
  const bins = 43;
  const count = new Float64Array(bins);
  const bin = (c: number) => Math.min(bins - 1, Math.floor((SIZE[c] / LIST_SIZE) * bins));
  for (let c = 0; c < CURVES; c++) count[bin(c)]++;
  for (let c = 0; c < CURVES; c++) PRIOR[c] = 1 / count[bin(c)];
}

function likelihood(k: number, g: number, o: Outcome): number {
  if (o === RIGHT) return k * (1 - SLIP - DOUBT) + (1 - k) * g * LUCK;
  if (o === WRONG) return k * SLIP + (1 - k) * g * (1 - LUCK);
  return k * DOUBT + (1 - k) * (1 - g);
}

export type Estimate = {
  /** Best estimate (posterior mean), in words. */
  size: number;
  /** 90% range. */
  low: number;
  high: number;
  /** Estimated share known in each band, 0-1. */
  curve: number[];
  /** Words known among the 5,000 most frequent (for the CEFR comparison). */
  first5k: number;
};

export class Model {
  /** Posterior over curve x guessing. */
  private w = new Float64Array(CURVES * GUESS.length);

  constructor(answers: readonly Answer[] = []) {
    for (let c = 0; c < CURVES; c++) for (let g = 0; g < GUESS.length; g++) this.w[c * GUESS.length + g] = PRIOR[c];
    this.normalise();
    for (const a of answers) this.add(a);
  }

  add({ band, outcome }: Answer): void {
    for (let c = 0; c < CURVES; c++) {
      const k = K[c * BANDS + band - 1];
      for (let g = 0; g < GUESS.length; g++) this.w[c * GUESS.length + g] *= likelihood(k, GUESS[g], outcome);
    }
    this.normalise();
  }

  private normalise(): void {
    let sum = 0;
    for (const x of this.w) sum += x;
    for (let i = 0; i < this.w.length; i++) this.w[i] /= sum;
  }

  /** Expected variance of the size after asking one more word from this band. */
  expectedVariance(band: number): number {
    let total = 0;
    for (const o of [RIGHT, WRONG, DONT_KNOW]) {
      let p = 0;
      let m = 0;
      let m2 = 0;
      for (let c = 0; c < CURVES; c++) {
        const k = K[c * BANDS + band - 1];
        const s = SIZE[c];
        let pc = 0;
        for (let g = 0; g < GUESS.length; g++) pc += this.w[c * GUESS.length + g] * likelihood(k, GUESS[g], o);
        p += pc;
        m += pc * s;
        m2 += pc * s * s;
      }
      if (p > 0) total += m2 - (m * m) / p;
    }
    return total;
  }

  estimate(): Estimate {
    const byCurve: [number, number][] = [];
    const curve = new Array<number>(BANDS).fill(0);
    let mean = 0;
    for (let c = 0; c < CURVES; c++) {
      let p = 0;
      for (let g = 0; g < GUESS.length; g++) p += this.w[c * GUESS.length + g];
      byCurve.push([SIZE[c], p]);
      mean += p * SIZE[c];
      for (let b = 0; b < BANDS; b++) curve[b] += p * K[c * BANDS + b];
    }
    byCurve.sort((a, b) => a[0] - b[0]);
    const quantile = (q: number) => {
      let acc = 0;
      for (const [s, p] of byCurve) if ((acc += p) >= q) return s;
      return byCurve[byCurve.length - 1][0];
    };
    return {
      size: mean,
      low: Math.min(quantile(0.05), mean),
      high: Math.max(quantile(0.95), mean),
      curve,
      first5k: curve.slice(0, 5).reduce((a, k) => a + k * BAND_SIZE, 0),
    };
  }
}

/** Round for display: never show more precision than the test has. */
export function roundSize(n: number): number {
  const step = n < 1000 ? 50 : n < 10000 ? 100 : 500;
  return Math.round(n / step) * step;
}
