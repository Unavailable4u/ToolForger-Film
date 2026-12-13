import React from "react";
import { useVideoConfig } from "remotion";
import { fonts, theme } from "../../config/theme";
import { clamp01 } from "../../lib/ease";
import { riseProgress, riseStyle } from "../../lib/rise";
import { spr } from "../../lib/spring";
import { STATE_STYLES, type StateTone } from "./ResultStamp";

export type PartnerId = "wellknown" | "sandcovery" | "boxlite";

export type PipelineNodeId = PartnerId | "need" | "forge" | "gates" | "person";

export const PARTNER_NAMES: Record<PartnerId, string> = { wellknown: "Wellknown", sandcovery: "Sandcovery", boxlite: "BoxLite" };

export const PIPELINE_ORDER: readonly PipelineNodeId[] = ["need", "wellknown", "forge", "gates", "sandcovery", "boxlite", "person"];

export const PIPELINE_SIZE = { w: 1728, h: 440 } as const;

export interface PipelineResult {
  label: string;
  tone: StateTone;
  from?: number;
}

export interface PartnerPipelineProps {
  frame: number;
  active?: PipelineNodeId;
  activeFrom?: number;
  reveal?: number;
  results?: Partial<Record<PartnerId, PipelineResult>>;
  x?: number;
  y?: number;
  w?: number;
}

interface NodeSpec {
  title: string;
  sub: string;
  x: number;
  y: number;
  w: number;
  h: number;
  partner: boolean;
}

const GAP = (PIPELINE_SIZE.w - 4 * 200 - 2 * 330) / 5;
const COL = {
  need: 0,
  wellknown: 200 + GAP,
  forge: 530 + 2 * GAP,
  gates: 730 + 3 * GAP,
  sandcovery: 930 + 4 * GAP,
  person: 1260 + 5 * GAP,
};
const ROW_Y = 70;
const LOW_Y = 250;

const plain = (title: string, sub: string, x: number): NodeSpec => ({ title, sub, x, y: ROW_Y - 50, w: 200, h: 100, partner: false });

const partner = (id: PartnerId, sub: string, x: number, y: number, h: number): NodeSpec => ({
  title: PARTNER_NAMES[id],
  sub,
  x,
  y,
  w: 330,
  h,
  partner: true,
});

const NODES: Record<PipelineNodeId, NodeSpec> = {
  need: plain("need", "a task", COL.need),
  wellknown: partner("wellknown", "looks first", COL.wellknown, 0, 140),
  forge: plain("forge", "a new tool", COL.forge),
  gates: plain("local gates", "on this machine", COL.gates),
  sandcovery: partner("sandcovery", "second opinion", COL.sandcovery, 0, 140),
  boxlite: partner("boxlite", "fallback", COL.sandcovery, LOW_Y, 130),
  person: plain("a person", "decides", COL.person),
};

type Point = readonly [number, number];

const rightOf = (n: NodeSpec): Point => [n.x + n.w, n.y + n.h / 2];
const leftOf = (n: NodeSpec): Point => [n.x, n.y + n.h / 2];
const centreX = (n: NodeSpec): number => n.x + n.w / 2;

const EDGES: readonly { to: PipelineNodeId; from: PipelineNodeId; points: readonly Point[] }[] = [
  { from: "need", to: "wellknown", points: [rightOf(NODES.need), leftOf(NODES.wellknown)] },
  { from: "wellknown", to: "forge", points: [rightOf(NODES.wellknown), leftOf(NODES.forge)] },
  { from: "forge", to: "gates", points: [rightOf(NODES.forge), leftOf(NODES.gates)] },
  { from: "gates", to: "sandcovery", points: [rightOf(NODES.gates), leftOf(NODES.sandcovery)] },
  {
    from: "sandcovery",
    to: "boxlite",
    points: [
      [centreX(NODES.sandcovery), NODES.sandcovery.h],
      [centreX(NODES.sandcovery), LOW_Y],
    ],
  },
  { from: "sandcovery", to: "person", points: [rightOf(NODES.sandcovery), leftOf(NODES.person)] },
  {
    from: "boxlite",
    to: "person",
    points: [rightOf(NODES.boxlite), [centreX(NODES.person), rightOf(NODES.boxlite)[1]], [centreX(NODES.person), ROW_Y + 50]],
  },
];

const length = (points: readonly Point[]): number =>
  points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);

const along = (points: readonly Point[], t: number): Point => {
  let left = clamp01(t) * length(points);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const part = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= part) return [a[0] + ((b[0] - a[0]) * left) / part, a[1] + ((b[1] - a[1]) * left) / part];
    left -= part;
  }
  return points[points.length - 1];
};

const FLOW_FRAMES = 30;

export const PartnerPipeline: React.FC<PartnerPipelineProps> = ({
  frame,
  active,
  activeFrom = 0,
  reveal = PIPELINE_ORDER.length,
  results = {},
  x = 96,
  y = 300,
  w = PIPELINE_SIZE.w,
}) => {
  const { fps } = useVideoConfig();
  const shown = (id: PipelineNodeId) => clamp01(reveal - PIPELINE_ORDER.indexOf(id));
  const live = active !== undefined && frame >= activeFrom;
  const grow = live ? spr(frame, fps, activeFrom, "uiPop") : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: PIPELINE_SIZE.w,
        height: PIPELINE_SIZE.h,
        transform: `scale(${w / PIPELINE_SIZE.w})`,
        transformOrigin: "0 0",
      }}
    >
      <svg width={PIPELINE_SIZE.w} height={PIPELINE_SIZE.h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {EDGES.map(({ from, to, points }) => {
          const p = Math.min(shown(from), shown(to));
          if (p <= 0) return null;
          const lit = live && to === active;
          const total = length(points);
          const dot = along(points, ((frame - activeFrom) % FLOW_FRAMES) / FLOW_FRAMES);
          return (
            <g key={`${from}-${to}`}>
              <polyline
                points={points.map((pt) => pt.join(",")).join(" ")}
                fill="none"
                stroke={lit ? theme.accent : theme.rule2}
                strokeWidth={lit ? 6 : 4}
                strokeDasharray={total}
                strokeDashoffset={total * (1 - p)}
              />
              {lit ? <circle cx={dot[0]} cy={dot[1]} r={9} fill={theme.accent} /> : null}
            </g>
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          left: centreX(NODES.sandcovery) + 16,
          top: 204,
          fontFamily: fonts.sans,
          fontStyle: "italic",
          fontSize: 24,
          lineHeight: "32px",
          color: theme.ink2,
          whiteSpace: "nowrap",
          opacity: shown("boxlite"),
        }}
      >
        only if nothing was checked
      </div>

      {PIPELINE_ORDER.map((id) => {
        const node = NODES[id];
        const p = shown(id);
        if (p <= 0) return null;
        const result = node.partner ? results[id as PartnerId] : undefined;
        const resultOn = result !== undefined && frame >= (result.from ?? 0);
        const state = resultOn ? STATE_STYLES[result.tone] : undefined;
        const lit = live && id === active;
        const human = id === "person";
        const border = lit ? theme.accent : human ? theme.warn : node.partner ? theme.ink : theme.rule2;
        return (
          <React.Fragment key={id}>
            <div
              style={{
                position: "absolute",
                left: node.x,
                top: node.y,
                width: node.w,
                height: node.h,
                opacity: p,
                transform: `translateY(${((1 - p) * 14).toFixed(2)}px) scale(${(1 + (lit ? 0.06 * grow : 0)).toFixed(4)})`,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  borderRadius: 16,
                  border: `${lit ? 7 : node.partner ? 4 : 2}px ${state?.line ?? "solid"} ${border}`,
                  background: human ? theme.warnWash : theme.raised,
                  boxShadow: lit ? theme.liftShadow : theme.panelShadow,
                  whiteSpace: "nowrap",
                }}
              >
                <div
                  style={{
                    fontFamily: node.partner ? fonts.display : fonts.sans,
                    fontWeight: 700,
                    fontSize: node.partner ? 48 : 32,
                    lineHeight: 1.1,
                    color: theme.ink,
                  }}
                >
                  {node.title}
                </div>
                <div style={{ fontFamily: fonts.sans, fontSize: node.partner ? 26 : 22, lineHeight: 1.2, color: theme.ink2 }}>
                  {node.sub}
                </div>
              </div>
            </div>
            {resultOn && state ? (
              <div
                style={{
                  position: "absolute",
                  left: node.x,
                  top: node.y + node.h + 14,
                  width: node.w,
                  display: "flex",
                  justifyContent: "center",
                  ...riseStyle(riseProgress(frame, result.from ?? 0)),
                }}
              >
                <div
                  style={{
                    fontFamily: fonts.sans,
                    fontWeight: 700,
                    fontSize: 28,
                    lineHeight: "36px",
                    padding: "2px 22px",
                    borderRadius: 999,
                    border: `3px ${state.line} ${state.fg}`,
                    color: state.fg,
                    backgroundColor: state.wash,
                    backgroundImage: state.hatch,
                    whiteSpace: "nowrap",
                  }}
                >
                  {result.label}
                </div>
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
