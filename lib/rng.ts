/** Small seeded helpers, so a link with a seed always gives the same words. */

/** FNV-1a with a final mix; stable across browsers and Node. */
export function hash(seed: number, text: string): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return (h ^ (h >>> 15)) >>> 0;
}

/** Same items in an order that depends only on the seed and each item's key. */
export function seededOrder<T>(items: readonly T[], seed: number, key: (t: T) => string): T[] {
  return items
    .map((t) => ({ t, h: hash(seed, key(t)), k: key(t) }))
    .sort((a, b) => a.h - b.h || (a.k < b.k ? -1 : 1))
    .map((x) => x.t);
}

/** A number in [0, 1) for this seed and label. */
export const seeded = (seed: number, label: string) => hash(seed, label) / 0x1_0000_0000;

export const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
