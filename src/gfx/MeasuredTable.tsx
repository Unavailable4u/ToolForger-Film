import React from "react";
import { globalCopy } from "../config/copy/global";
import { fonts, theme, type } from "../config/theme";
import { riseProgress, riseStyle } from "../lib/rise";

export interface MeasuredRow {
  label: string;
  value: string | null;
  note?: string;
}

export interface MeasuredTableProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  rows: readonly MeasuredRow[];
  revealAt?: number;
  stagger?: number;
}

export const MEASURED_ROW_H = 88;

const CELL_H = 56;

const cell: React.CSSProperties = {
  boxSizing: "border-box",
  minHeight: CELL_H,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "6px 12px",
  borderRadius: 10,
  textAlign: "center",
  fontFamily: fonts.mono,
  fontSize: type.uiMin,
  lineHeight: 1.3,
};

export const MeasuredTable: React.FC<MeasuredTableProps> = ({ frame, x, y, w, rows, revealAt = 0, stagger = 6 }) => {
  const enter = riseProgress(frame, revealAt);
  if (enter <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        boxSizing: "border-box",
        padding: "8px 32px",
        borderRadius: 14,
        border: `1px solid ${theme.rule2}`,
        background: theme.sheet,
        boxShadow: theme.liftShadow,
        opacity: enter,
      }}
    >
      {rows.map((row, i) => {
        const missing = row.value === null || row.value.trim() === "";
        return (
          <div
            key={row.label}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr)",
              columnGap: 16,
              alignItems: "center",
              minHeight: MEASURED_ROW_H,
              borderTop: i === 0 ? undefined : `1px solid ${theme.rule}`,
              ...riseStyle(riseProgress(frame, revealAt + i * stagger)),
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontFamily: fonts.sans, fontSize: type.callout, color: theme.ink }}>{row.label}</span>
              {row.note ? (
                <span style={{ fontFamily: fonts.sans, fontSize: type.monoLabelMin, color: theme.ink3 }}>{row.note}</span>
              ) : null}
            </div>
            {missing ? (
              <div style={{ ...cell, border: `2px dashed ${theme.ink3}`, color: theme.ink2 }}>{globalCopy.notMeasured}</div>
            ) : (
              <div style={{ ...cell, border: "2px solid transparent", background: theme.raised, color: theme.ink }}>{row.value}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
