import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../config/theme";
import { ARCH_EDGES, ARCH_NODE_IDS } from "../gfx/archLayout";
import { ArchitectureDiagram } from "../gfx/ArchitectureDiagram";
import { clamp01, signature } from "../lib/ease";
import { FontsReady } from "../lib/fonts";

export const DEV_ARCHITECTURE_FRAMES = 180;

const FIRST = 8;
const STEP = 16;
const NODE_LEN = 14;
const EDGE_LEN = 24;
const EDGE_LAG = 10;

const nodeStart = (id: string): number => FIRST + ARCH_NODE_IDS.indexOf(id) * STEP;

export const DevArchitecture: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = (id: string): number => {
    const edge = ARCH_EDGES.find((e) => e.id === id);
    if (edge) {
      const start = Math.max(nodeStart(edge.from), nodeStart(edge.to)) + EDGE_LAG;
      return signature(clamp01((frame - start) / EDGE_LEN));
    }
    return signature(clamp01((frame - nodeStart(id)) / NODE_LEN));
  };
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <ArchitectureDiagram frame={frame} reveal={reveal} />
      </AbsoluteFill>
    </FontsReady>
  );
};
