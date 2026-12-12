import React from "react";
import { alpha, fonts, theme } from "../config/theme";

export type Tone = "mute" | "ok" | "bad" | "warn" | "info";

export interface ToneStyle {
  fg: string;
  border: string;
  wash: string;
  hatch: string | null;
}

export const TONES: Record<Tone, ToneStyle> = {
  mute: { fg: theme.ink3, border: theme.rule2, wash: "transparent", hatch: null },
  ok: { fg: theme.ok, border: theme.ok, wash: theme.okWash, hatch: null },
  bad: { fg: theme.bad, border: theme.bad, wash: theme.badWash, hatch: theme.hatchBad },
  warn: { fg: theme.warn, border: theme.warn, wash: theme.warnWash, hatch: null },
  info: { fg: theme.info, border: theme.info, wash: theme.infoWash, hatch: null },
};

export const Chip: React.FC<{ tone: Tone; children?: React.ReactNode }> = ({ tone, children }) => {
  const t = TONES[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        fontFamily: fonts.sans,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: 1,
        padding: "4px 10px",
        borderRadius: 999,
        border: `1px solid ${t.border}`,
        color: t.fg,
        backgroundColor: t.wash,
        backgroundImage: t.hatch ?? undefined,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
};

export const Card: React.FC<{ title?: string; children?: React.ReactNode; pad?: number }> = ({
  title,
  children,
  pad = 16,
}) => (
  <div
    style={{
      background: theme.raised,
      border: `1px solid ${theme.rule}`,
      borderRadius: 8,
      padding: pad,
      fontFamily: fonts.sans,
      color: theme.ink,
      boxSizing: "border-box",
    }}
  >
    {title !== undefined && (
      <div style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.2, color: theme.ink, marginBottom: 12 }}>{title}</div>
    )}
    {children}
  </div>
);

export type BtnKind = "primary" | "ghost" | "danger";

const BTN: Record<BtnKind, { idle: React.CSSProperties; pressed: React.CSSProperties }> = {
  primary: {
    idle: { borderColor: theme.accent, color: theme.accent, background: theme.raised, fontWeight: 500 },
    pressed: { borderColor: theme.accent, color: theme.onAccent, background: theme.accent, fontWeight: 500 },
  },
  ghost: {
    idle: { borderColor: theme.rule, color: theme.ink, background: theme.raised, fontWeight: 400 },
    pressed: {
      borderColor: theme.accentInk,
      color: theme.ink,
      background: alpha(theme.accent, 0.08),
      fontWeight: 400,
    },
  },
  danger: {
    idle: { borderColor: theme.bad, color: theme.bad, background: theme.raised, fontWeight: 500 },
    pressed: { borderColor: theme.bad, color: theme.onAccent, background: theme.bad, fontWeight: 500 },
  },
};

export const Btn: React.FC<{ kind: BtnKind; children?: React.ReactNode; pressed?: boolean }> = ({
  kind,
  children,
  pressed = false,
}) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: fonts.sans,
      fontSize: 15,
      lineHeight: 1.2,
      padding: "7px 14px",
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      whiteSpace: "nowrap",
      ...(pressed ? BTN[kind].pressed : BTN[kind].idle),
    }}
  >
    {children}
  </span>
);

export const Meter: React.FC<{ value: number; tone: Tone }> = ({ value, tone }) => {
  const t = TONES[tone];
  const v = Math.max(0, Math.min(1, value));
  const fill = tone === "mute" ? theme.ink3 : t.fg;
  return (
    <div
      style={{
        height: 10,
        borderRadius: 999,
        background: theme.sunken,
        border: `1px solid ${theme.rule}`,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: `${v * 100}%`,
          height: "100%",
          background: fill,
          backgroundImage: t.hatch ?? undefined,
        }}
      />
    </div>
  );
};

export const Table: React.FC<{
  head: readonly React.ReactNode[];
  rows: readonly (readonly React.ReactNode[])[];
  widths: readonly number[];
  dense?: boolean;
}> = ({ head, rows, widths, dense = false }) => {
  const padY = dense ? 4 : 8;
  const padX = dense ? 8 : 12;
  const size = dense ? 13 : 15;
  const cellBase: React.CSSProperties = {
    textAlign: "left",
    verticalAlign: "top",
    padding: `${padY}px ${padX}px`,
    borderBottom: `1px solid ${theme.rule}`,
    fontSize: size,
    lineHeight: 1.35,
    overflow: "hidden",
  };
  return (
    <table
      style={{
        borderCollapse: "collapse",
        tableLayout: "fixed",
        width: widths.reduce((a, b) => a + b, 0),
        background: theme.raised,
        fontFamily: fonts.sans,
        color: theme.ink,
      }}
    >
      <colgroup>
        {widths.map((w, i) => (
          <col key={i} style={{ width: w }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {head.map((h, i) => (
            <th
              key={i}
              style={{
                ...cellBase,
                fontWeight: 600,
                fontSize: dense ? 12 : 13,
                color: theme.ink3,
                background: alpha(theme.paper, 0.3),
                whiteSpace: "nowrap",
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r}>
            {row.map((c, i) => (
              <td key={i} style={cellBase}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export const Mono: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <span style={{ fontFamily: fonts.mono, fontSize: "0.92em", color: theme.ink2 }}>{children}</span>
);

export const KV: React.FC<{ k: React.ReactNode; v: React.ReactNode }> = ({ k, v }) => (
  <div
    style={{
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: 16,
      fontFamily: fonts.sans,
      fontSize: 14,
      lineHeight: 1.4,
      padding: "4px 0",
      borderBottom: `1px solid ${theme.rule}`,
    }}
  >
    <span style={{ color: theme.ink3 }}>{k}</span>
    <span style={{ color: theme.ink, textAlign: "right" }}>{v}</span>
  </div>
);

export const Pill: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      fontFamily: fonts.sans,
      fontSize: 12,
      lineHeight: 1,
      padding: "4px 10px",
      borderRadius: 999,
      background: theme.sunken,
      border: `1px solid ${theme.rule2}`,
      color: theme.ink2,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </span>
);

export const Spinner: React.FC<{ progress: number }> = ({ progress }) => (
  <div
    style={{
      width: 40,
      height: 40,
      boxSizing: "border-box",
      borderRadius: "50%",
      border: `3px solid ${theme.rule}`,
      borderTopColor: theme.accent,
      transform: `rotate(${progress * 360}deg)`,
    }}
  />
);
