import React from "react";
import { useVideoConfig } from "remotion";
import { GATE_IDS } from "../data/types";
import { fonts, theme } from "../config/theme";
import { GateRail, gateX } from "./GateRail";
import { gateTimeline, skippedGatePulse, type GateStep } from "./gateMotion";

export const GateRailMotion: React.FC<{
  frame: number;
  steps: readonly GateStep[];
  x: number;
  y: number;
  w: number;
  size?: number;
}> = ({ frame, steps, x, y, w, size }) => {
  const { fps } = useVideoConfig();
  const timeline = gateTimeline(frame, steps, { fps });
  const activeIndex = timeline.active === null ? undefined : GATE_IDS.indexOf(timeline.active);
  const activeState = timeline.active === null ? null : timeline.states[timeline.active];
  const nodeSize = size ?? Math.min(112, Math.floor((w / GATE_IDS.length) * 0.62));
  const flash = [...steps]
    .sort((a, b) => b.at - a.at)
    .find((step) => step.outcome === "skipped" && skippedGatePulse(frame, step.at) > 0);
  const flashIndex = flash ? GATE_IDS.indexOf(flash.gate) : -1;
  const flashPulse = flash ? skippedGatePulse(frame, flash.at) : 0;
  const ringColor =
    activeState === "passed"
      ? theme.ok
      : activeState === "failed"
        ? theme.bad
        : null;

  return (
    <>
      <GateRail
        states={timeline.states}
        x={x}
        y={y}
        w={w}
        size={size}
        active={activeIndex}
        packet={timeline.packet}
        pulse={timeline.pulse}
      />
      {timeline.active !== null && activeIndex !== undefined && ringColor !== null && timeline.pulse > 0 && (
        <>
          <div
            style={{
              position: "absolute",
              left: x + gateX(activeIndex, w) - nodeSize / 2,
              top: y - nodeSize / 2,
              width: nodeSize,
              height: nodeSize,
              boxSizing: "border-box",
              border: `3px ${activeState === "skipped" ? "dashed" : "solid"} ${ringColor}`,
              borderRadius: activeIndex === GATE_IDS.length - 1 ? "50%" : 8,
              opacity: timeline.pulse,
              transform: `scale(${1 + timeline.pulse * 0.12})`,
              pointerEvents: "none",
            }}
          />
        </>
      )}
      {flash && flashIndex >= 0 && flashPulse > 0 && (
        <>
          <div
            style={{
              position: "absolute",
              left: x + gateX(flashIndex, w) - nodeSize / 2,
              top: y - nodeSize / 2,
              width: nodeSize,
              height: nodeSize,
              boxSizing: "border-box",
              border: `3px dashed ${theme.warn}`,
              borderRadius: flashIndex === GATE_IDS.length - 1 ? "50%" : 8,
              opacity: flashPulse,
              transform: `scale(${1 + flashPulse * 0.12})`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: x + gateX(flashIndex, w) - 40,
              top: y + nodeSize / 2 + 110,
              width: 80,
              boxSizing: "border-box",
              padding: "3px 7px",
              border: `1px dashed ${theme.warn}`,
              borderRadius: 6,
              background: theme.warnWash,
              color: theme.warn,
              fontFamily: fonts.serif,
              fontSize: 16,
              lineHeight: 1.1,
              textAlign: "center",
              opacity: flashPulse,
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            no run
          </div>
        </>
      )}
    </>
  );
};
