function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

const colors = {
  paper: "#ece5d6",
  sheet: "#ece5d6",
  raised: "#f5f0e6",
  sunken: "#ded4c0",
  rule: "#cdc1aa",
  rule2: "#a89c85",

  ink: "#16120e",
  ink2: "#3b342b",
  ink3: "#6b6254",

  accent: "#c0102c",
  accentInk: "#c0102c",
  accent2: "#8f0a20",
  onAccent: "#f5f0e6",

  ok: "#1f5d49",
  okWash: "#e8ede4",
  okA: "#1f5d49",
  okB: "#4f806e",
  okC: "#8fb0a2",
  okInk: "#1f5d49",
  bad: "#c0102c",
  badWash: "#f2e3de",
  warn: "#7e5206",
  warnWash: "#eee3c5",
  onWarn: "#f5f0e6",
  info: "#24307a",
  infoWash: "#e3e3ed",

  termBg: "#0f0d0c",
  termFg: "#f1eadb",
  termDim: "#8f8576",

  grid: "rgba(22,18,14,.025)",
  glowA: "rgba(197,138,30,.08)",
  glowB: "rgba(192,16,44,.03)",
  glowRgb: "197,138,30",

  stageTop: "#ece5d6",
  stageBottom: "#ece5d6",
  hookBg: "#ece5d6",
} as const;

const okGradient = `linear-gradient(135deg, ${colors.okA}, ${colors.okB} 55%, ${colors.okC})`;

export function hatch(color: string = colors.bad, a = 0.16): string {
  return `repeating-linear-gradient(135deg, transparent 0 5px, ${alpha(color, a)} 5px 6px)`;
}

const hatchBad = hatch(colors.bad, 0.16);
const hatchWarn = hatch(colors.warn, 0.2);
const hatchInfo = hatch(colors.info, 0.16);

const stageGradient = colors.paper;

const appBackground = `radial-gradient(1100px 420px at 50% -180px, ${colors.glowA}, transparent 70%), ${colors.paper}`;

export const theme = {
  ...colors,
  okGradient,
  hatchBad,
  hatchWarn,
  hatchInfo,
  stageGradient,
  appBackground,
  appBackgroundSize: "auto",
  gridSize: 44,
  panelShadow: "0 1px 2px rgba(22,18,14,.07), 0 18px 36px -28px rgba(22,18,14,.48)",
  liftShadow: "0 1px 2px rgba(22,18,14,.08), 0 18px 36px -24px rgba(22,18,14,.24)",
} as const;

export type Theme = typeof theme;

export const shade = (a: number): string => `rgba(22,18,14,${a})`;
export const edgeLight = (a: number): string => `rgba(245,240,230,${Math.min(1, a)})`;
export const hair = (a: number): string => `rgba(205,193,170,${a})`;
export const glass = (a: number): string => `rgba(245,240,230,${a})`;
export const glassDeep = (a: number): string => `rgba(245,240,230,${a})`;
export const glassBad = (a: number): string => `rgba(192,16,44,${a})`;
export const scrim = (a: number): string => `rgba(236,229,214,${a})`;
export const veil = (a: number): string => `rgba(236,229,214,${a})`;
export const halo = (a: number): string => `rgba(22,18,14,${a})`;

export const FAMILY_SANS = "Source Serif";
export const FAMILY_SERIF = "Source Serif";
export const FAMILY_DISPLAY = "Besley";
export const FAMILY_MONO = "Plex Mono";

export const fonts = {
  sans: `"${FAMILY_SANS}", "Source Serif 4", Charter, Georgia, serif`,
  serif: `"${FAMILY_SERIF}", "Source Serif 4", Charter, Georgia, serif`,
  display: `"${FAMILY_DISPLAY}", "Clarendon", Georgia, serif`,
  mono: `"${FAMILY_MONO}", ui-monospace, "SF Mono", Menlo, Consolas, monospace`,
} as const;

export const type = {
  hook: 72,
  title: 150,
  captionMin: 56,
  captionMax: 76,
  callout: 24,
  uiMin: 22,
  monoLabelMin: 20,
} as const;

export const layout = {
  safeMargin: 96,
  captionBottom: 110,
} as const;
