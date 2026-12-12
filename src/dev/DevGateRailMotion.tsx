import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GATE_IDS } from "../data/types";
import { eventsFor, submission, toolLabels } from "../data/select";
import { fonts, theme } from "../config/theme";
import { FontsReady } from "../lib/fonts";
import { GateRailMotion } from "../gfx/GateRailMotion";
import { recordedGateSteps } from "./DevGateRail";
import { Mono } from "../ui/kit";

export const DEV_GATE_RAIL_MOTION_FRAMES = 240;

function failedTool(gate: string): string {
  const tool = toolLabels().find((label) =>
    eventsFor(label).some((event) => event.type === "forge.gate.failed" && event.facts.gate === gate),
  );
  if (!tool) throw new Error(`DevGateRailMotion needs a recorded ${gate} failure`);
  return tool;
}

export const DevGateRailMotion: React.FC = () => {
  const frame = useCurrentFrame();
  const firstGate = GATE_IDS[0];
  const laterGate = GATE_IDS[5];
  const firstFailure = failedTool(firstGate);
  const laterFailure = failedTool(laterGate);

  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper, color: theme.ink }}>
        <div style={{ position: "absolute", left: 80, top: 62 }}>
          <h1 style={{ margin: 0, fontFamily: fonts.display, fontSize: 56 }}>Failure stops the rail</h1>
          <p style={{ margin: "8px 0 0", color: theme.ink3, fontFamily: fonts.sans, fontSize: 24 }}>
            Recorded failures at {firstGate} and {laterGate}
          </p>
        </div>
        {[{ gate: firstGate, tool: firstFailure }, { gate: laterGate, tool: laterFailure }].map(({ gate, tool }, index) => (
          <div
            key={gate}
            style={{
              position: "absolute",
              left: index === 0 ? 50 : 990,
              top: 190,
              width: 880,
              height: 650,
              boxSizing: "border-box",
              border: `1px solid ${theme.rule}`,
              borderRadius: 16,
              padding: 18,
              background: theme.raised,
              boxShadow: theme.panelShadow,
            }}
          >
            <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 32 }}>{gate} failure</h2>
            <p style={{ margin: "8px 0 0", color: theme.ink3, fontFamily: fonts.sans, fontSize: 20 }}>
              <Mono>{submission(tool).name}</Mono>
            </p>
            <GateRailMotion
              frame={frame}
              steps={recordedGateSteps(tool, gate === firstGate ? 40 : 20, gate === firstGate ? 28 : 16)}
              x={8}
              y={310}
              w={824}
              size={56}
            />
          </div>
        ))}
      </AbsoluteFill>
    </FontsReady>
  );
};
