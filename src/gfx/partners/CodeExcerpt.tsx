import React from "react";
import { alpha, fonts, theme } from "../../config/theme";
import type { PartnerCode } from "../../data/partners";
import { riseProgress, riseStyle } from "../../lib/rise";

export interface CodeExcerptProps {
  frame: number;
  code: PartnerCode;
  mark?: number;
  x?: number;
  y?: number;
  w?: number;
  from?: number;
}

const MAX_LINES = 6;
const MIN_SIZE = 24;
const MAX_SIZE = 32;
const ADVANCE = 0.6;
const GUTTER = 96;
const SIDE = 32;
const LINE_STAGGER = 4;

export const CodeExcerpt: React.FC<CodeExcerptProps> = ({ frame, code, mark, x = 96, y = 340, w = 1728, from = 0 }) => {
  if (frame < from) return null;
  const lines = code.lines.slice(0, MAX_LINES);
  const longest = lines.reduce((most, line) => Math.max(most, line.length), 1);
  const size = Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.floor((w - GUTTER - 2 * SIDE) / (longest * ADVANCE))));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        boxSizing: "border-box",
        borderRadius: 16,
        border: `2px solid ${theme.rule2}`,
        background: theme.raised,
        boxShadow: theme.panelShadow,
        overflow: "hidden",
        ...riseStyle(riseProgress(frame, from)),
      }}
    >
      <div
        style={{
          padding: `16px ${SIDE}px`,
          borderBottom: `2px solid ${theme.rule}`,
          background: theme.sunken,
          fontFamily: fonts.mono,
          fontWeight: 600,
          fontSize: 26,
          lineHeight: "32px",
          color: theme.ink,
        }}
      >
        {code.file}
      </div>
      <div style={{ padding: "18px 0", fontFamily: fonts.mono, fontSize: size, lineHeight: 1.6 }}>
        {lines.map((line, i) => {
          const marked = i === mark;
          return (
            <div
              key={code.startLine + i}
              style={{
                display: "flex",
                padding: `0 ${SIDE}px`,
                background: marked ? alpha(theme.accent, 0.1) : undefined,
                boxShadow: marked ? `inset 8px 0 0 ${theme.accent}` : undefined,
                ...riseStyle(riseProgress(frame, from + 6 + i * LINE_STAGGER)),
              }}
            >
              <span style={{ width: GUTTER, flex: "none", color: theme.ink3 }}>{code.startLine + i}</span>
              <span style={{ flex: 1, whiteSpace: "pre-wrap", color: theme.ink, fontWeight: marked ? 600 : 400 }}>{line}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
