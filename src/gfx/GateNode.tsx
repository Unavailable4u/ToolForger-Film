import React from "react";
import { alpha, fonts, theme } from "../config/theme";
import { gateInfo } from "../data/select";
import type { GateId, GateState } from "../data/types";
import { GateGlyph } from "../ui/GateGlyph";
import { TONES } from "../ui/kit";

export interface GateNodeProps {
  gate: GateId;
  state: GateState;
  x: number;
  y: number;
  size: number;
  label?: string;
  active?: boolean;
  pulse?: number;
  dim?: boolean;
}

const WORDS: Record<GateState, string> = {
  pending: "pending",
  running: "running",
  passed: "passed",
  failed: "failed",
  skipped: "skipped",
  "not-run": "not run",
};

interface NodeLook {
  word: string;
  fg: string;
  border: string;
  borderStyle: "solid" | "dashed" | "dotted";
  borderWidth: number;
  wash: string;
  hatch: string | null;
  filled: boolean;
}

const BORDER_SCALE = 2;

function look(gate: GateId, state: GateState): NodeLook {
  if (gate === "G7" && state !== "running" && state !== "failed") {
    return {
      word: "not needed",
      fg: theme.ink3,
      border: theme.rule2,
      borderStyle: "dotted",
      borderWidth: 1,
      wash: "transparent",
      hatch: null,
      filled: false,
    };
  }
  switch (state) {
    case "passed":
      return { word: WORDS[state], fg: TONES.ok.fg, border: TONES.ok.border, borderStyle: "solid", borderWidth: 1.5, wash: TONES.ok.wash, hatch: null, filled: true };
    case "failed":
      return { word: WORDS[state], fg: TONES.bad.fg, border: TONES.bad.border, borderStyle: "solid", borderWidth: 2, wash: TONES.bad.wash, hatch: TONES.bad.hatch, filled: false };
    case "running":
      return { word: WORDS[state], fg: TONES.info.fg, border: TONES.info.border, borderStyle: "solid", borderWidth: 2, wash: TONES.info.wash, hatch: null, filled: false };
    case "skipped":
      return { word: WORDS[state], fg: TONES.warn.fg, border: TONES.warn.border, borderStyle: "dashed", borderWidth: 2, wash: "transparent", hatch: null, filled: false };
    default:
      return { word: WORDS[state], fg: theme.ink3, border: theme.rule2, borderStyle: "solid", borderWidth: 1, wash: "transparent", hatch: null, filled: false };
  }
}

export const GateNode: React.FC<GateNodeProps> = ({ gate, state, x, y, size, label, active = false, pulse = 0, dim = false }) => {
  const l = look(gate, state);
  const running = state === "running" && l.word === "running";
  const p = Math.max(0, Math.min(1, pulse));
  const width = Math.round(size * 2);
  const shadows: string[] = [];
  if (active) shadows.push(`0 0 0 2px ${alpha(theme.accent, 0.28)}`);
  if (running) shadows.push(`0 0 0 ${1 + p}px ${alpha(theme.info, 0.24 * (1 - p))}`);
  const name = label ?? gateInfo(gate).name;

  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: y - size / 2,
        width,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        opacity: dim ? 0.32 : 1,
        fontFamily: fonts.sans,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          boxSizing: "border-box",
          borderRadius: gate === "G7" ? "50%" : 8,
          clipPath: gate === "G7" ? undefined : "polygon(25% 6%, 75% 6%, 99% 50%, 75% 94%, 25% 94%, 1% 50%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderColor: l.border,
          borderStyle: l.borderStyle,
          borderWidth: l.borderWidth * BORDER_SCALE,
          backgroundColor: l.filled ? l.fg : l.wash === "transparent" ? theme.raised : l.wash,
          backgroundImage: l.hatch ?? undefined,
          boxShadow: shadows.length > 0 ? shadows.join(", ") : undefined,
        }}
      >
        <GateGlyph gate={gate} size={Math.round(size * 0.46)} color={l.filled ? theme.paper : l.fg} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, maxWidth: "100%" }}>
        <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, color: theme.ink }}>{gate}</div>
        <div
          style={{
            maxWidth: "100%",
            fontSize: 22,
            lineHeight: 1.15,
            color: theme.ink2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 600,
            fontVariantCaps: "all-small-caps",
            letterSpacing: "0.06em",
            lineHeight: 1.1,
            color: l.fg,
            whiteSpace: "nowrap",
          }}
        >
          {l.word}
        </div>
      </div>
    </div>
  );
};
