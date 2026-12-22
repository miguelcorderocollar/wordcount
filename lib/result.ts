import { cache } from "react";
import { decodeResult } from "./code";
import { Model } from "./model";
import { headline } from "./present";
import { levelFor } from "./norms";

/** Decode a link and recompute its score. The number is never stored in the link, so it can't be edited. */
export const readResult = cache((code: string) => {
  const result = decodeResult(code);
  if (!result) return null;
  const estimate = new Model(result.answers).estimate();
  const h = headline(estimate);
  return { result, estimate, ...h, level: levelFor(h.size) };
});
