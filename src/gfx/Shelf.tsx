import React from "react";
import { alpha, theme } from "../config/theme";
import type { ToolStatus } from "../data/types";
import { clamp01 } from "../lib/ease";
import { Tile, type TileTone } from "./Tile";

export interface ShelfTool {
  name: string;
  version: string;
  status: ToolStatus;
}

export interface ShelfProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  tools: readonly ShelfTool[];
  searching?: number;
  found?: number;
  pull?: number;
  empty?: boolean;
  emptyLabel?: string;
}

const TILE_H = 120;
const TILE_MIN_W = 260;
const TILE_MAX_W = 340;
const GAP = 24;
const LIFT = 22;
const BOARD_H = 10;
const ROW_H = LIFT + TILE_H + BOARD_H;
const ROW_GAP = 28;

const TONES: Record<ToolStatus, TileTone> = {
  pending: "neutral",
  verifying: "info",
  verified_basic: "warn",
  verified: "ok",
  active: "ok",
  rejected: "bad",
  quarantined: "bad",
};

export function shelfLayout(w: number, count: number) {
  const n = Math.max(1, count);
  const cols = Math.max(1, Math.min(n, Math.floor((w - GAP) / (TILE_MIN_W + GAP))));
  const rows = Math.ceil(n / cols);
  const tileW = Math.min(TILE_MAX_W, (w - GAP * (cols + 1)) / cols);
  const left = (w - cols * tileW - (cols - 1) * GAP) / 2;
  return {
    cols,
    rows,
    tileW,
    tileH: TILE_H,
    height: rows * ROW_H + (rows - 1) * ROW_GAP,
    slot: (i: number) => ({
      x: left + (i % cols) * (tileW + GAP),
      y: Math.floor(i / cols) * (ROW_H + ROW_GAP) + LIFT,
    }),
  };
}

export const Shelf: React.FC<ShelfProps> = ({
  frame,
  x,
  y,
  w,
  tools,
  searching,
  found,
  pull = 1,
  empty = false,
  emptyLabel,
}) => {
  const isEmpty = empty || tools.length === 0;
  const count = isEmpty ? 1 : tools.length;
  const layout = shelfLayout(w, count);
  const sweep = searching === undefined ? null : clamp01(searching);
  const sweeping = sweep !== null && sweep > 0 && sweep < 1;
  const hasFound = !isEmpty && found !== undefined && found >= 0 && found < tools.length;
  const p = hasFound ? clamp01(pull) : 0;
  const breathe = 1 + 0.008 * Math.sin((frame / 45) * Math.PI);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: layout.height }}>
      {Array.from({ length: layout.rows }, (_, row) => (
        <div
          key={row}
          style={{
            position: "absolute",
            left: 0,
            top: row * (ROW_H + ROW_GAP) + LIFT + TILE_H,
            width: w,
            height: BOARD_H,
            borderRadius: 4,
            background: theme.rule2,
            boxShadow: theme.liftShadow,
          }}
        />
      ))}
      {isEmpty ? (
        <>
          <Tile {...layout.slot(0)} w={layout.tileW} h={TILE_H} title={emptyLabel ?? ""} tone="neutral" state="empty" />
          {sweeping ? (
            <div
              style={{
                position: "absolute",
                left: sweep * (w - 120),
                top: LIFT,
                width: 120,
                height: TILE_H,
                background: `linear-gradient(90deg, transparent, ${alpha(theme.accent, 0.22)}, transparent)`,
              }}
            />
          ) : null}
        </>
      ) : (
        tools.map((tool, i) => {
          const chosen = hasFound && i === found;
          const slot = layout.slot(i);
          const emphasis = sweeping ? Math.max(0, 1 - Math.abs(sweep * (tools.length + 1) - 1 - i)) : 0;
          return (
            <div
              key={`${tool.name}@${tool.version}`}
              style={{
                position: "absolute",
                left: slot.x,
                top: slot.y,
                width: layout.tileW,
                height: TILE_H,
                zIndex: chosen ? 1 : 0,
                opacity: hasFound && !chosen ? 1 - 0.55 * p : 1,
                transform: chosen ? `translateY(${-LIFT * p}px) scale(${1 + (1.06 * breathe - 1) * p})` : undefined,
              }}
            >
              <Tile
                x={0}
                y={0}
                w={layout.tileW}
                h={TILE_H}
                title={tool.name}
                sub={`${tool.version} · ${tool.status}`}
                tone={TONES[tool.status]}
                state={chosen && p > 0 ? "found" : "idle"}
                emphasis={emphasis}
              />
            </div>
          );
        })
      )}
    </div>
  );
};
