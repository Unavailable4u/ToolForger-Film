import React from "react";
import { fonts, theme } from "../config/theme";
import type { ArchEdgeSpec, ArchPoint } from "./archLayout";

export interface ArchEdgeProps {
  spec: ArchEdgeSpec;
  frame: number;
  reveal: number;
  dim: number;
  index: number;
  lit: boolean;
}

const PACKET_PERIOD = 90;

function lengths(pts: readonly ArchPoint[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < pts.length; i++) out.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return out;
}

function pointAt(pts: readonly ArchPoint[], segs: readonly number[], d: number): ArchPoint {
  let rest = d;
  for (let i = 0; i < segs.length; i++) {
    if (rest <= segs[i] || i === segs.length - 1) {
      const t = segs[i] === 0 ? 0 : Math.min(1, rest / segs[i]);
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
    }
    rest -= segs[i];
  }
  return pts[pts.length - 1];
}

export const ArchEdge: React.FC<ArchEdgeProps> = ({ spec, frame, reveal, dim, index, lit }) => {
  const dashed = spec.human === true || spec.optional === true;
  const color = spec.human ? theme.warn : lit ? theme.accentInk : theme.ink2;
  const pts = spec.pts;
  const segs = lengths(pts);
  const total = segs.reduce((a, b) => a + b, 0);
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join("");
  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const dx = last[0] - prev[0];
  const dy = last[1] - prev[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const head = `M${last[0] - ux * 16 - uy * 9} ${last[1] - uy * 16 + ux * 9}L${last[0]} ${last[1]}L${last[0] - ux * 16 + uy * 9} ${last[1] - uy * 16 - ux * 9}`;
  const phase = ((frame + index * 17) % PACKET_PERIOD) / PACKET_PERIOD;
  const packet = pointAt(pts, segs, phase * total);

  return (
    <g opacity={dim}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={dashed ? undefined : 1}
        strokeDasharray={dashed ? "10 8" : 1}
        strokeDashoffset={dashed ? undefined : 1 - reveal}
        opacity={dashed ? reveal : 1}
      />
      <path
        d={head}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={Math.max(0, Math.min(1, (reveal - 0.85) / 0.15))}
      />
      {spec.label !== undefined && spec.labelAt !== undefined && (
        <text
          x={spec.labelAt[0]}
          y={spec.labelAt[1]}
          textAnchor="middle"
          fontFamily={fonts.sans}
          fontSize={20}
          fill={theme.ink2}
          opacity={reveal}
        >
          {spec.label}
        </text>
      )}
      {reveal >= 1 && <circle cx={packet[0]} cy={packet[1]} r={6} fill={color} />}
    </g>
  );
};
