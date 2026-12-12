import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../config/theme";
import { evidence } from "../data/select";
import { DecoyRack, decoyRackHeight } from "../gfx/DecoyRack";
import { FontsReady } from "../lib/fonts";

export const DEV_DECOY_RACK_FRAMES = 180;

const READS = [
  { index: 0, at: 40 },
  { index: 1, at: 70 },
  { index: 2, at: 100 },
] as const;

function plantedCount(): number {
  for (const e of evidence.events) {
    const metrics = e.facts.metrics as Record<string, unknown> | undefined;
    if (metrics && typeof metrics.decoys_planted === "number") return metrics.decoys_planted;
  }
  throw new Error("decoys_planted is not in the evidence");
}

export const DevDecoyRack: React.FC = () => {
  const frame = useCurrentFrame();
  const count = plantedCount();
  const w = 1200;
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <DecoyRack
          frame={frame}
          x={(1920 - w) / 2}
          y={(1080 - decoyRackHeight(count)) / 2}
          w={w}
          count={count}
          reads={READS}
        />
      </AbsoluteFill>
    </FontsReady>
  );
};
