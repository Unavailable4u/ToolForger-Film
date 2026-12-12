export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const DESK = { w: 1600, h: 900 } as const;

export const TERMINAL: Rect = { x: 16, y: 24, w: 664, h: 852 };
export const DASH: Rect = { x: 696, y: 24, w: 888, h: 852 };

export const TERMINAL_PARTS = {
  titleH: 40,
  pad: 16,
  fontPx: 14,
  lineH: 20,
  cols: 84,
} as const;

export const DASH_PARTS = {
  headerH: 56,
  hairlineH: 2,
  pad: 20,
} as const;

export const TERMINAL_BODY: Rect = {
  x: TERMINAL.x,
  y: TERMINAL.y + TERMINAL_PARTS.titleH,
  w: TERMINAL.w,
  h: TERMINAL.h - TERMINAL_PARTS.titleH,
};

export const DASH_HEADER: Rect = { x: DASH.x, y: DASH.y, w: DASH.w, h: DASH_PARTS.headerH + DASH_PARTS.hairlineH };

export const DASH_MAIN: Rect = {
  x: DASH.x,
  y: DASH.y + DASH_PARTS.headerH + DASH_PARTS.hairlineH,
  w: DASH.w,
  h: DASH.h - DASH_PARTS.headerH - DASH_PARTS.hairlineH,
};

export const DASH_INNER: Rect = {
  x: DASH_MAIN.x + DASH_PARTS.pad,
  y: DASH_MAIN.y + DASH_PARTS.pad,
  w: DASH_MAIN.w - 2 * DASH_PARTS.pad,
  h: DASH_MAIN.h - 2 * DASH_PARTS.pad,
};

export const DASH_ROUTES = ["registry", "approvals", "sessions", "wanted", "attacks", "bench", "live", "version"] as const;
export type DashRoute = (typeof DASH_ROUTES)[number];

export const DASH_NAV: readonly { route: Exclude<DashRoute, "version">; label: string }[] = [
  { route: "registry", label: "Registry" },
  { route: "approvals", label: "Approvals" },
  { route: "sessions", label: "Sessions" },
  { route: "wanted", label: "Wanted" },
  { route: "attacks", label: "Attack Lab" },
  { route: "bench", label: "Benchmark" },
  { route: "live", label: "Live" },
];

export function band(parent: Rect, from: number, to: number): Rect {
  return { x: parent.x, y: parent.y + parent.h * from, w: parent.w, h: parent.h * (to - from) };
}

export function column(parent: Rect, from: number, to: number): Rect {
  return { x: parent.x + parent.w * from, y: parent.y, w: parent.w * (to - from), h: parent.h };
}
