import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { PartScript } from "../config/script/types";
import { fonts, layout, theme } from "../config/theme";
import { act, actTimeRange, evidence } from "../data/select";
import { FontsReady } from "../lib/fonts";
import { recordingTime } from "../state/clock";
import { currentAct, currentRoute, currentTool, markerProgress, visibleCalls, visibleEvents } from "../state/derive";
import { validateScript } from "../state/validateScript";

export const DEV_CLOCK_FRAMES = 300;

const forge = actTimeRange("forge");
const attack = actTimeRange("attack");

const SAMPLE: PartScript = {
  pins: [
    { frame: 30, t: forge.start },
    { frame: 150, t: forge.end },
    { frame: 270, t: attack.end },
  ],
  calls: [
    ...act("forge").calls.map((call, i) => ({ act: "forge" as const, step: call.step, frame: 30 + i * 50 })),
    { act: "attack" as const, step: act("attack").calls[0].step, frame: 190 },
  ],
  dash: [
    { frame: 0, route: "live" },
    { frame: 150, route: "version", tool: act("forge").submissions[0].tool },
  ],
  markers: [
    { frame: 30, id: "type:prompt" },
    { frame: 150, id: "promote" },
  ],
};

const BAR_W = 1920 - layout.safeMargin * 2;

const Bar: React.FC<{ label: string; value: number; max: number; marks: readonly number[] }> = ({ label, value, max, marks }) => (
  <div>
    <div style={{ fontSize: 24, color: theme.ink2, marginBottom: 12 }}>{label}</div>
    <div style={{ position: "relative", width: BAR_W, height: 16, background: theme.raised }}>
      <div style={{ position: "absolute", left: 0, top: 0, height: 16, width: (BAR_W * value) / max, background: theme.accent }} />
      {marks.map((mark) => (
        <div key={mark} style={{ position: "absolute", left: (BAR_W * mark) / max - 2, top: -8, width: 4, height: 32, background: theme.ink }} />
      ))}
    </div>
  </div>
);

export const DevClock: React.FC = () => {
  const frame = useCurrentFrame();
  const time = recordingTime(frame, SAMPLE);
  const rows: readonly (readonly [string, string])[] = [
    ["frame", `${frame}`],
    ["recording time", `${time.toFixed(1)} s`],
    ["visible events", `${visibleEvents(frame, SAMPLE).length} of ${evidence.events.length}`],
    ["visible calls", `${visibleCalls(frame, SAMPLE).length} of ${SAMPLE.calls.length}`],
    ["act", currentAct(frame, SAMPLE) ?? "none"],
    ["route", currentRoute(frame, SAMPLE) ?? "none"],
    ["tool", currentTool(frame, SAMPLE) ?? "none"],
    ["promote marker", markerProgress(frame, SAMPLE, "promote").toFixed(2)],
    ["script problems", `${validateScript(SAMPLE).length}`],
  ];
  return (
    <FontsReady>
      <AbsoluteFill
        style={{ background: theme.paper, padding: layout.safeMargin, fontFamily: fonts.mono, color: theme.ink, gap: 56 }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", rowGap: 18, fontSize: 36 }}>
          {rows.map(([label, value]) => (
            <React.Fragment key={label}>
              <div style={{ color: theme.ink2 }}>{label}</div>
              <div>{value}</div>
            </React.Fragment>
          ))}
        </div>
        <Bar label="film frames" value={frame} max={DEV_CLOCK_FRAMES} marks={SAMPLE.pins.map((pin) => pin.frame)} />
        <Bar label="recording time" value={time} max={attack.end} marks={SAMPLE.pins.map((pin) => pin.t)} />
      </AbsoluteFill>
    </FontsReady>
  );
};
