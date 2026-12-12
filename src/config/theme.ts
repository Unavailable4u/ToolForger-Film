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
  paper: "#0a0a0c",
  sheet: "#121216",
  raised: "#17171d",
  sunken: "#08080b",
  rule: "#26262e",
  rule2: "#353541",

  ink: "#f2f1ed",
  ink2: "#b4b2ab",
  ink3: "#8e8c86",

  accent: "#f01a49",
  accentInk: "#ff7a96",
  accent2: "#a78bfa",
  onAccent: "#ffffff",

  ok: "#5b9dff",
  okWash: "#1c2537",
  okA: "#1f46d9",
  okB: "#3f86ff",
  okC: "#86bcff",
  okInk: "#86bcff",
  bad: "#ff5a4f",
  badWash: "#2c1a1c",
  warn: "#f59e0b",
  warnWash: "#2b2115",
  onWarn: "#1b1405",
  info: "#b39cff",
  infoWash: "#292537",

  termBg: "#08080b",
  termFg: "#f2f1ed",
  termDim: "#8e8c86",

  grid: "rgba(255,32,82,.03)",
  glowA: "rgba(255,32,82,.09)",
  glowB: "rgba(167,139,250,.06)",
  glowRgb: "255,32,82",

  stageTop: "#08080b",
  stageBottom: "#121216",
  hookBg: "#050505",
} as const;

const okGradient = `linear-gradient(135deg, ${colors.okA}, ${colors.okB} 55%, ${colors.okC})`;

export function hatch(color: string = colors.bad, a = 0.16): string {
  return `repeating-linear-gradient(135deg, transparent 0 5px, ${alpha(color, a)} 5px 6px)`;
}

const hatchBad = hatch(colors.bad, 0.16);
const hatchWarn = hatch(colors.warn, 0.2);
const hatchInfo = hatch(colors.info, 0.16);

const stageGradient = `linear-gradient(180deg, ${colors.stageTop}, ${colors.stageBottom})`;

const appBackground =
  `radial-gradient(1100px 560px at 14% -10%, ${colors.glowA}, transparent 62%), ` +
  `radial-gradient(900px 500px at 104% 0%, ${colors.glowB}, transparent 60%), ` +
  `linear-gradient(${colors.grid} 1px, transparent 1px), ` +
  `linear-gradient(90deg, ${colors.grid} 1px, transparent 1px)`;

export const theme = {
  ...colors,
  okGradient,
  hatchBad,
  hatchWarn,
  hatchInfo,
  stageGradient,
  appBackground,
  appBackgroundSize: "auto, auto, 44px 44px, 44px 44px",
  gridSize: 44,
  panelShadow: "0 1px 0 rgba(255,255,255,.04) inset, 0 20px 40px -28px rgba(0,0,0,.9)",
  liftShadow: "0 30px 80px -24px rgba(0,0,0,.85)",
} as const;

export type Theme = typeof theme;

export const shade = (a: number): string => `rgba(0,0,0,${a})`;
export const edgeLight = (a: number): string => `rgba(255,255,255,${Math.min(1, a)})`;
export const hair = (a: number): string => `rgba(255,255,255,${a})`;
export const glass = (a: number): string => `rgba(18,18,22,${a})`;
export const glassDeep = (a: number): string => `rgba(12,12,16,${a})`;
export const glassBad = (a: number): string => `rgba(30,16,18,${a})`;
export const scrim = (a: number): string => `rgba(5,5,6,${a})`;
export const veil = (a: number): string => `rgba(0,0,0,${a})`;
export const halo = (a: number): string => `rgba(0,0,0,${a})`;

export const FAMILY_SANS = "Inter";
export const FAMILY_SERIF = "CMU Serif";
export const FAMILY_MONO = "CMU Typewriter Text";

export const fonts = {
  sans: `"${FAMILY_SANS}", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
  serif: `"${FAMILY_SERIF}", "Latin Modern Roman", "Computer Modern", "Times New Roman", Georgia, serif`,
  mono: `"${FAMILY_MONO}", "Latin Modern Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`,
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
