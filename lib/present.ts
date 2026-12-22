import type { Answer, Estimate } from "./model";
import { BANDS } from "./model";

/** Plain-language pieces of the result, shared by the page, the share card and the share text. */
export const fmt = (n: number) => n.toLocaleString("en");
export const round100 = (n: number) => Math.round(n / 100) * 100;

export function headline(e: Estimate) {
  const size = round100(e.size);
  return { size, low: Math.min(size, round100(e.low)), high: Math.max(size, round100(e.high)) };
}

export const shareText = (size: number) => `I know about ${fmt(size)} English words. How many do you know?`;
export const challengeText = (size: number) => `I know about ${fmt(size)} English words. Can you beat me? You get the same words I did.`;

/** First band where fewer than half the words are known, or 0. */
export const dropBand = (curve: readonly number[]) => curve.findIndex((k) => k < 0.5) + 1;

export function curveSentence(curve: readonly number[]): string {
  const nearlyAll = curve.findIndex((k) => k < 0.9) === -1 ? BANDS : curve.findIndex((k) => k < 0.9);
  const drop = dropBand(curve);
  const parts: string[] = [];
  if (nearlyAll > 0) parts.push(`You know nearly all of the first ${fmt(nearlyAll * 1000)} words.`);
  if (drop === 1) parts.push("You know fewer than half of the first 1,000 words.");
  else if (drop > 1) parts.push(`After ${fmt((drop - 1) * 1000)}, it's fewer than half.`);
  else parts.push("Even among the rarest words, you know at least half.");
  return parts.join(" ");
}

export const askedBands = (answers: readonly Answer[]) => new Set(answers.map((a) => a.band));
