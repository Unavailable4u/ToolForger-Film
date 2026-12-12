import React from "react";
import { alpha, fonts, hatch, theme, type } from "../config/theme";
import { clamp01 } from "../lib/ease";
import { MONO_ADVANCE } from "../fx/util";

export type TileTone = "neutral" | "ok" | "warn" | "bad" | "info";
export type TileState = "idle" | "found" | "dim" | "empty";

export interface TileProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  tone: TileTone;
  state: TileState;
  emphasis?: number;
}

const TONES: Record<TileTone, string> = {
  neutral: theme.ink3,
  ok: theme.ok,
  warn: theme.warn,
  bad: theme.bad,
  info: theme.info,
};

const PADDING = 18;
const TITLE_SIZE = 26;

export const Tile: React.FC<TileProps> = ({ x, y, w, h, title, sub, tone, state, emphasis = 0 }) => {
  const color = TONES[tone];
  const empty = state === "empty";
  const found = state === "found";
  const lit = clamp01(emphasis);
  const fit = (w - PADDING * 2) / Math.max(1, title.length * MONO_ADVANCE * 1.08);
  const titleSize = Math.max(type.monoLabelMin, Math.min(TITLE_SIZE, fit));
  const border = empty ? theme.ink3 : found ? theme.accent : theme.rule2;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: `0 ${PADDING}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: empty ? "center" : "flex-start",
        gap: 10,
        borderRadius: 14,
        border: `2px ${empty || tone === "warn" ? "dashed" : "solid"} ${border}`,
        backgroundColor: empty ? "transparent" : theme.raised,
        backgroundImage: tone === "bad" ? hatch() : undefined,
        boxShadow: found ? `0 0 36px ${alpha(theme.accent, 0.4)}, ${theme.liftShadow}` : empty ? undefined : theme.panelShadow,
        opacity: state === "dim" ? 0.45 : 1,
        overflow: "hidden",
      }}
    >
      {lit > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            borderRadius: 12,
            background: alpha(theme.accent, 0.14 * lit),
            boxShadow: `inset 0 0 0 2px ${alpha(theme.accentInk, lit)}`,
          }}
        />
      ) : null}
      <div
        style={{
          maxWidth: "100%",
          fontFamily: fonts.mono,
          fontWeight: 700,
          fontSize: titleSize,
          lineHeight: 1.2,
          color: empty ? theme.ink2 : theme.ink,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {title}
      </div>
      {sub ? (
        <div
          style={{
            maxWidth: "100%",
            fontFamily: fonts.mono,
            fontSize: type.monoLabelMin,
            lineHeight: 1.2,
            color: empty ? theme.ink3 : color,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};
