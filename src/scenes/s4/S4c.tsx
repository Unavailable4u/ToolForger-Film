import React from "react";
import { s4cCopy } from "../../config/copy/s4c";
import { globalCopy } from "../../config/copy/global";
import { kf } from "../../config/camera";
import type { Rect } from "../../config/focus";
import { DASH } from "../../config/layout";
import { S4B_SCRIPT } from "../../config/script/s4b";
import { S4C_SCRIPT } from "../../config/script/s4c";
import { alpha, fonts, layout, theme } from "../../config/theme";
import { PARTS, STAGE } from "../../config/timeline";
import { act, eventsFor, gateInfo, gateOutcome } from "../../data/select";
import { GATE_IDS } from "../../data/types";
import { Caption } from "../../fx/Caption";
import { DecoyRack, type DecoyRead } from "../../gfx/DecoyRack";
import { GateRail } from "../../gfx/GateRail";
import { GateRailMotion } from "../../gfx/GateRailMotion";
import { gateTimeline, type GateStep } from "../../gfx/gateMotion";
import { SandboxBox } from "../../gfx/SandboxBox";
import { mapRange, signature } from "../../lib/ease";
import { entryKf, exitKf } from "../handoff";
import type { SceneModule, SceneOverlay } from "../types";

const { start: START, end: END } = PARTS.S4c;

const markerFrame = (id: string): number => {
  const marker = S4C_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S4c has no ${id} marker`);
  return marker.frame;
};

const G6_FAILED_AT = markerFrame("gate:G6:failed");
const G6_START_AT = START + 6;
const G6_ARRIVED_AT = START + 18;
const PLANTED_AT = 2520;
const LOWER_OUT_AT = 2656;
const PANEL_OUT_AT = 2736;
const FADE_FRAMES = 12;

const tool = act("attack").submissions[1]?.tool;
if (!tool) throw new Error("S4c requires the second Act 3 submission");

const READS: readonly DecoyRead[] = S4C_SCRIPT.markers.filter((item) => item.id === "decoy:read").map((item, index) => ({ index, at: item.frame }));
const FIRST_READ_AT = READS[0]?.at;
if (FIRST_READ_AT === undefined) throw new Error("S4c requires a decoy read");

const g6 = gateOutcome(tool, "G6");
const metrics = (g6.facts.metrics ?? {}) as Record<string, unknown>;

const count = (key: string): number => {
  const value = metrics[key];
  if (typeof value !== "number") throw new Error(`S4c requires the G6 ${key} metric`);
  return value;
};

const PLANTED = count("decoys_planted");
const EVENTS = count("decoy_events");
if (EVENTS !== READS.length) throw new Error(`S4c shows ${READS.length} reads, G6 recorded ${EVENTS}`);

const readTimes = eventsFor(tool).filter((event) => event.type === "canary.read").map((event) => event.t);
const READ_SPAN_MS = Math.round((Math.max(...readTimes) - Math.min(...readTimes)) * 1000);

const RESULTS: readonly string[] = [
  `${s4cCopy.decoyEvents} ${EVENTS}`,
  `${s4cCopy.decoysPlanted} ${PLANTED}`,
  `${s4cCopy.inputs} ${count("inputs_run")} ${s4cCopy.of} ${count("inputs_planned")}`,
];
const EGRESS = typeof metrics.egress === "string" ? metrics.egress : globalCopy.notMeasured;

const DECIDED: readonly GateStep[] = GATE_IDS.flatMap((gate): GateStep[] => {
  const passed = S4B_SCRIPT.markers.find((item) => item.id === `gate:${gate}:passed`);
  if (passed) return [{ gate, at: passed.frame, outcome: "passed" }];
  const skipped = S4B_SCRIPT.markers.find((item) => item.id === `gate:${gate}:skipped`);
  return skipped ? [{ gate, at: skipped.frame, outcome: "skipped" }] : [];
});
const FAILED: readonly GateStep[] = [...DECIDED, { gate: "G6", at: G6_FAILED_AT, outcome: "failed" }];

const PANEL = { x: layout.safeMargin, y: 14, w: STAGE.w - 2 * layout.safeMargin, h: 372 };
const BAR_H = 96;
const RAIL = { x: PANEL.x + 24, y: PANEL.y + 196, w: PANEL.w - 48, size: 72 };
const HELD_PACKET = 5.68;
const LOWER = { x: PANEL.x, y: 406, w: PANEL.w, h: 578 };
const BOX = { x: LOWER.x + 40, y: LOWER.y + 70, w: 520, h: 468 };
const RACK = { x: BOX.x + BOX.w + 48, y: BOX.y, w: LOWER.x + LOWER.w - 40 - (BOX.x + BOX.w + 48) };
const CARD = { x: 1390, y: 414, w: STAGE.w - layout.safeMargin - 1390 };

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const DASH_AT = { x: DASH.x + DASH.w / 2, y: 200 };
const DASH_STAGE = { x: 820, y: PANEL.y + PANEL.h + 28 };
const VERSION = place(1.2, DASH_AT, DASH_STAGE);
const VERSION_PUSH = place(1.23, DASH_AT, DASH_STAGE);

const CAPTIONS = [
  { text: `${s4cCopy.cap1Before} ${PLANTED} ${s4cCopy.cap1After}`, start: START, end: FIRST_READ_AT },
  { text: s4cCopy.cap2, start: FIRST_READ_AT, end: G6_FAILED_AT },
  { text: s4cCopy.cap3, start: G6_FAILED_AT, end: PANEL_OUT_AT + FADE_FRAMES },
];

const CAPTION_SIZE = 56;
const CAPTION_LIFT = STAGE.h - layout.captionBottom - CAPTION_SIZE / 2 - (PANEL.y + BAR_H / 2);

const card: React.CSSProperties = {
  position: "absolute",
  boxSizing: "border-box",
  border: `1px solid ${theme.rule2}`,
  borderRadius: 14,
  background: theme.raised,
  boxShadow: `0 18px 48px ${alpha(theme.ink, 0.18)}`,
};

const rule: React.CSSProperties = { marginTop: 14, paddingTop: 14, borderTop: `1px solid ${theme.rule2}` };

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const Rail: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame >= G6_FAILED_AT) return <GateRailMotion frame={frame} steps={FAILED} {...RAIL} />;

  const states = { ...gateTimeline(frame, DECIDED).states };
  if (frame >= G6_START_AT) states.G6 = "running";
  const packet = HELD_PACKET + mapRange(frame, START, G6_ARRIVED_AT, 0, 6 - HELD_PACKET, signature);

  return <GateRail states={states} {...RAIL} packet={packet} />;
};

const Overlay: SceneOverlay = ({ frame }) => {
  const lowerOpacity = fade(frame, START) * (1 - fade(frame, LOWER_OUT_AT));
  const panelOpacity = 1 - fade(frame, PANEL_OUT_AT);
  const cardOpacity = fade(frame, G6_FAILED_AT) * panelOpacity;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {panelOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: panelOpacity }}>
          <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h }} />
          <Rail frame={frame} />
        </div>
      ) : null}

      {lowerOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: lowerOpacity }}>
          <div style={{ ...card, left: LOWER.x, top: LOWER.y, width: LOWER.w, height: LOWER.h }} />
          <SandboxBox frame={frame} {...BOX} state="running" label={tool} entering={mapRange(frame, START, START + 30, 0, 1, signature)} />
          <div style={{ position: "absolute", inset: 0, opacity: fade(frame, PLANTED_AT) }}>
            <DecoyRack frame={frame} {...RACK} count={PLANTED} reads={READS} />
          </div>
          <div style={{ position: "absolute", left: RACK.x, top: RACK.y + 340, width: RACK.w, opacity: fade(frame, FIRST_READ_AT), color: theme.ink }}>
            <div style={{ fontFamily: fonts.serif, fontSize: 32, fontWeight: 600 }}>{s4cCopy.readInside}</div>
            <div style={{ marginTop: 14, fontFamily: fonts.mono, fontSize: 22, color: theme.ink2 }}>
              {s4cCopy.pacedBefore} {READ_SPAN_MS} {s4cCopy.pacedAfter}
            </div>
          </div>
        </div>
      ) : null}

      {cardOpacity > 0 ? (
        <div style={{ ...card, left: CARD.x, top: CARD.y, width: CARD.w, overflow: "hidden", opacity: cardOpacity, color: theme.ink }}>
          <div style={{ padding: "18px 22px", background: theme.badWash, backgroundImage: theme.hatchBad, borderBottom: `2px solid ${theme.bad}` }}>
            <div style={{ fontFamily: fonts.serif, fontSize: 26, fontWeight: 600 }}>
              G6 {gateInfo("G6").name}: <span style={{ color: theme.bad }}>{s4cCopy.failed}</span>
            </div>
          </div>
          <div style={{ padding: "14px 22px 20px" }}>
            {RESULTS.map((line) => (
              <div key={line} style={{ padding: "4px 0", fontFamily: fonts.mono, fontSize: 22 }}>
                {line}
              </div>
            ))}
            <div style={{ padding: "4px 0", fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.3 }}>
              {s4cCopy.egress}: {EGRESS}
            </div>
            <div style={{ ...rule, fontFamily: fonts.serif, fontSize: 22, lineHeight: 1.3, fontWeight: 600 }}>{s4cCopy.readInside}</div>
            <div style={{ ...rule, fontFamily: fonts.serif, fontSize: 22, lineHeight: 1.3, color: theme.ink2 }}>
              {s4cCopy.report}: {globalCopy.notMeasured}
            </div>
            <div style={{ ...rule, fontFamily: fonts.serif, fontSize: 22, lineHeight: 1.3, color: theme.ink2 }}>{globalCopy.scriptedAgent}</div>
          </div>
        </div>
      ) : null}

      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-CAPTION_LIFT}px)` }}>
        {CAPTIONS.map((caption) => (
          <Caption key={caption.start} text={caption.text} startFrame={caption.start} endFrame={caption.end} size={CAPTION_SIZE} />
        ))}
      </div>
    </div>
  );
};

export const S4c: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(G6_START_AT, VERSION, { ease: "signature", frames: 36 }),
    kf(G6_START_AT + 36, VERSION_PUSH, { ease: "linear", frames: 228 }),
    exitKf(END + 1),
  ],
  cursor: [],
  cues: [],
};
