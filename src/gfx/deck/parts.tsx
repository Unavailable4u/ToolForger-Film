import React from "react";
import { fonts, theme } from "../../config/theme";

export type Tone = "plain" | "ok" | "warn" | "info";

const TONES: Record<Tone, { wash: string; line: string; fg: string; border: "solid" | "dashed" }> = {
  plain: { wash: theme.raised, line: theme.rule2, fg: theme.ink2, border: "solid" },
  ok: { wash: theme.okWash, line: theme.ok, fg: theme.okInk, border: "solid" },
  warn: { wash: theme.warnWash, line: theme.warn, fg: theme.warn, border: "dashed" },
  info: { wash: theme.infoWash, line: theme.info, fg: theme.info, border: "solid" },
};

const card: React.CSSProperties = {
  boxSizing: "border-box",
  background: theme.raised,
  border: `2px solid ${theme.rule2}`,
  borderRadius: 18,
  boxShadow: theme.liftShadow,
};

const monoLabel: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontWeight: 600,
  fontSize: 22,
  lineHeight: "30px",
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: theme.ink3,
  whiteSpace: "nowrap",
};

const Dot: React.FC<{ n: number; size?: number }> = ({ n, size = 44 }) => (
  <div
    style={{
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: theme.accent,
      color: theme.onAccent,
      fontFamily: fonts.mono,
      fontWeight: 600,
      fontSize: Math.max(22, Math.round(size / 2)),
      lineHeight: 1,
    }}
  >
    {n}
  </div>
);

export interface NumberDotProps {
  n: number;
  x: number;
  y: number;
  size?: number;
}

export const NumberDot: React.FC<NumberDotProps> = ({ n, x, y, size = 44 }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    <Dot n={n} size={size} />
  </div>
);

export interface DotLabelProps {
  n: number;
  label: string;
  x: number;
  y: number;
}

export const DotLabel: React.FC<DotLabelProps> = ({ n, label, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 10 }}>
    <div style={{ borderRadius: "50%", boxShadow: `0 0 0 4px ${theme.raised}, ${theme.liftShadow}` }}>
      <Dot n={n} />
    </div>
    <div
      style={{
        ...card,
        borderRadius: 999,
        height: 44,
        display: "flex",
        alignItems: "center",
        padding: "0 18px",
        fontFamily: fonts.mono,
        fontSize: 22,
        color: theme.ink,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  </div>
);

export interface PanelProps {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  dot?: number;
  children?: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({ x, y, w, h, label, dot, children }) => (
  <div style={{ ...card, position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", left: 28, top: 28, height: 44, display: "flex", alignItems: "center", gap: 16 }}>
      {dot === undefined ? null : <Dot n={dot} />}
      <div style={monoLabel}>{label}</div>
    </div>
    <div style={{ position: "absolute", left: 28, top: 92, width: w - 60, height: h - 124 }}>{children}</div>
  </div>
);

export interface ItemProps {
  n: number;
  title: string;
  detail: string;
  x: number;
  y: number;
  w: number;
  h?: number;
}

const oneLine: React.CSSProperties = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };

export const Item: React.FC<ItemProps> = ({ n, title, detail, x, y, w, h = 100 }) => (
  <div
    style={{
      ...card,
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      display: "flex",
      alignItems: "center",
      gap: 20,
      padding: "0 24px",
    }}
  >
    <Dot n={n} />
    <div style={{ minWidth: 0, flex: 1 }}>
      <div style={{ ...oneLine, fontFamily: fonts.sans, fontWeight: 600, fontSize: 32, lineHeight: "40px", color: theme.ink }}>{title}</div>
      <div style={{ ...oneLine, fontFamily: fonts.mono, fontSize: 22, lineHeight: "30px", color: theme.ink2 }}>{detail}</div>
    </div>
  </div>
);

export interface AccentBarProps {
  x: number;
  y: number;
  w: number;
  h?: number;
  children?: React.ReactNode;
}

export const AccentBar: React.FC<AccentBarProps> = ({ x, y, w, h = 96, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "0 32px",
      borderRadius: 18,
      background: theme.accent,
      color: theme.onAccent,
      fontFamily: fonts.display,
      fontWeight: 800,
      fontSize: 48,
      lineHeight: 1.1,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

export interface PillProps {
  tone?: Tone;
  x: number;
  y: number;
  children?: React.ReactNode;
}

export const Pill: React.FC<PillProps> = ({ tone = "plain", x, y, children }) => {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        height: 44,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        borderRadius: 999,
        border: `2px ${t.border} ${t.line}`,
        background: t.wash,
        color: t.fg,
        fontFamily: fonts.mono,
        fontWeight: 600,
        fontSize: 22,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};

export interface StripProps {
  x: number;
  y: number;
  w: number;
  tone?: Tone;
  children?: React.ReactNode;
}

export const Strip: React.FC<StripProps> = ({ x, y, w, tone = "warn", children }) => {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        boxSizing: "border-box",
        padding: "18px 28px",
        borderRadius: 18,
        border: `2px ${t.border} ${t.line}`,
        background: t.wash,
        color: theme.ink,
        fontFamily: fonts.sans,
        fontSize: 26,
        lineHeight: "34px",
      }}
    >
      {children}
    </div>
  );
};

export interface MonoLabelProps {
  x: number;
  y: number;
  children?: React.ReactNode;
}

export const MonoLabel: React.FC<MonoLabelProps> = ({ x, y, children }) => (
  <div style={{ ...monoLabel, position: "absolute", left: x, top: y }}>{children}</div>
);
