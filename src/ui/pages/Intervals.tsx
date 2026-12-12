import React from "react";
import { fonts, theme } from "../../config/theme";
import { globalCopy } from "../../config/copy/global";
import { Card, Table } from "../kit";

export interface IntervalRow {
  label: string;
  n: number | null;
  rate: number | null;
  interval: readonly [number, number] | null;
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function percentage(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function valid(row: IntervalRow): boolean {
  return (
    row.n !== null &&
    finite(row.n) &&
    row.n > 0 &&
    row.rate !== null &&
    finite(row.rate) &&
    row.rate >= 0 &&
    row.rate <= 1 &&
    row.interval !== null &&
    row.interval.length === 2 &&
    finite(row.interval[0]) &&
    finite(row.interval[1]) &&
    row.interval[0] >= 0 &&
    row.interval[1] <= 1 &&
    row.interval[0] <= row.interval[1]
  );
}

export function wilsonInterval(successes: number, trials: number): readonly [number, number] | null {
  if (!Number.isInteger(successes) || !Number.isInteger(trials) || trials <= 0 || successes < 0 || successes > trials) {
    return null;
  }
  const z = 1.959963984540054;
  const z2 = z * z;
  const rate = successes / trials;
  const denominator = 1 + z2 / trials;
  const centre = (rate + z2 / (2 * trials)) / denominator;
  const half = (z * Math.sqrt((rate * (1 - rate)) / trials + z2 / (4 * trials * trials))) / denominator;
  const round = (value: number): number => Math.round(value * 10000) / 10000;
  return [round(Math.max(0, centre - half)), round(Math.min(1, centre + half))];
}

export const Intervals: React.FC<{ title: string; rows: readonly IntervalRow[] }> = ({ title, rows }) => {
  const height = 24 + rows.length * 28;
  const measured = rows.some(valid);
  const plotLeft = 260;
  const plotWidth = 280;
  const xAt = (value: number): number => plotLeft + value * plotWidth;
  const tableRows = rows.map((row) => [
    row.label,
    row.n === null ? globalCopy.notMeasured : String(row.n),
    valid(row) && row.rate !== null ? percentage(row.rate) : globalCopy.notMeasured,
    valid(row) && row.interval ? `${percentage(row.interval[0])} to ${percentage(row.interval[1])}` : globalCopy.notMeasured,
  ]);

  return (
    <Card title={title} pad={10}>
      <svg
        viewBox={`0 0 760 ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={`${title}: ${rows.map((row) => `${row.label}, ${valid(row) && row.rate !== null ? percentage(row.rate) : globalCopy.notMeasured}`).join("; ")}`}
        style={{ display: "block", overflow: "visible", marginBottom: 8 }}
      >
        {measured &&
          [0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <g key={tick}>
              <line x1={xAt(tick)} y1="16" x2={xAt(tick)} y2={height - 4} stroke={theme.rule} strokeWidth="1" />
              <text x={xAt(tick)} y="12" textAnchor="middle" fill={theme.ink3} fontFamily={fonts.mono} fontSize="10">
                {percentage(tick)}
              </text>
            </g>
          ))}
        {rows.map((row, index) => {
          const y = 24 + index * 28;
          const isMeasured = valid(row);
          return (
            <g key={`${row.label}-${index}`}>
              <text x={plotLeft - 14} y={y + 4} textAnchor="end" fill={theme.ink2} fontFamily={fonts.sans} fontSize="12">
                {row.label.length > 42 ? `${row.label.slice(0, 39)}...` : row.label}
              </text>
              {isMeasured && row.interval && row.rate !== null ? (
                <>
                  <line
                    x1={xAt(row.interval[0])}
                    y1={y}
                    x2={xAt(row.interval[1])}
                    y2={y}
                    stroke={theme.info}
                    strokeWidth="3"
                  />
                  <line x1={xAt(row.interval[0])} y1={y - 6} x2={xAt(row.interval[0])} y2={y + 6} stroke={theme.info} strokeWidth="2" />
                  <line x1={xAt(row.interval[1])} y1={y - 6} x2={xAt(row.interval[1])} y2={y + 6} stroke={theme.info} strokeWidth="2" />
                  <circle cx={xAt(row.rate)} cy={y} r="5" fill={theme.info} />
                  <text x={plotLeft + plotWidth + 16} y={y + 4} fill={theme.ink2} fontFamily={fonts.mono} fontSize="11">
                    {`${percentage(row.rate)} (${percentage(row.interval[0])} to ${percentage(row.interval[1])}), n=${row.n}`}
                  </text>
                </>
              ) : (
                <>
                  <rect
                    x={plotLeft}
                    y={y - 9}
                    width={plotWidth}
                    height="18"
                    rx="4"
                    fill="transparent"
                    stroke={theme.rule2}
                    strokeDasharray="4 3"
                  />
                  <text x={plotLeft + plotWidth + 16} y={y + 4} fill={theme.ink3} fontFamily={fonts.sans} fontSize="11">
                    {globalCopy.notMeasured}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <Table
        head={["", "n", "rate", "Wilson 95%"]}
        widths={[240, 110, 110, 360]}
        rows={tableRows}
        dense
      />
    </Card>
  );
};
