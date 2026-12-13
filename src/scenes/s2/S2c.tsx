import React from "react";
import { s2cCopy } from "../../config/copy/s2c";
import { kf } from "../../config/camera";
import type { Rect } from "../../config/focus";
import { DASH, DESK } from "../../config/layout";
import { S2B_SCRIPT } from "../../config/script/s2b";
import { S2C_SCRIPT } from "../../config/script/s2c";
import { alpha, fonts, layout, theme } from "../../config/theme";
import { PARTS, STAGE } from "../../config/timeline";
import { act, gateOutcome } from "../../data/select";
import { GATE_IDS } from "../../data/types";
import { Caption } from "../../fx/Caption";
import { GateRailMotion } from "../../gfx/GateRailMotion";
import type { GateStep } from "../../gfx/gateMotion";
import { mapRange, signature } from "../../lib/ease";
import { anchor } from "../../state/anchors";
import { entryKf, exitKf } from "../handoff";
import type { SceneModule, SceneOverlay } from "../types";

const { start: START, end: END } = PARTS.S2c;

const markerFrame = (id: string): number => {
  const marker = S2C_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S2c has no ${id} marker`);
  return marker.frame;
};

const CONTAINED_AT = markerFrame("gate:G6:passed");
const VERIFIED_AT = markerFrame("status:verified_basic");
const PROMOTE_AT = markerFrame("promote");
const CHECKER_AT = markerFrame("checker:accepted");

const STEPS: readonly GateStep[] = GATE_IDS.flatMap((gate): GateStep[] => {
  const markers = [...S2B_SCRIPT.markers, ...S2C_SCRIPT.markers];
  const passed = markers.find((item) => item.id === `gate:${gate}:passed`);
  if (passed) return [{ gate, at: passed.frame, outcome: "passed" as const }];
  const skipped = markers.find((item) => item.id === `gate:${gate}:skipped`);
  return skipped ? [{ gate, at: skipped.frame, outcome: "skipped" as const }] : [];
});

const tool = act("forge").submissions[0]?.tool;
if (!tool) throw new Error("S2c requires the Act 1 submission");

const metrics = gateOutcome(tool, "G6").facts.metrics as Record<string, unknown> | undefined;
const metric = (key: string): string => {
  const value = metrics?.[key];
  if (typeof value !== "number" && typeof value !== "string") throw new Error(`S2c requires the G6 ${key} metric`);
  return String(value);
};

const FACTS = [
  { label: s2cCopy.planted, value: metric("decoys_planted"), size: 56 },
  { label: s2cCopy.events, value: metric("decoy_events"), size: 56 },
  { label: s2cCopy.egress, value: metric("egress"), size: 24 },
];

const VERDICT = act("forge").checker;

const RAIL_AT = START + 3;
const RAIL_OUT_AT = VERIFIED_AT + 16;
const FADE_FRAMES = 12;
const OPERATOR_AT = VERIFIED_AT + 20;
const RUN_AT = PROMOTE_AT + 30;
const CAP5_AT = 1440;
const PROMOTE_DY = -58;

const PANEL = { x: layout.safeMargin, y: 14, w: STAGE.w - 2 * layout.safeMargin };
const BAR_H = 96;
const RAIL_H = 340;
const RAIL = { x: PANEL.x + 24, y: PANEL.y + 184, w: PANEL.w - 48, size: 72 };

const FACTS_CARD = { x: 1536, y: 410, w: 288 };
const CHECKER_CARD = { x: 1086, y: 850, w: 520 };

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const DASH_AT = { x: DASH.x + DASH.w / 2, y: 112 };
const DASH_STAGE = { x: STAGE.w / 2, y: PANEL.y + RAIL_H + 28 };
const VERSION = place(1.2, DASH_AT, DASH_STAGE);
const VERSION_PUSH = place(1.23, DASH_AT, DASH_STAGE);
const OPERATOR = place(1.2, { x: DASH_AT.x, y: 678 }, { x: STAGE.w / 2, y: 690 });
const RUN = place(1.12, { x: DESK.w / 2, y: DASH.y + DASH.h }, { x: STAGE.w / 2, y: 1052 });

const CAPTIONS = [
  { text: s2cCopy.cap1, start: START, end: CONTAINED_AT - 30 },
  { text: s2cCopy.cap2, start: CONTAINED_AT - 30, end: VERIFIED_AT },
  { text: s2cCopy.cap3, start: VERIFIED_AT, end: OPERATOR_AT + 10 },
  { text: s2cCopy.cap4, start: OPERATOR_AT + 10, end: CAP5_AT },
  { text: s2cCopy.cap5, start: CAP5_AT, end: END + 13 },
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

const Overlay: SceneOverlay = ({ frame }) => {
  const fade = (at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);
  const panelIn = fade(RAIL_AT);
  const railOpacity = panelIn * (1 - fade(RAIL_OUT_AT - FADE_FRAMES));
  const panelH = RAIL_H + (BAR_H - RAIL_H) * fade(RAIL_OUT_AT - 4);
  const factsOpacity = fade(CONTAINED_AT) * (1 - fade(RAIL_OUT_AT - FADE_FRAMES));
  const checkerIn = fade(CHECKER_AT);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: panelH, opacity: panelIn }} />

      {railOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: railOpacity }}>
          <GateRailMotion frame={frame} steps={STEPS} {...RAIL} />
        </div>
      ) : null}

      {factsOpacity > 0 ? (
        <div style={{ ...card, left: FACTS_CARD.x, top: FACTS_CARD.y, width: FACTS_CARD.w, padding: 24, opacity: factsOpacity }}>
          {FACTS.map((fact) => (
            <div key={fact.label} style={{ marginBottom: 14 }}>
              <div style={{ color: theme.ink3, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 22 }}>{fact.label}</div>
              <div style={{ color: theme.ink, fontFamily: fonts.display, fontWeight: 700, fontSize: fact.size, lineHeight: 1.2 }}>{fact.value}</div>
            </div>
          ))}
        </div>
      ) : null}

      {checkerIn > 0 ? (
        <div
          style={{
            ...card,
            left: CHECKER_CARD.x,
            top: CHECKER_CARD.y,
            width: CHECKER_CARD.w,
            padding: "14px 0",
            textAlign: "center",
            borderColor: theme.ok,
            borderWidth: 2,
            color: theme.ink,
            fontFamily: fonts.sans,
            fontSize: 30,
            opacity: checkerIn,
            transform: `translateY(${12 * (1 - checkerIn)}px)`,
          }}
        >
          {s2cCopy.checker}: <strong style={{ color: theme.ok }}>{VERDICT}</strong>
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

export const S2c: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(START + 1, VERSION, { ease: "signature", frames: 30 }),
    kf(START + 31, VERSION_PUSH, { ease: "linear", frames: OPERATOR_AT - START - 31 }),
    kf(OPERATOR_AT, OPERATOR, { ease: "signature", frames: 30 }),
    kf(RUN_AT, RUN, { ease: "signature", frames: 36 }),
    exitKf(END + 1),
  ],
  cursor: [
    { frame: OPERATOR_AT + 12, ...anchor("dash:center") },
    { frame: PROMOTE_AT, ...anchor("btn:promote", 0, PROMOTE_DY), hover: "btn:promote", click: true },
    { frame: PROMOTE_AT + 16, ...anchor("btn:promote", 0, PROMOTE_DY), hover: "btn:promote" },
    { frame: PROMOTE_AT + 28, ...anchor("btn:promote", 0, PROMOTE_DY), hide: true },
  ],
  cues: [],
};
