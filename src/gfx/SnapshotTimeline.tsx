import React from "react";
import { useVideoConfig } from "remotion";
import { fonts, theme } from "../config/theme";
import { clamp01 } from "../lib/ease";
import { spr } from "../lib/spring";

export interface SnapshotStep {
  at: number;
  name: string;
  label?: string;
}

export interface SnapshotRewind {
  from: number;
  to: number;
  at: number;
}

export interface SnapshotTimelineProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  steps: readonly SnapshotStep[];
  snapshotLabel?: string;
  rewind?: SnapshotRewind;
  closeAt?: number;
  closeText?: string;
}

export const SNAPSHOT_TIMELINE_H = 280;
export const SNAPSHOT_CLOSE_TEXT = "closed, audited";

const PAD = 48;
const R = 28;
const CAP_W = 300;
const CAP_H = 64;
const LINE_Y = 140;
const MAX_GAP = 320;

const Cylinder: React.FC<{ cx: number; top: number; color: string; fill: string }> = ({ cx, top, color, fill }) => {
  const rx = 26;
  const ry = 8;
  const h = 44;
  return (
    <g stroke={color} strokeWidth={2} fill={fill}>
      <path d={`M${cx - rx} ${top + ry}V${top + h}a${rx} ${ry} 0 0 0 ${rx * 2} 0V${top + ry}`} />
      <ellipse cx={cx} cy={top + ry} rx={rx} ry={ry} />
    </g>
  );
};

export const SnapshotTimeline: React.FC<SnapshotTimelineProps> = ({
  frame,
  x,
  y,
  w,
  steps,
  snapshotLabel,
  rewind,
  closeAt,
  closeText = SNAPSHOT_CLOSE_TEXT,
}) => {
  const { fps } = useVideoConfig();
  const n = steps.length;
  const reserve = closeAt === undefined ? 0 : CAP_W + 40;
  const usable = Math.max(0, w - PAD * 2 - reserve);
  const gap = n > 1 ? Math.min(MAX_GAP, usable / (n - 1)) : 0;
  const sx = (i: number) => PAD + i * gap;
  const lastX = n > 0 ? sx(n - 1) : PAD;
  const capX = Math.max(lastX + R + 40, w - PAD - CAP_W);

  const rewindP = rewind ? clamp01(spr(frame, fps, rewind.at, "panel")) : 0;
  const fadeP = rewind ? clamp01(spr(frame, fps, rewind.at + 14, "settle")) : 0;

  const parentOf = (i: number): number => (rewind && i === rewind.from + 1 ? rewind.to : i - 1);
  const discarded = (i: number): boolean => rewind !== undefined && i > rewind.to && i <= rewind.from;

  const arc = (() => {
    if (!rewind || rewind.from >= n || rewind.to >= n) return null;
    const x1 = sx(rewind.from);
    const x2 = sx(rewind.to);
    const yy = LINE_Y - R - 6;
    const lift = Math.min(110, Math.abs(x1 - x2) * 0.5 + 30);
    const cx = (x1 + x2) / 2;
    const cy = yy - lift;
    const dx = x2 - cx;
    const dy = yy - cy;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const head = `M${x2 - ux * 16 - uy * 9} ${yy - uy * 16 + ux * 9}L${x2} ${yy}L${x2 - ux * 16 + uy * 9} ${yy - uy * 16 - ux * 9}`;
    return { d: `M${x1} ${yy}Q${cx} ${cy} ${x2} ${yy}`, head, cx, top: yy - lift / 2 - 14 };
  })();

  const capP = closeAt === undefined ? 0 : clamp01(spr(frame, fps, closeAt, "uiPop"));

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: SNAPSHOT_TIMELINE_H }}>
      <svg width={w} height={SNAPSHOT_TIMELINE_H} viewBox={`0 0 ${w} ${SNAPSHOT_TIMELINE_H}`} style={{ display: "block", overflow: "visible" }}>
        {steps.map((s, i) => {
          if (i === 0) return null;
          const p = clamp01(spr(frame, fps, s.at, "panel"));
          const x1 = sx(parentOf(i));
          const x2 = sx(i);
          return (
            <line
              key={`l${i}`}
              x1={x1 + R}
              y1={LINE_Y}
              x2={x1 + R + (x2 - R - x1 - R) * p}
              y2={LINE_Y}
              stroke={theme.ink3}
              strokeWidth={3}
            />
          );
        })}
        {closeAt !== undefined && n > 0 && (
          <line
            x1={lastX + R}
            y1={LINE_Y}
            x2={lastX + R + (capX - lastX - R) * capP}
            y2={LINE_Y}
            stroke={theme.ok}
            strokeWidth={3}
          />
        )}
        {steps.map((s, i) => {
          const p = clamp01(spr(frame, fps, s.at, "uiPop"));
          const dim = discarded(i) ? 1 - 0.7 * fadeP : 1;
          const gone = discarded(i) && fadeP > 0.5;
          const cx = sx(i);
          const label = s.label ?? snapshotLabel;
          return (
            <g key={`s${i}`} opacity={p * dim} transform={`translate(${cx} ${LINE_Y}) scale(${0.6 + 0.4 * p}) translate(${-cx} ${-LINE_Y})`}>
              <circle
                cx={cx}
                cy={LINE_Y}
                r={R}
                fill={theme.raised}
                stroke={gone ? theme.ink3 : theme.ok}
                strokeWidth={2.5}
                strokeDasharray={gone ? "6 5" : undefined}
              />
              <text x={cx} y={LINE_Y + 8} textAnchor="middle" fontFamily={fonts.mono} fontSize={22} fontWeight={700} fill={gone ? theme.ink3 : theme.ink}>
                {s.name}
              </text>
              <line x1={cx} y1={LINE_Y + R} x2={cx} y2={LINE_Y + R + 22} stroke={theme.ink3} strokeWidth={2} />
              <Cylinder cx={cx} top={LINE_Y + R + 22} color={gone ? theme.ink3 : theme.ok} fill={gone ? "transparent" : theme.okWash} />
              {label !== undefined && (
                <text x={cx} y={LINE_Y + R + 22 + 44 + 30} textAnchor="middle" fontFamily={fonts.mono} fontSize={20} fill={theme.ink3}>
                  {label}
                </text>
              )}
            </g>
          );
        })}
        {arc && rewindP > 0 && (
          <g>
            <path d={arc.d} fill="none" stroke={theme.accent} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rewindP} />
            <path d={arc.head} fill="none" stroke={theme.accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={clamp01((rewindP - 0.85) / 0.15)} />
            <text x={arc.cx} y={arc.top} textAnchor="middle" fontFamily={fonts.mono} fontSize={22} fill={theme.accentInk} opacity={rewindP}>
              rewind
            </text>
          </g>
        )}
        {closeAt !== undefined && capP > 0 && (
          <g opacity={capP}>
            <rect x={capX} y={LINE_Y - CAP_H / 2} width={CAP_W} height={CAP_H} rx={10} fill={theme.okWash} stroke={theme.ok} strokeWidth={2.5} />
            <rect x={capX + 20} y={LINE_Y - 4} width={18} height={14} rx={3} fill={theme.ok} />
            <path d={`M${capX + 23} ${LINE_Y - 4}v-5a6 6 0 0 1 12 0v5`} fill="none" stroke={theme.ok} strokeWidth={2.4} strokeLinecap="round" />
            <text x={capX + 52} y={LINE_Y + 8} fontFamily={fonts.mono} fontSize={22} fill={theme.ink}>
              {closeText}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
