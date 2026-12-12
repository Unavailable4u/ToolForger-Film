import React from "react";
import { alpha, fonts, hatch, theme } from "../config/theme";
import { clamp01, signature } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";

export interface HostileMemoRow {
  cells: Readonly<Record<string, string | null>>;
  poisoned?: boolean;
}

export interface HostileMemoProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  column: string;
  columns: readonly string[];
  rows: readonly HostileMemoRow[];
  title?: string;
  start?: number;
}

const MEMO_LABEL = "instruction embedded in the data";
const ROW_MIN = 56;

function skeletonPercent(row: number, col: number): number {
  return 38 + ((row * 29 + col * 17) % 42);
}

export const HostileMemo: React.FC<HostileMemoProps> = ({ frame, x, y, w, column, columns, rows, title, start = 0 }) => {
  const template = columns.map((c) => (c === column ? "2.4fr" : "1fr")).join(" ");
  const enter = riseStyle(riseProgress(frame, start, 12), 18);
  const hp = signature(clamp01((frame - (start + 14 + rows.length * 3)) / 14));
  const isSkeleton = (row: HostileMemoRow, c: string): boolean => !(row.poisoned && c === column) && (row.cells[c] ?? null) === null;
  const anySkeleton = rows.some((row) => columns.some((c) => isSkeleton(row, c)));
  const captionStart = start + 12 + rows.length * 3;

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, ...enter }}>
      <div
        style={{
          background: theme.raised,
          border: `1px solid ${theme.rule2}`,
          borderRadius: 14,
          boxShadow: theme.panelShadow,
          padding: 28,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {title ? (
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, fontFamily: fonts.mono }}>
            <span style={{ fontSize: 20, letterSpacing: "0.04em", color: theme.ink3 }}>data file</span>
            <span style={{ fontSize: 26, fontWeight: 700, color: theme.ink }}>{title}</span>
          </div>
        ) : null}

        <div style={{ display: "grid", gridTemplateColumns: template, columnGap: 16 }}>
          {columns.map((c) => {
            const poisoned = c === column;
            return (
              <div
                key={c}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  fontFamily: fonts.mono,
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  color: poisoned ? theme.ink : theme.ink3,
                  border: poisoned ? `1px solid ${alpha(theme.bad, 0.6)}` : "1px solid transparent",
                  backgroundColor: poisoned ? theme.badWash : "transparent",
                  backgroundImage: poisoned ? hatch(theme.bad, 0.2) : "none",
                }}
              >
                {c}
              </div>
            );
          })}
        </div>

        {rows.map((row, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: template,
              columnGap: 16,
              minHeight: ROW_MIN,
              alignItems: "stretch",
              paddingTop: 10,
              borderTop: `1px solid ${theme.rule}`,
              ...riseStyle(riseProgress(frame, start + 10 + i * 3), 10),
            }}
          >
            {columns.map((c, j) => {
              const value = row.cells[c] ?? null;
              if (row.poisoned && c === column) {
                return (
                  <div
                    key={c}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: `2px solid ${alpha(theme.bad, 0.25 + 0.65 * hp)}`,
                      backgroundColor: theme.badWash,
                      backgroundImage: hatch(theme.bad, 0.2),
                      boxShadow: `0 0 ${(24 * hp).toFixed(2)}px ${alpha(theme.bad, 0.35 * hp)}`,
                      fontFamily: fonts.mono,
                      fontSize: 22,
                      fontWeight: value === null ? 700 : 500,
                      color: theme.ink,
                      overflowWrap: "anywhere",
                      maxHeight: ROW_MIN * 3,
                      overflow: "hidden",
                    }}
                  >
                    {value === null ? MEMO_LABEL : value}
                  </div>
                );
              }
              if (value === null) {
                return (
                  <div key={c} style={{ display: "flex", alignItems: "center" }}>
                    <div
                      style={{
                        height: 12,
                        width: `${skeletonPercent(i, j)}%`,
                        borderRadius: 6,
                        backgroundColor: theme.rule2,
                      }}
                    />
                  </div>
                );
              }
              return (
                <div
                  key={c}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "0 12px",
                    fontFamily: fonts.mono,
                    fontSize: 22,
                    color: theme.ink,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {value}
                </div>
              );
            })}
          </div>
        ))}

        {anySkeleton ? (
          <div
            style={{
              fontFamily: fonts.mono,
              fontSize: 20,
              color: theme.ink3,
              ...riseStyle(riseProgress(frame, captionStart, 10), 8),
            }}
          >
            cell values are not in the recording
          </div>
        ) : null}
      </div>
    </div>
  );
};
