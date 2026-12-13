import type { railCopy } from "./copy/rail";

export type RailKey = keyof typeof railCopy.lines;

export type RailActive = "wellknown" | "sandcovery" | "boxlite" | "person" | "none";

export interface RailRow {
  from: number;
  to: number;
  active: RailActive;
  copyKey: RailKey;
  x?: number;
  bottom?: number;
}

export const RAIL_HEIGHT = 56;
export const RAIL_X = 48;
export const RAIL_BOTTOM = 20;

export const RAIL_ROWS: readonly RailRow[] = [
  { from: 600, to: 749, active: "wellknown", copyKey: "wellknown" },
  { from: 750, to: 1349, active: "none", copyKey: "local" },
  { from: 1350, to: 1499, active: "person", copyKey: "consent" },
  { from: 1500, to: 1859, active: "none", copyKey: "reuse" },
  { from: 1860, to: 2459, active: "none", copyKey: "second" },
  { from: 2460, to: 2759, active: "none", copyKey: "decoys" },
  { from: 2760, to: 3059, active: "person", copyKey: "verified" },
  { from: 3660, to: 4079, active: "person", copyKey: "ledger" },
];

export function railRowAt(sourceFrame: number): RailRow | null {
  return RAIL_ROWS.find((row) => sourceFrame >= row.from && sourceFrame <= row.to) ?? null;
}
