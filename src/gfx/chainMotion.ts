import { clamp01, signature } from "../lib/ease";
import { shortHash } from "../lib/hash";
import { hashStringToSeed, mixSeed } from "../lib/prng";

export type BlockTone = "neutral" | "ok" | "bad" | "broken";

export interface ChainBlock {
  index: number;
  hashShort: string;
  prevShort: string;
  label: string;
  tone?: BlockTone;
}

export interface ChainEntry {
  act: string;
  tool: string;
  type: string;
  t: number;
  facts: Record<string, unknown>;
}

export const CHAIN_COPY = {
  seq: "seq",
  link: "link",
  prev: "prev link",
  ok: "link ok",
  altered: "altered",
  broken: "link broken",
  demo: "what verification would catch",
} as const;

export const CHAIN_GAP = 36;
export const CHAIN_ROW_GAP = 40;
export const BLOCK_MIN_W = 240;
export const BLOCK_MAX_W = 300;
export const BLOCK_H = 140;
export const FLIP_FRAMES = 12;
export const SWEEP_DELAY = 16;

const GENESIS = "00000000";

export function linkId(prev: string, content: string): string {
  const mixed = mixSeed(parseInt(prev, 16), hashStringToSeed(content));
  return shortHash(mixed.toString(16).padStart(8, "0"));
}

export function chainBlocks(entries: readonly ChainEntry[]): ChainBlock[] {
  let prev = GENESIS;
  return entries.map((e, index) => {
    const hashShort = linkId(prev, `${e.act}|${e.tool}|${e.type}|${e.t}|${JSON.stringify(e.facts)}`);
    const block: ChainBlock = { index, hashShort, prevShort: prev, label: e.type };
    prev = hashShort;
    return block;
  });
}

export function chainLayout(count: number, w: number) {
  const n = Math.max(1, count);
  const cols = Math.max(1, Math.min(n, Math.floor((w + CHAIN_GAP) / (BLOCK_MIN_W + CHAIN_GAP))));
  const rows = Math.ceil(n / cols);
  const blockW = Math.min(BLOCK_MAX_W, (w - (cols - 1) * CHAIN_GAP) / cols);
  const left = (w - cols * blockW - (cols - 1) * CHAIN_GAP) / 2;
  return {
    cols,
    rows,
    blockW,
    blockH: BLOCK_H,
    height: rows * BLOCK_H + (rows - 1) * CHAIN_ROW_GAP,
    slot: (i: number) => ({
      x: left + (i % cols) * (blockW + CHAIN_GAP),
      y: Math.floor(i / cols) * (BLOCK_H + CHAIN_ROW_GAP),
    }),
  };
}

export function chainReveal(frame: number, start: number, perBlock: number): number {
  return Math.max(0, (frame - start) / Math.max(1, perBlock));
}

export function tamperDemo(frame: number, at: number): { active: boolean; flip: number; flipped: boolean } {
  const flip = signature(clamp01((frame - at) / FLIP_FRAMES));
  return { active: frame >= at, flip, flipped: flip >= 0.5 };
}
