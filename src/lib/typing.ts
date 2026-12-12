import { FPS } from "../config/timeline";
import { hashStringToSeed, mixSeed, rand } from "./prng";
export interface TypingOpts {
  cps?: number;
  jitter?: number;
  seed?: number;
  pausePunct?: number;
  pauseSpace?: number;
  fps?: number;
}
interface Schedule {
  chars: string[];
  times: Float64Array;
}
const PUNCT = new Set([",", ".", ";", ":", "!", "?", ")", "]", "}", "-"]);
const CACHE_LIMIT = 128;
const cache = new Map<string, Schedule>();
function schedule(text: string, opts: TypingOpts | undefined): Schedule {
  const cps = opts?.cps ?? 38;
  const jitter = opts?.jitter ?? 0.4;
  const pausePunct = opts?.pausePunct ?? 2.6;
  const pauseSpace = opts?.pauseSpace ?? 0.7;
  const fps = opts?.fps ?? FPS;
  const seed = mixSeed(opts?.seed ?? 0, hashStringToSeed(text));
  if (!(cps > 0)) throw new Error(`typing: cps must be positive (got ${cps})`);
  const key = `${seed}|${cps}|${jitter}|${pausePunct}|${pauseSpace}|${fps}|${text}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const chars = Array.from(text);
  const times = new Float64Array(chars.length);
  const base = fps / cps;
  let t = 0;
  for (let i = 0; i < chars.length; i++) {
    times[i] = t;
    const r = rand(mixSeed(seed, i));
    let delay = base * (1 + jitter * (2 * r - 1));
    const ch = chars[i];
    if (ch === " ") delay += pauseSpace * (0.5 + rand(mixSeed(seed ^ 0x2545f491, i)));
    else if (PUNCT.has(ch)) delay += pausePunct * (0.6 + 0.8 * rand(mixSeed(seed ^ 0x2545f491, i)));
    t += delay;
  }
  const out: Schedule = { chars, times };
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(key, out);
  return out;
}
export function typedCount(fullText: string, frame: number, startFrame: number, opts?: TypingOpts): number {
  const { times } = schedule(fullText, opts);
  const t = frame - startFrame;
  let lo = 0;
  let hi = times.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (times[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
export function typedText(fullText: string, frame: number, startFrame: number, opts?: TypingOpts): string {
  const n = typedCount(fullText, frame, startFrame, opts);
  if (n <= 0) return "";
  const { chars } = schedule(fullText, opts);
  return n >= chars.length ? fullText : chars.slice(0, n).join("");
}
export function typingEndFrame(fullText: string, startFrame: number, opts?: TypingOpts): number {
  const { times } = schedule(fullText, opts);
  if (times.length === 0) return startFrame;
  return Math.ceil(startFrame + times[times.length - 1]);
}
export function caretVisible(frame: number): boolean {
  const phase = Math.floor(frame / 16);
  return ((phase % 2) + 2) % 2 === 0;
}
export function typingCaret(fullText: string, frame: number, startFrame: number, opts?: TypingOpts): boolean {
  const end = typingEndFrame(fullText, startFrame, opts);
  if (frame < end) return true;
  return caretVisible(frame - end);
}
