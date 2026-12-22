import { BANDS, type Answer, type Outcome } from "./model";
import { modeBySlug, MODES, type ModeSlug } from "./plan";

/**
 * Result and challenge links: /r/<code> and /c/<code>.
 *
 * The code holds the whole test, so the server can recompute the score and a
 * friend can get exactly the same words. Base64url of:
 *
 *   byte  0     version (1)
 *   byte  1     mode, as an index in MODES
 *   byte  2     bank revision
 *   bytes 3-6   seed
 *   then one byte per question: (band - 1) << 2 | outcome (right, wrong, don't know)
 *   last byte   CRC-8
 *
 * MODES may grow but never be reordered. A change to the scoring or to word
 * selection that alters old links needs a new version.
 */
export type Result = { mode: ModeSlug; rev: number; seed: number; answers: Answer[] };

const VERSION = 1;
const HEADER = 7;

function crc8(bytes: Uint8Array, end: number): number {
  let crc = 0;
  for (let i = 0; i < end; i++) {
    crc ^= bytes[i];
    for (let k = 0; k < 8; k++) crc = crc & 0x80 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
  }
  return crc;
}

export function encodeResult(r: Result): string {
  const b = new Uint8Array(HEADER + r.answers.length + 1);
  b[0] = VERSION;
  b[1] = MODES.findIndex((m) => m.slug === r.mode);
  b[2] = r.rev;
  new DataView(b.buffer).setUint32(3, r.seed);
  r.answers.forEach((a, i) => (b[HEADER + i] = ((a.band - 1) << 2) | a.outcome));
  b[b.length - 1] = crc8(b, b.length - 1);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Returns null for anything that isn't a complete, untouched code. */
export function decodeResult(code: string): Result | null {
  if (!/^[A-Za-z0-9_-]{12,400}$/.test(code)) return null;
  let b: Uint8Array;
  try {
    b = Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
  if (b.length <= HEADER + 1 || b[0] !== VERSION || crc8(b, b.length - 1) !== b[b.length - 1]) return null;
  const mode = MODES[b[1]];
  if (!mode || b[2] < 1) return null;
  const answers: Answer[] = [...b.slice(HEADER, -1)].map((x) => ({ band: (x >> 2) + 1, outcome: (x & 3) as Outcome }));
  if (answers.some((a) => a.band > BANDS || a.outcome > 2)) return null;
  const n = answers.length;
  const max = modeBySlug(mode.slug)!.length;
  if (mode.slug === "adaptive" ? n > max || n % 24 !== 0 : n !== max) return null;
  const result = { mode: mode.slug, rev: b[2], seed: new DataView(b.buffer).getUint32(3), answers };
  return encodeResult(result) === code ? result : null;
}
