import React from "react";
import { alpha, fonts, theme } from "../config/theme";

export type SandboxState = "closed" | "running" | "failed";

export interface SandboxBoxProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  h: number;
  state: SandboxState;
  label?: string;
  wallText?: string;
  notes?: readonly string[];
  entering?: number;
}

export const SANDBOX_WALL_TEXT = "network closed";
export const SANDBOX_NOTES: readonly string[] = ["read-only files", "fresh container per run"];

const BAND = 48;
const NOTE_LINE = 26;

const STATE_STROKE: Record<SandboxState, string> = {
  closed: theme.ink3,
  running: theme.info,
  failed: theme.bad,
};

const Lock: React.FC<{ cx: number; cy: number; s: number; color: string }> = ({ cx, cy, s, color }) => (
  <g transform={`translate(${cx - s / 2} ${cy - s / 2})`} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
    <path d={`M${s * 0.28} ${s * 0.46}V${s * 0.3}a${s * 0.22} ${s * 0.22} 0 0 1 ${s * 0.44} 0V${s * 0.46}`} />
    <rect x={s * 0.14} y={s * 0.46} width={s * 0.72} height={s * 0.48} rx={3} fill={color} />
  </g>
);

export const SandboxBox: React.FC<SandboxBoxProps> = ({
  frame,
  x,
  y,
  w,
  h,
  state,
  label,
  wallText = SANDBOX_WALL_TEXT,
  notes = SANDBOX_NOTES,
  entering,
}) => {
  const stroke = STATE_STROKE[state];
  const pulse = state === "running" ? 0.5 + 0.5 * Math.sin(frame * 0.2) : 0;
  const doorW = 40;
  const doorX = w - doorW - 24;
  const top = BAND + 16;
  const bottom = h - notes.length * NOTE_LINE - 24;
  const regionX = 24;
  const regionW = doorX - 24 - regionX;
  const regionH = bottom - top;
  const s = Math.max(40, Math.min(regionW, regionH) * 0.8);
  const px = regionX + (regionW - s) / 2;
  const py = top + (regionH - s) / 2;
  const doorH = regionH;
  const packageStroke = state === "closed" ? theme.ink2 : stroke;
  const hatchId = `sandbox-hatch-${x}-${y}`;
  const e = entering === undefined ? 0 : Math.max(0, Math.min(1, entering));
  const ex = -s - 32 + (px + s + 32) * e;

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      {label !== undefined && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -40,
            fontFamily: fonts.mono,
            fontSize: 22,
            lineHeight: "30px",
            color: theme.ink2,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
        <defs>
          <pattern id={hatchId} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={1} height={6} fill={alpha(theme.bad, 0.3)} />
          </pattern>
        </defs>
        <rect
          x={1.5}
          y={1.5}
          width={w - 3}
          height={h - 3}
          rx={12}
          fill={theme.sheet}
          stroke={stroke}
          strokeWidth={state === "closed" ? 2 : 3}
        />
        <path d={`M1.5 ${BAND}V13.5a12 12 0 0 1 12-12H${w - 13.5}a12 12 0 0 1 12 12V${BAND}z`} fill={theme.raised} />
        <line x1={1.5} y1={BAND} x2={w - 1.5} y2={BAND} stroke={theme.ink2} strokeWidth={4} />
        <Lock cx={36} cy={BAND / 2} s={26} color={theme.ink2} />
        <text x={64} y={BAND / 2 + 8} fontFamily={fonts.mono} fontSize={22} fill={theme.ink}>
          {wallText}
        </text>
        <rect
          x={doorX}
          y={top}
          width={doorW}
          height={doorH}
          rx={6}
          fill={theme.sunken}
          stroke={theme.ink3}
          strokeWidth={2}
        />
        <circle cx={doorX + 12} cy={top + doorH / 2} r={4} fill={theme.ink3} />
        <rect
          x={px}
          y={py}
          width={s}
          height={s}
          rx={6}
          fill={state === "failed" ? theme.badWash : state === "running" ? theme.infoWash : theme.raised}
          stroke={packageStroke}
          strokeWidth={2 + pulse * 2}
        />
        {state === "failed" && (
          <rect x={px} y={py} width={s} height={s} rx={6} fill={`url(#${hatchId})`} />
        )}
        <text
          x={px + s / 2}
          y={py + s / 2 + 8}
          textAnchor="middle"
          fontFamily={fonts.mono}
          fontSize={22}
          fill={state === "closed" ? theme.ink2 : packageStroke}
        >
          {state}
        </text>
        {e > 0 && e < 1 && (
          <rect
            x={ex}
            y={py}
            width={s}
            height={s}
            rx={6}
            fill="none"
            stroke={alpha(theme.ink2, 0.4 + 0.6 * e)}
            strokeWidth={2}
            strokeDasharray="10 7"
          />
        )}
        {notes.map((n, i) => (
          <text
            key={n}
            x={24}
            y={h - 24 - (notes.length - 1 - i) * NOTE_LINE}
            fontFamily={fonts.mono}
            fontSize={20}
            fill={theme.ink3}
          >
            {n}
          </text>
        ))}
      </svg>
    </div>
  );
};
