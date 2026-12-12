import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { s3Copy } from "../config/copy/s3";
import { layout, theme } from "../config/theme";
import { act, parseLabel, toolLabels, toolStatusAt } from "../data/select";
import type { ActId } from "../data/types";
import { CompareStrip, type CompareSide } from "../gfx/CompareStrip";
import { Shelf, type ShelfTool } from "../gfx/Shelf";
import { mapRange } from "../lib/ease";
import { FontsReady } from "../lib/fonts";
import { spr } from "../lib/spring";

export const DEV_SHELF_COMPARE_FRAMES = 180;

const WIDTH = 1920 - layout.safeMargin * 2;
const STRIP_W = 1280;

const TOOLS: readonly ShelfTool[] = toolLabels().map((label) => ({
  ...parseLabel(label),
  status: toolStatusAt(label, Number.POSITIVE_INFINITY),
}));

const FOUND = TOOLS.findIndex((t) => t.name === "sqlite_query");

const side = (id: ActId, title: string): CompareSide => {
  const { steps, requests, wallMs, tokensEstimated } = act(id);
  return { title, steps, requests, wallMs, tokensEstimated };
};

export const DevShelfCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const searching = mapRange(frame, 20, 80, 0, 1);
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <Shelf frame={frame} x={layout.safeMargin} y={96} w={WIDTH} tools={[]} searching={searching} empty emptyLabel="no tool fits" />
        <Shelf
          frame={frame}
          x={layout.safeMargin}
          y={336}
          w={WIDTH}
          tools={TOOLS}
          searching={searching}
          found={frame >= 80 ? FOUND : undefined}
          pull={spr(frame, fps, 80)}
        />
        <CompareStrip
          frame={frame}
          x={(1920 - STRIP_W) / 2}
          y={580}
          w={STRIP_W}
          left={side("forge", s3Copy.forge)}
          right={side("reuse", s3Copy.reuse)}
          reveal={mapRange(frame, 50, 110, 0, 1)}
        />
      </AbsoluteFill>
    </FontsReady>
  );
};
