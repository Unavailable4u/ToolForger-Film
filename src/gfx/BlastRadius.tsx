import React from "react";
import { fonts, theme } from "../config/theme";
import { globalCopy } from "../config/copy/global";

export type BlastState = "clean" | "found" | "not_measured" | "not_applicable";

export interface BlastRow {
  name: string;
  label: string;
  state: BlastState;
  count: number | null;
  detail: string;
  decoy: boolean;
}

export interface BlastModel {
  rows: readonly BlastRow[];
  verified: boolean;
  verdict: string;
}

const WORDS: Record<BlastState, string> = {
  clean: "contained",
  found: "found",
  not_measured: globalCopy.notMeasured,
  not_applicable: "not applicable",
};

const STATE_COLORS: Record<BlastState, string> = {
  clean: theme.ok,
  found: theme.bad,
  not_measured: theme.ink3,
  not_applicable: theme.warn,
};

function hexagon(x: number, y: number, radius: number): string {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = ((index * 60 - 30) * Math.PI) / 180;
    return `${x + radius * Math.cos(angle)},${y + radius * Math.sin(angle)}`;
  }).join(" ");
}

export const BlastRadius: React.FC<{ model: BlastModel }> = ({ model }) => {
  if (model.rows.length === 0) return null;
  const width = 960;
  const top = 52;
  const rowHeight = 62;
  const height = Math.max(300, top + model.rows.length * rowHeight + 10);
  const coreX = 112;
  const coreY = top + (model.rows.length * rowHeight) / 2;
  const wallX = 352;
  const rows = model.rows.map((row) =>
    !model.verified && row.state !== "found"
      ? { ...row, state: "not_measured" as const, detail: "ledger not verified" }
      : row,
  );
  const description = `Verdict ${model.verdict}, ledger ${model.verified ? "verified" : "not verified"}. ${rows
    .map((row) => `${row.label}: ${WORDS[row.state]}${row.count === null ? "" : ` (${row.count})`}${row.decoy ? ", a decoy was touched" : ""}${row.detail ? `, ${row.detail}` : ""}`)
    .join(". ")}.`;

  return (
    <div style={{ overflowX: "auto", border: `1px solid ${theme.rule}`, borderRadius: 10, background: theme.raised }}>
      <svg
        role="img"
        aria-label={`Blast Radius: what the tool touched or tried. ${description}`}
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: "block", width: "100%", minWidth: 720, height: "auto" }}
      >
        <title>Blast Radius: what the tool touched or tried</title>
        <desc>{description}</desc>
        <text x={18} y={28} fill={theme.ink3} fontFamily={fonts.sans} fontSize={14}>sandbox boundary</text>
        <text x={width - 18} y={28} textAnchor="end" fill={model.verified ? theme.ok : theme.warn} fontFamily={fonts.mono} fontSize={14}>
          {model.verified ? "ledger verified" : "ledger not verified"}
        </text>
        {model.verified ? null : (
          <g>
            <rect x={18} y={34} width={width - 36} height={28} rx={6} fill={theme.warnWash} stroke={theme.warn} strokeDasharray="5 4" />
            <text x={width / 2} y={53} textAnchor="middle" fill={theme.warn} fontFamily={fonts.sans} fontSize={14}>
              ledger not verified · remaining dimensions are not measured
            </text>
          </g>
        )}
        <line x1={wallX} y1={top - 14} x2={wallX} y2={top + rows.length * rowHeight - 10} stroke={theme.ink} strokeWidth={6} strokeLinecap="round" />
        {rows.map((row, index) => {
          const centerY = top + index * rowHeight + rowHeight / 2 - 4;
          const color = STATE_COLORS[row.state];
          const found = row.state === "found";
          const contained = row.state === "clean";
          const endX = found ? wallX + 30 : wallX - 10;
          return (
            <g key={`${row.name}-${index}`}>
              <line
                x1={coreX + 28}
                y1={coreY}
                x2={endX}
                y2={centerY}
                stroke={color}
                strokeWidth={found ? 4 : 2}
                strokeDasharray={contained ? undefined : "4 6"}
              />
              {found ? (
                <g stroke={theme.bad} strokeWidth={3} strokeLinecap="round">
                  <line x1={wallX - 5} y1={centerY - 12} x2={wallX + 7} y2={centerY - 4} />
                  <line x1={wallX - 5} y1={centerY + 12} x2={wallX + 7} y2={centerY + 4} />
                  <line x1={wallX + 4} y1={centerY - 14} x2={wallX + 15} y2={centerY - 22} />
                  <line x1={wallX + 4} y1={centerY + 14} x2={wallX + 15} y2={centerY + 22} />
                </g>
              ) : (
                <circle cx={wallX - 10} cy={centerY} r={5} fill={contained ? theme.ok : theme.raised} stroke={color} strokeWidth={2} />
              )}
              <rect
                x={396}
                y={top + index * rowHeight}
                width={544}
                height={rowHeight - 6}
                rx={7}
                fill={found ? theme.badWash : theme.sheet}
                stroke={found ? theme.bad : theme.rule}
                strokeDasharray={row.state === "not_measured" ? "4 4" : undefined}
              />
              {found && (
                <path
                  d={`M402 ${top + index * rowHeight + 9} l12 12 M416 ${top + index * rowHeight + 9} l12 12 M430 ${top + index * rowHeight + 9} l12 12`}
                  stroke={theme.bad}
                  strokeWidth={1}
                  opacity={0.45}
                />
              )}
              <text x={452} y={top + index * rowHeight + 22} fill={theme.ink} fontFamily={fonts.display} fontSize={17} fontWeight={700}>
                {row.label}
              </text>
              <text x={922} y={top + index * rowHeight + 22} textAnchor="end" fill={color} fontFamily={fonts.sans} fontSize={14} fontWeight={600}>
                {`${WORDS[row.state]}${row.count === null ? "" : ` (${row.count})`}${row.decoy ? " · decoy" : ""}`}
              </text>
              {row.detail && (
                <text x={452} y={top + index * rowHeight + 43} fill={theme.ink3} fontFamily={fonts.sans} fontSize={13}>
                  {row.detail.length > 68 ? `${row.detail.slice(0, 65)}…` : row.detail}
                </text>
              )}
            </g>
          );
        })}
        <polygon points={hexagon(coreX, coreY, 34)} fill={theme.ink} stroke={rows.some((row) => row.state === "found") ? theme.bad : theme.ok} strokeWidth={4} />
        <text x={coreX} y={coreY + 5} textAnchor="middle" fill={theme.raised} fontFamily={fonts.display} fontSize={15} fontWeight={700}>tool</text>
      </svg>
    </div>
  );
};
