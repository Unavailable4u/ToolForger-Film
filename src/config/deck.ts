import { CUT_TOTAL, toOutput } from "./edit";
import { FILM_SCRIPT } from "./script";

export const MAX_SLIDES = 10;

export const DECK = {
  margin: 96,
  kickerY: 84,
  headlineY: 132,
  contentX: 96,
  contentW: 1728,
  contentBottom: 930,
  footnoteY: 948,
  pageY: 1008,
} as const;

export const DENSITY = {
  headlineWords: 12,
  subWords: 20,
  bodyWordsMax: 60,
  bodyWordsMin: 12,
  listItems: 5,
} as const;

export const SETTLED = 240;

export const contentTop = (headlineLines: 1 | 2): number => (headlineLines === 2 ? 430 : 340);

export function momentOut(markerId: string, nth = 0, plus = 0): number {
  const marker = FILM_SCRIPT.markers.filter((m) => m.id === markerId)[nth];
  if (!marker) throw new Error(`momentOut: the film script has no marker "${markerId}" at index ${nth}`);
  const out = toOutput(marker.frame);
  if (out === null) {
    throw new Error(`momentOut: marker "${markerId}" at index ${nth} is film frame ${marker.frame}, which is not in the cut`);
  }
  const frame = out + plus;
  if (frame < 0 || frame >= CUT_TOTAL) {
    throw new Error(`momentOut: output frame ${frame} for marker "${markerId}" is not in the cut`);
  }
  return frame;
}

export type CopyValue = string | readonly CopyValue[] | { readonly [key: string]: CopyValue };

export interface DeckCopy {
  kicker: string;
  headline: { plain: string; accent: string };
  sub: string;
  body: CopyValue;
}
