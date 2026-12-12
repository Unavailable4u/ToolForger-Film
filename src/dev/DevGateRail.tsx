import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GATE_IDS } from "../data/types";
import { gateOutcome, submission, toolLabels } from "../data/select";
import { fonts, theme } from "../config/theme";
import { FontsReady } from "../lib/fonts";
import { GateRailMotion } from "../gfx/GateRailMotion";
import type { GateStep } from "../gfx/gateMotion";
import { Mono } from "../ui/kit";

export const DEV_GATE_RAIL_FRAMES = 240;

function firstForgeTool(): string {
  const tool = toolLabels().find((label) => submission(label).act === "forge");
  if (!tool) throw new Error("DevGateRail needs a recorded forge tool");
  return tool;
}

export function recordedGateSteps(tool: string, firstAt = 40, spacing = 28): GateStep[] {
  return GATE_IDS.flatMap((gate, index) => {
    const outcome = gateOutcome(tool, gate).state;
    if (outcome !== "passed" && outcome !== "failed" && outcome !== "skipped") return [];
    return [{ gate, at: firstAt + index * spacing, outcome }];
  });
}

export const DevGateRail: React.FC = () => {
  const frame = useCurrentFrame();
  const tool = firstForgeTool();
  const steps = recordedGateSteps(tool);

  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper, color: theme.ink }}>
        <div style={{ position: "absolute", left: 100, top: 100 }}>
          <h1 style={{ margin: 0, fontFamily: fonts.display, fontSize: 64 }}>Verification rail</h1>
          <p style={{ margin: "12px 0 0", color: theme.ink3, fontFamily: fonts.sans, fontSize: 28 }}>
            Recorded gate outcomes for <Mono>{tool}</Mono>
          </p>
        </div>
        <GateRailMotion frame={frame} steps={steps} x={90} y={450} w={1740} />
      </AbsoluteFill>
    </FontsReady>
  );
};
