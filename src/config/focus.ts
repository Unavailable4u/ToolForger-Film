import { DASH, DASH_HEADER, DASH_INNER, DASH_MAIN, DESK, TERMINAL, TERMINAL_BODY, band, column, type Rect } from "./layout";

export type { Rect };

export const WINDOW = DESK;

export type FocusName =
  | "fullDesk"
  | "terminal"
  | "terminalHead"
  | "terminalBody"
  | "terminalTail"
  | "dashboard"
  | "dashHeader"
  | "dashNav"
  | "dashMain"
  | "dashTop"
  | "dashMiddle"
  | "dashBottom"
  | "dashLeft"
  | "dashRight";

export type FocusTarget = FocusName | Rect;

export const FOCUS_NAMES: readonly FocusName[] = [
  "fullDesk",
  "terminal",
  "terminalHead",
  "terminalBody",
  "terminalTail",
  "dashboard",
  "dashHeader",
  "dashNav",
  "dashMain",
  "dashTop",
  "dashMiddle",
  "dashBottom",
  "dashLeft",
  "dashRight",
];

export const FOCUS: Record<FocusName, Rect> = {
  fullDesk: { x: 0, y: 0, w: DESK.w, h: DESK.h },
  terminal: TERMINAL,
  terminalHead: band(TERMINAL_BODY, 0, 0.34),
  terminalBody: TERMINAL_BODY,
  terminalTail: band(TERMINAL_BODY, 0.6, 1),
  dashboard: DASH,
  dashHeader: DASH_HEADER,
  dashNav: { x: DASH.x + 150, y: DASH_HEADER.y, w: DASH.w - 150, h: DASH_HEADER.h },
  dashMain: DASH_MAIN,
  dashTop: band(DASH_INNER, 0, 0.34),
  dashMiddle: band(DASH_INNER, 0.33, 0.67),
  dashBottom: band(DASH_INNER, 0.66, 1),
  dashLeft: column(DASH_INNER, 0, 0.5),
  dashRight: column(DASH_INNER, 0.5, 1),
};

export function focusRect(target: FocusTarget): Rect {
  if (typeof target !== "string") return target;
  const r = FOCUS[target];
  if (!r) throw new Error(`focusRect: unknown focus "${target}"`);
  return r;
}

export function rectCenter(r: Rect): { x: number; y: number } {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function rectPoint(r: Rect, fx: number, fy: number): { x: number; y: number } {
  return { x: r.x + r.w * fx, y: r.y + r.h * fy };
}
