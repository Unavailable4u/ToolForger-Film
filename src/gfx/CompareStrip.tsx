import React from "react";
import { useCurrentFrame } from "remotion";
import { globalCopy } from "../config/copy/global";
import { s3Copy } from "../config/copy/s3";
import { fonts, theme, type } from "../config/theme";
import { StatNumeral } from "../fx/StatNumeral";
import { clamp01 } from "../lib/ease";
import { riseStyle } from "../lib/rise";

export interface CompareSide {
  title: string;
  steps: number;
  requests: number;
  wallMs: number;
  tokensEstimated: number | null;
}

export type CompareMetric = "steps" | "requests" | "wallMs" | "tokensEstimated";

export interface CompareStripProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  left: CompareSide;
  right: CompareSide;
  reveal: number;
  ratios?: Partial<Record<CompareMetric, string>>;
}

const COUNT_FRAMES = 45;
const SETTLED_FRAMES = COUNT_FRAMES + 8;
const NUMBER_SIZE = 60;
const HEADER_H = 76;
const ROW_H = 76;
const FOOT_H = 12;

interface Row {
  metric: CompareMetric;
  label: string;
  unit?: string;
  decimals?: number;
  group?: boolean;
  read: (side: CompareSide) => number | null;
}

const ROWS: readonly Row[] = [
  { metric: "steps", label: s3Copy.steps, read: (s) => s.steps },
  { metric: "requests", label: s3Copy.requests, read: (s) => s.requests },
  { metric: "wallMs", label: s3Copy.wall, unit: "s", decimals: 1, read: (s) => s.wallMs / 1000 },
  { metric: "tokensEstimated", label: `tokens (${globalCopy.estimated})`, group: true, read: (s) => s.tokensEstimated },
];

export const COMPARE_STRIP_HEIGHT = HEADER_H + ROWS.length * ROW_H + FOOT_H + 2;

export const CompareStrip: React.FC<CompareStripProps> = ({ x, y, w, left, right, reveal, ratios }) => {
  const now = useCurrentFrame();
  const r = clamp01(reveal);
  if (r <= 0) return null;
  const enter = clamp01(r / 0.2);
  const count = clamp01((r - 0.15) / 0.85);
  const startFrame = now - (count >= 1 ? SETTLED_FRAMES : count * COUNT_FRAMES);
  const hasRatios = ROWS.some((row) => ratios?.[row.metric] !== undefined);
  const columns = `minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)${hasRatios ? " minmax(0, 0.7fr)" : ""}`;
  const cell: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", height: "100%" };
  const side: React.CSSProperties = { ...cell, background: theme.raised };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: `0 32px ${FOOT_H}px`,
          borderRadius: 14,
          border: `1px solid ${theme.rule2}`,
          background: theme.sheet,
          boxShadow: theme.liftShadow,
          overflow: "hidden",
          ...riseStyle(enter),
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: columns, columnGap: 16, height: HEADER_H }}>
          <div />
          {[left, right].map((s, i) => (
            <div key={i} style={{ ...side, fontFamily: fonts.display, fontWeight: 700, fontSize: 40, color: theme.ink }}>
              {s.title}
            </div>
          ))}
          {hasRatios ? <div /> : null}
        </div>
        {ROWS.map((row) => (
          <div
            key={row.metric}
            style={{
              display: "grid",
              gridTemplateColumns: columns,
              columnGap: 16,
              height: ROW_H,
              borderTop: `1px solid ${theme.rule}`,
            }}
          >
            <div style={{ ...cell, justifyContent: "flex-start", fontFamily: fonts.sans, fontSize: type.uiMin, color: theme.ink2 }}>
              {row.label}
            </div>
            {[left, right].map((s, i) => {
              const value = row.read(s);
              return (
                <div key={i} style={side}>
                  {value === null ? (
                    <span style={{ fontFamily: fonts.mono, fontSize: type.uiMin, color: theme.ink2 }}>{globalCopy.notMeasured}</span>
                  ) : (
                    <StatNumeral
                      value={value}
                      unit={row.unit}
                      decimals={row.decimals}
                      group={row.group}
                      startFrame={startFrame}
                      durationFrames={COUNT_FRAMES}
                      size={NUMBER_SIZE}
                    />
                  )}
                </div>
              );
            })}
            {hasRatios ? (
              <div style={{ ...cell, fontFamily: fonts.mono, fontSize: type.uiMin, color: theme.accentInk }}>
                {count >= 1 ? ratios?.[row.metric] : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};
