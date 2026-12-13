import React from "react";
import { kf } from "../config/camera";
import { s8Copy } from "../config/copy/s8";
import { SCENES } from "../config/timeline";
import { Caption } from "../fx/Caption";
import { ArchitectureDiagram } from "../gfx/ArchitectureDiagram";
import { ARCH_EDGES, ARCH_NODE_IDS } from "../gfx/archLayout";
import { clamp01, mapRange, signature } from "../lib/ease";
import type { SceneModule, SceneOverlay } from "./types";
import { DESK_HIDDEN } from "./types";

const { start: START, end: END } = SCENES.S8;

const NODE_AT: Readonly<Record<string, number>> = {
  client: START,
  server: 4530,
  registry: 4575,
  pipeline: 4620,
  sandbox: 4638,
  ledger: 4680,
  operator: 4740,
};

const NODE_FRAMES = 14;
const EDGE_FRAMES = 24;
const EDGE_LAG = 10;

const CAP1_AT = START;
const CAP2_AT = 4530;
const CAP3_AT = 4620;
const CAP4_AT = 4740;
const CAPTION_END = 4905;
const CAPTION_SIZE = 64;

const FADE_AT = 4890;
const PUSH = 0.04;

const startOf = (id: string): number => {
  const at = NODE_AT[id];
  if (at === undefined) throw new Error(`S8 has no reveal frame for node ${id}`);
  return at;
};

for (const id of ARCH_NODE_IDS) startOf(id);

const EDGE_AT: Readonly<Record<string, number>> = Object.fromEntries(
  ARCH_EDGES.map((edge) => [edge.id, Math.max(startOf(edge.from), startOf(edge.to)) + EDGE_LAG]),
);

const CAP4_PARTS = s8Copy.cap4.split(", ");
if (CAP4_PARTS.length !== 3) throw new Error("S8 cap4 is expected to hold three comma-separated phrases");
const CAP4_LINES = [`${CAP4_PARTS[0]}, ${CAP4_PARTS[1]},`, CAP4_PARTS[2]] as const;

const CAPTIONS = [
  { text: s8Copy.cap1, highlight: "MCP server", start: CAP1_AT, end: CAP2_AT },
  { text: s8Copy.cap2, highlight: "find and reuse", start: CAP2_AT, end: CAP3_AT },
  { text: s8Copy.cap3, highlight: "MiniLocker", start: CAP3_AT, end: CAP4_AT },
  { text: CAP4_LINES, highlight: "never the agent", start: CAP4_AT, end: CAPTION_END },
] as const;

const Overlay: SceneOverlay = ({ frame }) => {
  const reveal = (id: string): number => {
    const edgeAt = EDGE_AT[id];
    if (edgeAt !== undefined) return signature(clamp01((frame - edgeAt) / EDGE_FRAMES));
    return signature(clamp01((frame - startOf(id)) / NODE_FRAMES));
  };
  const push = 1 + PUSH * clamp01((frame - START) / (END - START));
  const fade = 1 - mapRange(frame, FADE_AT, END, 0, 1, signature);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "center center" }}>
        <ArchitectureDiagram frame={frame} reveal={reveal} />
      </div>
      {CAPTIONS.map((caption) => (
        <Caption
          key={caption.start}
          text={caption.text}
          highlight={caption.highlight}
          startFrame={caption.start}
          endFrame={caption.end}
          size={CAPTION_SIZE}
        />
      ))}
    </div>
  );
};

export const S8: SceneModule = {
  overlay: Overlay,
  camera: [kf(START, "fullDesk"), kf(END, "fullDesk")],
  cursor: [],
  reveal: () => DESK_HIDDEN,
  cues: [],
};
