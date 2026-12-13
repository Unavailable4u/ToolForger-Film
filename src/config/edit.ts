export type InsertId = "open" | "wellknown" | "sandcovery" | "boxlite";

export interface FilmSegment {
  kind: "film";
  from: number;
  to: number;
  fadeOut?: number;
}

export interface InsertSegment {
  kind: "insert";
  id: InsertId;
  length: number;
}

export type Segment = FilmSegment | InsertSegment;

export const CUT: readonly Segment[] = [
  { kind: "insert", id: "open", length: 300 },
  { kind: "film", from: 600, to: 749 },
  { kind: "insert", id: "wellknown", length: 300 },
  { kind: "film", from: 750, to: 1349 },
  { kind: "insert", id: "sandcovery", length: 300 },
  { kind: "insert", id: "boxlite", length: 240 },
  { kind: "film", from: 1350, to: 3059 },
  { kind: "film", from: 3672, to: 4079, fadeOut: 8 },
  { kind: "film", from: 4440, to: 5099 },
];

export const segmentLength = (segment: Segment): number =>
  segment.kind === "film" ? segment.to - segment.from + 1 : segment.length;

export const outStarts: readonly number[] = CUT.map((_, i) => CUT.slice(0, i).reduce((sum, s) => sum + segmentLength(s), 0));

export const CUT_TOTAL: number = CUT.reduce((sum, s) => sum + segmentLength(s), 0);

export const CUT_JOINS: readonly number[] = outStarts.slice(1);

export interface CutPosition {
  segment: Segment;
  index: number;
  start: number;
  length: number;
  offset: number;
}

export function segmentAt(outputFrame: number): CutPosition {
  const frame = Math.min(CUT_TOTAL - 1, Math.max(0, Math.floor(outputFrame)));
  let index = CUT.length - 1;
  while (index > 0 && outStarts[index] > frame) index--;
  const segment = CUT[index];
  const start = outStarts[index];
  return { segment, index, start, length: segmentLength(segment), offset: frame - start };
}

export function toOutput(sourceFrame: number): number | null {
  for (let i = 0; i < CUT.length; i++) {
    const s = CUT[i];
    if (s.kind === "film" && sourceFrame >= s.from && sourceFrame <= s.to) return outStarts[i] + sourceFrame - s.from;
  }
  return null;
}

export function toSource(outputFrame: number): number | null {
  const { segment, offset } = segmentAt(outputFrame);
  return segment.kind === "film" ? segment.from + offset : null;
}
