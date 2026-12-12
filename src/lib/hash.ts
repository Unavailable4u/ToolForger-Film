import { mixSeed, randInt } from "./prng";
const HEX_LOWER = "0123456789abcdef";
const HEX_UPPER = "0123456789ABCDEF";
const IS_HEX = /^[0-9a-fA-F]$/;
export const HASH_SCRAMBLE_FRAMES = 2;
export function lockedCount(finalHex: string | number, frame: number, startFrame: number, lockFrames: number): number {
  const n = typeof finalHex === "number" ? finalHex : finalHex.length;
  const p = lockFrames > 0 ? (frame - startFrame) / lockFrames : frame >= startFrame ? 1 : 0;
  if (p <= 0) return 0;
  if (p >= 1) return n;
  return Math.floor(p * n);
}
export function lockHex(finalHex: string, frame: number, startFrame: number, lockFrames: number, seed = 0): string {
  const n = finalHex.length;
  const locked = lockedCount(n, frame, startFrame, lockFrames);
  if (locked >= n) return finalHex;
  const digits = /[A-F]/.test(finalHex) && !/[a-f]/.test(finalHex) ? HEX_UPPER : HEX_LOWER;
  let out = finalHex.slice(0, locked);
  for (let i = locked; i < n; i++) {
    const ch = finalHex[i];
    if (!IS_HEX.test(ch)) {
      out += ch;
      continue;
    }
    const tick = Math.floor((frame + (i & 1)) / HASH_SCRAMBLE_FRAMES);
    out += digits[randInt(mixSeed(mixSeed(seed, tick), i), 0, 15)];
  }
  return out;
}
export function shortHash(h: string, n = 8): string {
  return h.slice(0, Math.max(0, n));
}
