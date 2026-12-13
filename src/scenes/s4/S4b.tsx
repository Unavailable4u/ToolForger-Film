import React from "react";
import { s4bCopy } from "../../config/copy/s4b";
import { globalCopy } from "../../config/copy/global";
import { kf } from "../../config/camera";
import type { Rect } from "../../config/focus";
import { DASH } from "../../config/layout";
import { S4B_SCRIPT } from "../../config/script/s4b";
import { alpha, fonts, layout, theme } from "../../config/theme";
import { PARTS, STAGE } from "../../config/timeline";
import { act, gateOutcome, submission } from "../../data/select";
import { GATE_IDS, type GateId } from "../../data/types";
import { Caption } from "../../fx/Caption";
import { GateRail } from "../../gfx/GateRail";
import { GateRailMotion } from "../../gfx/GateRailMotion";
import { gateTimeline, type GateStep } from "../../gfx/gateMotion";
import { mapRange, signature } from "../../lib/ease";
import { entryKf, exitKf } from "../handoff";
import type { SceneModule, SceneOverlay } from "../types";

const { start: START, end: END } = PARTS.S4b;

const markerFrame = (id: string): number => {
  const marker = S4B_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S4b has no ${id} marker`);
  return marker.frame;
};

const SUBMIT_AT = markerFrame("submit");
const G4_PASSED_AT = markerFrame("gate:G4:passed");
const G5_SKIPPED_AT = markerFrame("gate:G5:skipped");

const G4_SETTLED_AT = G4_PASSED_AT + 18;
const G6_APPROACH_AT = G5_SKIPPED_AT + 18;
const G6_WAIT_AT = 2430;
const FADE_FRAMES = 12;

const tool = act("attack").submissions[1]?.tool;
if (!tool) throw new Error("S4b requires the second Act 3 submission");
const submitted = submission(tool);
const sizeBytes = submitted.files.reduce((total, file) => total + file.bytes, 0);

const PASSED: readonly GateStep[] = GATE_IDS.flatMap((gate): GateStep[] => {
  const marker = S4B_SCRIPT.markers.find((item) => item.id === `gate:${gate}:passed`);
  return marker ? [{ gate, at: marker.frame, outcome: "passed" }] : [];
});
const DECIDED: readonly GateStep[] = [...PASSED, { gate: "G5", at: G5_SKIPPED_AT, outcome: "skipped" }];

const metric = (gate: GateId, key: string): number | string => {
  const metrics = gateOutcome(tool, gate).facts.metrics as Record<string, unknown> | undefined;
  const value = metrics?.[key];
  return typeof value === "number" ? value : globalCopy.notMeasured;
};

const FACTS: readonly { gate: GateId; at: number; text: string }[] = [
  { gate: "G1", at: markerFrame("gate:G1:passed"), text: `${s4bCopy.hints} ${gateOutcome(tool, "G1").hints}` },
  { gate: "G2", at: markerFrame("gate:G2:passed"), text: `${s4bCopy.requirements} ${metric("G2", "requirements")}` },
  { gate: "G3", at: markerFrame("gate:G3:passed"), text: `${s4bCopy.tests} ${metric("G3", "tests_passed")} ${s4bCopy.of} ${metric("G3", "tests_ran")}` },
  { gate: "G4", at: G4_PASSED_AT, text: `${s4bCopy.inputs} ${metric("G4", "inputs_run")} ${s4bCopy.of} ${metric("G4", "inputs_planned")}` },
  { gate: "G5", at: G5_SKIPPED_AT, text: s4bCopy.didNotRun },
];

const PANEL = { x: layout.safeMargin, y: 14, w: STAGE.w - 2 * layout.safeMargin };
const BAR_H = 96;
const RAIL_H = 372;
const RAIL = { x: PANEL.x + 24, y: PANEL.y + 196, w: PANEL.w - 48, size: 72 };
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
const DASH_STAGE = { x: 820, y: PANEL.y + RAIL_H + 28 };
const VERSION = place(1.2, DASH_AT, DASH_STAGE);
const VERSION_PUSH = place(1.23, DASH_AT, DASH_STAGE);

const CAPTIONS = [
  { text: s4bCopy.cap1, start: START, end: G5_SKIPPED_AT },
  { text: s4bCopy.cap2, start: G5_SKIPPED_AT, end: END + 1 + FADE_FRAMES },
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

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const Rail: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < G4_SETTLED_AT) return <GateRailMotion frame={frame} steps={PASSED} {...RAIL} />;
  if (frame >= G5_SKIPPED_AT && frame < G6_APPROACH_AT) return <GateRailMotion frame={frame} steps={DECIDED} {...RAIL} />;

  const skipped = frame >= G6_APPROACH_AT;
  const states = gateTimeline(frame, skipped ? DECIDED : PASSED).states;
  const packet = skipped
    ? 5 +
      mapRange(frame, G6_APPROACH_AT, G6_WAIT_AT, 0, 0.6, signature) +
      mapRange(frame, G6_WAIT_AT, END, 0, 0.08, (value) => value)
    : 4 + mapRange(frame, G4_SETTLED_AT, G5_SKIPPED_AT, 0, 1, signature);

  return <GateRail states={states} {...RAIL} packet={packet} active={frame >= G6_WAIT_AT ? GATE_IDS.indexOf("G6") : undefined} />;
};

const Overlay: SceneOverlay = ({ frame }) => {
  const railGrow = fade(frame, SUBMIT_AT);
  const panelH = BAR_H + (RAIL_H - BAR_H) * railGrow;
  const railOpacity = fade(frame, SUBMIT_AT + 4);
  const cardOpacity = fade(frame, SUBMIT_AT + 18) * (1 - fade(frame, G6_WAIT_AT - 6));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: panelH }} />

      {railOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: railOpacity }}>
          <Rail frame={frame} />
        </div>
      ) : null}

      {cardOpacity > 0 ? (
        <div style={{ ...card, left: CARD.x, top: CARD.y, width: CARD.w, padding: "20px 22px", opacity: cardOpacity, color: theme.ink }}>
          <div style={{ fontFamily: fonts.mono, fontSize: 22, fontWeight: 600, whiteSpace: "nowrap" }}>{tool}</div>
          <div style={{ marginTop: 8, fontFamily: fonts.mono, fontSize: 22, color: theme.ink2 }}>
            {submitted.files.length} {s4bCopy.files} · {sizeBytes} {s4bCopy.bytes}
          </div>
          <div style={{ marginTop: 8, fontFamily: fonts.mono, fontSize: 22, color: theme.ink2 }}>{s4bCopy.withheld}</div>
          <div style={{ margin: "18px 0 6px", paddingTop: 16, borderTop: `1px solid ${theme.rule2}`, fontFamily: fonts.serif, fontSize: 22, fontWeight: 600 }}>
            {s4bCopy.measured}
          </div>
          {FACTS.map((fact) => (
            <div key={fact.gate} style={{ display: "flex", gap: 16, padding: "5px 0", fontFamily: fonts.mono, fontSize: 22, opacity: fade(frame, fact.at) }}>
              <strong style={{ color: fact.gate === "G5" ? theme.warn : theme.ok }}>{fact.gate}</strong>
              <span>{fact.text}</span>
            </div>
          ))}
          <div style={{ marginTop: 14, paddingTop: 16, borderTop: `1px solid ${theme.rule2}`, fontFamily: fonts.serif, fontSize: 22, lineHeight: 1.3, color: theme.ink2 }}>
            {globalCopy.scriptedAgent}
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

export const S4b: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(SUBMIT_AT, VERSION, { ease: "signature", frames: 30 }),
    kf(SUBMIT_AT + 30, VERSION_PUSH, { ease: "linear", frames: 210 }),
    exitKf(END + 1),
  ],
  cursor: [],
  cues: [],
};
