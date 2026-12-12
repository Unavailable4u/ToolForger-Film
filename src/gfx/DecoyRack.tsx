import React from "react";
import { useVideoConfig } from "remotion";
import { alpha, fonts, theme } from "../config/theme";
import { clamp01 } from "../lib/ease";
import { spr } from "../lib/spring";

export interface DecoyRead {
  index: number;
  at: number;
}

export interface DecoyRackProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  count: number;
  reads: readonly DecoyRead[];
}

const COLUMNS = 3;
const GAP = 20;
const CARD_H = 112;
const HEAD_H = 48;
const SHAKE_PX = 9;

export function decoyRackHeight(count: number): number {
  const rows = Math.ceil(count / COLUMNS);
  return HEAD_H + rows * CARD_H + Math.max(0, rows - 1) * GAP;
}

const maskLength = (index: number): number => 12 + ((index * 3) % 5);

const Lock: React.FC<{ color: string }> = ({ color }) => (
  <svg width={32} height={32} viewBox="0 0 32 32" fill="none" style={{ display: "block", flexShrink: 0 }}>
    <path d="M10 14V10a6 6 0 0 1 12 0v4" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
    <rect x={6} y={14} width={20} height={14} rx={3} fill={color} />
  </svg>
);

const Mask: React.FC<{ length: number; color: string }> = ({ length, color }) => (
  <svg width={length * 14} height={14} style={{ display: "block" }}>
    {Array.from({ length }, (_, i) => (
      <circle key={i} cx={7 + i * 14} cy={7} r={4} fill={color} />
    ))}
  </svg>
);

export const DecoyRack: React.FC<DecoyRackProps> = ({ frame, x, y, w, count, reads }) => {
  const { fps } = useVideoConfig();
  const cardW = (w - (COLUMNS - 1) * GAP) / COLUMNS;
  const readAt = new Map<number, number>();
  reads.forEach((r) => {
    const prev = readAt.get(r.index);
    if (prev === undefined || r.at < prev) readAt.set(r.index, r.at);
  });
  const total = Array.from(readAt.values()).filter((at) => frame >= at).length;

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: decoyRackHeight(count) }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          height: 36,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 16px",
          boxSizing: "border-box",
          borderRadius: 999,
          border: `1.5px solid ${total > 0 ? theme.bad : theme.rule2}`,
          background: total > 0 ? theme.badWash : "transparent",
          fontFamily: fonts.mono,
          fontSize: 22,
          lineHeight: 1,
          color: total > 0 ? theme.bad : theme.ink3,
        }}
      >
        <span>reads</span>
        <span style={{ fontWeight: 700 }}>{total}</span>
      </div>
      {Array.from({ length: count }, (_, i) => {
        const at = readAt.get(i);
        const local = at === undefined ? 0 : frame - at;
        const lit = at === undefined ? 0 : clamp01(spr(frame, fps, at, "uiPop"));
        const decay = at === undefined ? 0 : Math.max(0, 1 - spr(frame, fps, at, "settle"));
        const shake = local > 0 ? Math.sin(local * 1.7) * SHAKE_PX * decay : 0;
        const col = i % COLUMNS;
        const row = Math.floor(i / COLUMNS);
        const read = at !== undefined && frame >= at;
        const ink = read ? theme.bad : theme.ink3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: col * (cardW + GAP),
              top: HEAD_H + row * (CARD_H + GAP),
              width: cardW,
              height: CARD_H,
              boxSizing: "border-box",
              borderRadius: 8,
              border: `${read ? 2 : 1}px solid ${read ? theme.bad : theme.rule}`,
              background: read ? theme.badWash : theme.raised,
              transform: `translateX(${shake}px)`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: theme.hatchBad,
                opacity: lit,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "0 24px",
              }}
            >
              <Lock color={ink} />
              <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
                <Mask length={maskLength(i)} color={read ? alpha(theme.bad, 0.9) : theme.ink3} />
                <div
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: 20,
                    lineHeight: 1,
                    color: read ? theme.bad : "transparent",
                    fontWeight: 700,
                  }}
                >
                  read
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
