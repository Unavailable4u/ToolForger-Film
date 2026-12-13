import React from "react";
import { kf } from "../config/camera";
import { s8Copy } from "../config/copy/s8";
import { SCENES } from "../config/timeline";
import { Caption } from "../fx/Caption";
import { ArchitectureDiagram } from "../gfx/ArchitectureDiagram";
import { ARCH_EDGES, ARCH_NODE_IDS, PARTNER_EDGES, PARTNER_NODES } from "../gfx/archLayout";
import { clamp01, mapRange, signature } from "../lib/ease";
import { S7 } from "./S7Measured";
import type { SceneModule, SceneOverlay } from "./types";
import { DESK_HIDDEN } from "./types";

const { start: START, end: END } = SCENES.S8;

const NODE_AT: Readonly<Record<string, number>> = {
  client: START,
  server: 4470,
  pipeline: 4500,
  registry: 4515,
  wellknown: 4545,
  sandcovery: 4560,
  boxlite: 4575,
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

for (const id of [...ARCH_NODE_IDS, ...PARTNER_NODES.map((n) => n.id)]) startOf(id);

const EDGE_AT: Readonly<Record<string, number>> = Object.fromEntries(
  [...ARCH_EDGES, ...PARTNER_EDGES].map((edge) => [edge.id, Math.max(startOf(edge.from), startOf(edge.to)) + EDGE_LAG]),
);

const CAPTIONS = [
  { text: s8Copy.cap1, highlight: "MCP server", start: CAP1_AT, end: CAP2_AT },
  { text: s8Copy.cap2, highlight: "three points", start: CAP2_AT, end: CAP3_AT },
  { text: s8Copy.cap3, highlight: "MiniLocker", start: CAP3_AT, end: CAP4_AT },
  { text: s8Copy.cap4, highlight: "never the agent", start: CAP4_AT, end: CAPTION_END },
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
        <ArchitectureDiagram frame={frame} reveal={reveal} partners />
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

const previous = S7.camera[S7.camera.length - 1];

export const S8: SceneModule = {
  overlay: Overlay,
  camera: [
    kf(START, previous.target, {
      padding: previous.padding,
      scaleBias: previous.scaleBias,
      rotateX: previous.rotateX,
      rotateY: previous.rotateY,
      rotateZ: previous.rotateZ,
    }),
    kf(START + 1, "fullDesk", { ease: "signature", frames: 30 }),
    kf(END, "fullDesk"),
  ],
  cursor: [],
  reveal: () => DESK_HIDDEN,
  cues: [],
};
