import React from "react";
import { alpha, fonts, theme } from "../config/theme";
import { GATE_IDS, type GateId, type GateState } from "../data/types";
import { TONES } from "./kit";

export interface GateStripProps {
  states: Record<GateId, GateState>;
  active?: number;
  compact?: boolean;
  labels?: Partial<Record<GateId, string>>;
}

const WORDS: Record<GateState, string> = {
  pending: "pending",
  running: "running",
  passed: "passed",
  failed: "failed",
  skipped: "skipped",
  "not-run": "not run",
};

interface CellLook {
  word: string;
  fg: string;
  border: string;
  borderStyle: "solid" | "dashed" | "dotted";
  borderWidth: number;
  wash: string;
  hatch: string | null;
  filled: boolean;
}

function look(gate: GateId, state: GateState): CellLook {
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

export const GateStrip: React.FC<GateStripProps> = ({ states, active = 0, compact = false, labels }) => {
  const pulse = Math.max(0, Math.min(1, active));
  const circle = compact ? 22 : 30;
  return (
    <div style={{ display: "flex", gap: 8, width: "100%", fontFamily: fonts.sans }}>
      {GATE_IDS.map((gate) => {
        const state = states[gate];
        const l = look(gate, state);
        const running = state === "running" && l.word === "running";
        const name = labels?.[gate];
        return (
          <div
            key={gate}
            style={{
              flex: 1,
              minWidth: 0,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: compact ? 4 : 6,
              padding: compact ? "6px 4px" : "10px 6px",
              borderRadius: 10,
              borderColor: l.border,
              borderStyle: l.borderStyle,
              borderWidth: l.borderWidth,
              backgroundColor: l.wash === "transparent" ? theme.raised : l.wash,
              backgroundImage: l.hatch ?? undefined,
              boxShadow: running ? `0 0 0 ${2 + pulse * 6}px ${alpha(theme.info, 0.35 * (1 - pulse))}` : undefined,
            }}
          >
            <div
              style={{
                width: circle,
                height: circle,
                boxSizing: "border-box",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: compact ? 10 : 12,
                fontWeight: 700,
                lineHeight: 1,
                color: l.filled ? theme.paper : l.fg,
                background: l.filled ? l.fg : "transparent",
                borderColor: l.fg,
                borderStyle: l.borderStyle === "dotted" ? "dotted" : l.borderStyle,
                borderWidth: 1.5,
              }}
            >
              {gate}
            </div>
            {!compact && name !== undefined && (
              <div
                style={{
                  maxWidth: "100%",
                  fontSize: 12,
                  lineHeight: 1.2,
                  color: theme.ink2,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {name}
              </div>
            )}
            <div
              style={{
                fontSize: compact ? 11 : 12,
                fontWeight: 600,
                fontVariantCaps: "all-small-caps",
                letterSpacing: "0.06em",
                lineHeight: 1,
                color: l.fg,
                whiteSpace: "nowrap",
              }}
            >
              {l.word}
            </div>
          </div>
        );
      })}
    </div>
  );
};
