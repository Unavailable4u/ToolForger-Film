import React from "react";
import { theme } from "../config/theme";
import { GATE_IDS, type GateId, type GateState } from "../data/types";
import { GateNode } from "./GateNode";

export interface GateRailProps {
  states: Record<GateId, GateState>;
  x: number;
  y: number;
  w: number;
  active?: number;
  from?: number;
  to?: number;
  packet?: number;
  pulse?: number;
  size?: number;
}

const COUNT = GATE_IDS.length;
const NODE_SIZE = 112;
const LINE = 4;
const PACKET = 32;
const PACKET_GAP = 16;
const STEM = 3;
const DIM = 0.3;

const DECIDED: readonly GateState[] = ["passed", "failed", "skipped"];

export const GateRailSample: Record<GateId, GateState> = {
  G1: "passed",
  G2: "passed",
  G3: "passed",
  G4: "passed",
  G5: "skipped",
  G6: "passed",
  G7: "not-run",
};

export function gateX(i: number, w: number): number {
  return (w * (2 * i + 1)) / (2 * COUNT);
}

function packetX(p: number, w: number): number {
  const stops = [0, ...GATE_IDS.map((_, i) => gateX(i, w))];
  const t = Math.max(0, Math.min(COUNT, p));
  const k = Math.min(COUNT - 1, Math.floor(t));
  return stops[k] + (stops[k + 1] - stops[k]) * (t - k);
}

export const GateRail: React.FC<GateRailProps> = ({ states, x, y, w, active, from = 0, to = COUNT - 1, packet, pulse = 0, size }) => {
  const node = size ?? Math.min(NODE_SIZE, Math.floor((w / COUNT) * 0.62));
  const lo = Math.max(0, Math.min(COUNT - 1, Math.round(from)));
  const hi = Math.max(lo, Math.min(COUNT - 1, Math.round(to)));
  let decided = -1;
  GATE_IDS.forEach((g, i) => {
    if (DECIDED.includes(states[g])) decided = i;
  });
  const points = [0, ...GATE_IDS.map((_, i) => gateX(i, w)), w];

  return (
    <>
      <svg
        width={w}
        height={LINE * 2}
        viewBox={`0 0 ${w} ${LINE * 2}`}
        style={{ position: "absolute", left: x, top: y - LINE, display: "block", overflow: "visible" }}
      >
        {points.slice(0, -1).map((start, k) => {
          const solid = k <= decided;
          const aIn = k === 0 ? lo <= 0 : k - 1 >= lo;
          const bIn = k === COUNT ? hi >= COUNT - 1 : k <= hi;
          return (
            <line
              key={k}
              x1={start}
              y1={LINE}
              x2={points[k + 1]}
              y2={LINE}
              stroke={solid ? theme.ink2 : theme.ink3}
              strokeWidth={solid ? LINE : LINE - 1}
              strokeDasharray={solid ? undefined : "14 10"}
              opacity={aIn && bIn ? 1 : DIM}
            />
          );
        })}
      </svg>
      {GATE_IDS.map((g, i) => (
        <GateNode
          key={g}
          gate={g}
          state={states[g]}
          x={x + gateX(i, w)}
          y={y}
          size={node}
          active={active === i}
          pulse={pulse}
          dim={i < lo || i > hi}
        />
      ))}
      {packet !== undefined && (
        <>
          <div
            style={{
              position: "absolute",
              left: x + packetX(packet, w) - STEM / 2,
              top: y - node / 2 - PACKET_GAP,
              width: STEM,
              height: PACKET_GAP,
              background: theme.accent,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: x + packetX(packet, w) - PACKET / 2,
              top: y - node / 2 - PACKET_GAP - PACKET,
              width: PACKET,
              height: PACKET,
              boxSizing: "border-box",
              borderRadius: 4,
              border: `3px solid ${theme.accent}`,
              background: theme.raised,
            }}
          />
        </>
      )}
    </>
  );
};
