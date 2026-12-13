import React from "react";
import { s2bCopy } from "../../config/copy/s2b";
import { kf } from "../../config/camera";
import type { Rect } from "../../config/focus";
import { DASH, DESK } from "../../config/layout";
import { S2B_SCRIPT } from "../../config/script/s2b";
import { alpha, layout, theme } from "../../config/theme";
import { PARTS, STAGE } from "../../config/timeline";
import { GATE_IDS } from "../../data/types";
import { Caption } from "../../fx/Caption";
import { GateRailMotion } from "../../gfx/GateRailMotion";
import type { GateStep } from "../../gfx/gateMotion";
import { mapRange, signature } from "../../lib/ease";
import { entryKf, exitKf, handoffPose } from "../handoff";
import type { SceneModule, SceneOverlay } from "../types";

const { start: START, end: END } = PARTS.S2b;

const STEPS: readonly GateStep[] = GATE_IDS.flatMap((gate) => {
  const marker = S2B_SCRIPT.markers.find((item) => item.id === `gate:${gate}:passed`);
  return marker ? [{ gate, at: marker.frame, outcome: "passed" as const }] : [];
});

const CAP1_AT = 930;
const CAP2_AT = 1020;
const RAIL_IN_AT = START + 3;
const RAIL_OUT_AT = 1128;
const RAIL_FADE_FRAMES = 12;

const PANEL = { x: layout.safeMargin, y: 24, w: STAGE.w - 2 * layout.safeMargin, h: 340 };
const RAIL = { x: PANEL.x + 24, y: PANEL.y + 184, w: PANEL.w - 48, size: 72 };

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const DASH_AT = { x: DASH.x + DASH.w / 2, y: 150 };
const DASH_STAGE = { x: STAGE.w / 2, y: PANEL.y + PANEL.h + 28 };
const VERSION = place(1.2, DASH_AT, DASH_STAGE);
const VERSION_PUSH = place(1.23, DASH_AT, DASH_STAGE);
const SPLIT = place(1, { x: DESK.w / 2, y: DASH.y + DASH.h }, { x: STAGE.w / 2, y: 1040 });

const CAPTIONS = [
  { text: s2bCopy.cap1, start: CAP1_AT, end: CAP2_AT },
  { text: s2bCopy.cap2, start: CAP2_AT, end: RAIL_OUT_AT },
];

const CAPTION_SIZE = 56;
const CAPTION_CENTER = PANEL.y + 62;
const CAPTION_LIFT = STAGE.h - layout.captionBottom - CAPTION_SIZE / 2 - CAPTION_CENTER;

const Overlay: SceneOverlay = ({ frame }) => {
  const shown = mapRange(frame, RAIL_IN_AT, RAIL_IN_AT + RAIL_FADE_FRAMES, 0, 1, signature);
  const gone = mapRange(frame, RAIL_OUT_AT, RAIL_OUT_AT + RAIL_FADE_FRAMES, 0, 1, signature);
  const opacity = shown * (1 - gone);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {opacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity }}>
          <div
            style={{
              position: "absolute",
              left: PANEL.x,
              top: PANEL.y,
              width: PANEL.w,
              height: PANEL.h,
              boxSizing: "border-box",
              border: `1px solid ${theme.rule2}`,
              borderRadius: 14,
              background: theme.raised,
              boxShadow: `0 18px 48px ${alpha(theme.ink, 0.18)}`,
            }}
          />
          <GateRailMotion frame={frame} steps={STEPS} {...RAIL} />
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

export const S2b: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(915, VERSION, { ease: "signature", frames: 45 }),
    kf(960, VERSION_PUSH, { ease: "linear", frames: 90 }),
    kf(1050, SPLIT, { ease: "signature", frames: 30 }),
    kf(1140, handoffPose(END + 1).target, { padding: handoffPose(END + 1).padding, ease: "signature", frames: 30 }),
    exitKf(END + 1),
  ],
  cursor: [],
  cues: [],
};
