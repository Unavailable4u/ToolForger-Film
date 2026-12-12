import React from "react";
import { fonts, hatch, theme, type } from "../config/theme";
import { CHAIN_COPY, type BlockTone } from "./chainMotion";

export interface LedgerBlockProps {
  x: number;
  y: number;
  w: number;
  h: number;
  index: number;
  hashShort: string;
  prevShort: string;
  tone: BlockTone;
  label: string;
}

const TONES: Record<BlockTone, { color: string; border: string; line: string; status: string | null; fill?: string }> = {
  neutral: { color: theme.ink3, border: theme.rule2, line: "solid", status: null },
  ok: { color: theme.ok, border: theme.ok, line: "solid", status: CHAIN_COPY.ok },
  bad: { color: theme.bad, border: theme.bad, line: "solid", status: CHAIN_COPY.altered, fill: hatch(theme.bad, 0.24) },
  broken: { color: theme.bad, border: theme.bad, line: "dashed", status: CHAIN_COPY.broken, fill: hatch() },
};

const line: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: 8,
  whiteSpace: "nowrap",
};

export const LedgerBlock: React.FC<LedgerBlockProps> = ({ x, y, w, h, index, hashShort, prevShort, tone, label }) => {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: "0 14px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 6,
        borderRadius: 14,
        border: `2px ${t.line} ${t.border}`,
        backgroundColor: theme.raised,
        backgroundImage: t.fill,
        boxShadow: theme.panelShadow,
        overflow: "hidden",
        fontFamily: fonts.mono,
        fontSize: type.monoLabelMin,
        lineHeight: 1.25,
        color: theme.ink2,
      }}
    >
      <div style={line}>
        <span style={{ color: theme.ink3 }}>
          {CHAIN_COPY.seq} {index}
        </span>
        {t.status ? <span style={{ color: t.color, fontWeight: 700 }}>{t.status}</span> : null}
      </div>
      <div style={{ color: theme.ink, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</div>
      <div style={line}>
        <span style={{ color: theme.ink3 }}>{CHAIN_COPY.link}</span>
        <span style={{ color: tone === "bad" ? theme.bad : theme.ink }}>{hashShort}</span>
      </div>
      <div style={line}>
        <span style={{ color: theme.ink3 }}>{CHAIN_COPY.prev}</span>
        <span>{prevShort}</span>
      </div>
    </div>
  );
};
