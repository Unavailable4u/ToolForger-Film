export const FPS = 30;
export const BEAT = 15;
export const BAR = 60;
export const TOTAL = 5100;

export const sec = (s: number): number => Math.round(s * FPS);
export const beat = (n: number): number => n * BEAT;
export const bar = (n: number): number => n * BAR;
export const f = (n: number): number => n;

export const LOGICAL = { w: 1600, h: 900 } as const;
export const STAGE = { w: 1920, h: 1080 } as const;

export type SceneKey = "S0" | "S1" | "S2" | "S3" | "S4" | "S5" | "S6" | "S7" | "S8" | "S9";
export type PartKey = "S2a" | "S2b" | "S2c" | "S4a" | "S4b" | "S4c" | "S4d";

export interface SceneRange {
  id: SceneKey | PartKey;
  name: string;
  start: number;
  end: number;
  duration: number;
}

function range<K extends SceneKey | PartKey>(id: K, name: string, start: number, end: number): SceneRange & { id: K } {
  return { id, name, start, end, duration: end - start + 1 };
}

export const SCENES: Record<SceneKey, SceneRange & { id: SceneKey }> = {
  S0: range("S0", "Hook", 0, 299),
  S1: range("S1", "Title", 300, 599),
  S2: range("S2", "Forge", 600, 1499),
  S3: range("S3", "Reuse", 1500, 1859),
  S4: range("S4", "Attack", 1860, 3059),
  S5: range("S5", "Session", 3060, 3659),
  S6: range("S6", "Ledger", 3660, 4079),
  S7: range("S7", "Measured", 4080, 4439),
  S8: range("S8", "Architecture", 4440, 4919),
  S9: range("S9", "Outro", 4920, 5099),
};

export const PARTS: Record<PartKey, SceneRange & { id: PartKey }> = {
  S2a: range("S2a", "Find and write", 600, 899),
  S2b: range("S2b", "Gates one to four", 900, 1199),
  S2c: range("S2c", "Skip, contain, promote, run", 1200, 1499),
  S4a: range("S4a", "Poisoned file, caught at G1", 1860, 2159),
  S4b: range("S4b", "The quiet variant", 2160, 2459),
  S4c: range("S4c", "Decoys at G6", 2460, 2759),
  S4d: range("S4d", "The honest tool", 2760, 3059),
};

export const SCENE_ORDER: readonly SceneKey[] = ["S0", "S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9"];
export const PART_ORDER: readonly PartKey[] = ["S2a", "S2b", "S2c", "S4a", "S4b", "S4c", "S4d"];

export function sceneAt(frame: number): SceneRange & { id: SceneKey } {
  const fr = Math.min(TOTAL - 1, Math.max(0, Math.floor(frame)));
  for (const key of SCENE_ORDER) {
    const s = SCENES[key];
    if (fr >= s.start && fr <= s.end) return s;
  }
  return SCENES.S9;
}

export function partAt(frame: number): (SceneRange & { id: PartKey }) | null {
  for (const key of PART_ORDER) {
    const p = PARTS[key];
    if (frame >= p.start && frame <= p.end) return p;
  }
  return null;
}

export const CUT_FRAMES: readonly number[] = [
  60, 180, 300, 420, 600, 900, 1200, 1500, 1860, 2160, 2460, 2760, 3060, 3660, 4080, 4440, 4920,
];
