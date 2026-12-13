import React from "react";
import { s3Copy } from "../config/copy/s3";
import { kf } from "../config/camera";
import type { Rect } from "../config/focus";
import { DASH, DESK } from "../config/layout";
import { S3_SCRIPT } from "../config/script/s3";
import { alpha, fonts, layout, theme } from "../config/theme";
import { FPS, SCENES, STAGE } from "../config/timeline";
import { act, actTimeRange, registryAt } from "../data/select";
import { Caption } from "../fx/Caption";
import { CompareStrip, type CompareSide } from "../gfx/CompareStrip";
import { Shelf, type ShelfTool } from "../gfx/Shelf";
import { mapRange, signature } from "../lib/ease";
import { entryKf, exitKf } from "./handoff";
import type { DeskLook, SceneModule, SceneOverlay } from "./types";

const { start: START, end: END, duration: DURATION } = SCENES.S3;

const markerFrame = (id: string): number => {
  const marker = S3_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S3 has no ${id} marker`);
  return marker.frame;
};

const FOUND_AT = markerFrame("reuse:found");
const CHECKER_AT = markerFrame("checker:accepted");
const COMPARE_AT = 1710;
const COMPARE_REVEAL_FRAMES = 60;
const LEAVE_AT = END - 13;
const FADE_FRAMES = 12;

const tools: readonly ShelfTool[] = registryAt(actTimeRange("reuse").start).flatMap((tool) =>
  tool.activeVersion ? [{ name: tool.name, version: tool.activeVersion, status: "active" as const }] : [],
);
const usedTool = S3_SCRIPT.dash[0]?.tool?.split("@")[0];
const foundIndex = tools.findIndex((tool) => tool.name === usedTool);
if (foundIndex < 0) throw new Error("S3 requires the reused tool to be active in the registry");

const side = (id: "forge" | "reuse", title: string): CompareSide => {
  const { steps, requests, wallMs, tokensEstimated } = act(id);
  return { title, steps, requests, wallMs, tokensEstimated };
};
const FORGE = side("forge", s3Copy.forge);
const REUSE = side("reuse", s3Copy.reuse);

const VERDICT = act("reuse").checker;
const span = actTimeRange("reuse");
const CLOCK = `${(span.end - span.start).toFixed(1)} s ${s3Copy.recorded} · ${s3Copy.shown} ${Math.round(DURATION / FPS)} s`;

const PANEL = { x: layout.safeMargin, y: 14, w: STAGE.w - 2 * layout.safeMargin };
const BAR_H = 96;
const SHELF_H = 320;
const SHELF = { x: STAGE.w / 2 - 210, y: PANEL.y + 132, w: 420 };
const SHELF_IN_AT = FOUND_AT - 21;
const SHELF_OUT_AT = 1600;
const STRIP = { x: 360, y: 566, w: 1200 };
const CHIP_Y = 988;

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const DASH_AT = { x: DASH.x + DASH.w / 2, y: 112 };
const DASH_STAGE = { x: STAGE.w / 2, y: PANEL.y + SHELF_H + 28 };
const FOUND = place(1.2, DASH_AT, DASH_STAGE);
const FOUND_PUSH = place(1.23, DASH_AT, DASH_STAGE);
const CALLS_AT = { x: 560, y: DASH.y };
const CALLS = place(1.23, CALLS_AT, { x: STAGE.w / 2, y: 128 });
const CALLS_PUSH = place(1.27, { x: CALLS_AT.x - 12, y: CALLS_AT.y }, { x: STAGE.w / 2, y: 128 });
const WIDE: Rect = { x: 0, y: 0, w: DESK.w, h: DESK.h };

const CAPTIONS = [
  { text: s3Copy.cap1, start: START, end: FOUND_AT - 3 },
  { text: s3Copy.cap2, start: FOUND_AT - 3, end: END + 13 },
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

const chip: React.CSSProperties = {
  ...card,
  position: "relative",
  padding: "12px 22px",
  color: theme.ink,
  fontFamily: fonts.mono,
  fontSize: 24,
  whiteSpace: "nowrap",
};

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const Overlay: SceneOverlay = ({ frame }) => {
  const shelfOpacity = fade(frame, SHELF_IN_AT) * (1 - fade(frame, SHELF_OUT_AT - FADE_FRAMES));
  const panelH = BAR_H + (SHELF_H - BAR_H) * fade(frame, SHELF_IN_AT - 4) * (1 - fade(frame, SHELF_OUT_AT - 4));
  const reveal = mapRange(frame, COMPARE_AT, COMPARE_AT + COMPARE_REVEAL_FRAMES, 0, 1);
  const leaving = fade(frame, LEAVE_AT);
  const checkerIn = fade(frame, CHECKER_AT);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: panelH, opacity: fade(frame, START) }} />

      {shelfOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: shelfOpacity }}>
          <Shelf
            frame={frame}
            {...SHELF}
            tools={tools}
            searching={mapRange(frame, SHELF_IN_AT, FOUND_AT, 0, 1)}
            found={frame >= FOUND_AT ? foundIndex : undefined}
            pull={fade(frame, FOUND_AT)}
          />
        </div>
      ) : null}

      {reveal > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - leaving }}>
          <CompareStrip frame={frame} {...STRIP} left={FORGE} right={REUSE} reveal={reveal} />
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          right: layout.safeMargin,
          top: CHIP_Y,
          display: "flex",
          gap: 16,
          opacity: fade(frame, START) * (1 - leaving),
        }}
      >
        {checkerIn > 0 ? (
          <div style={{ ...chip, borderColor: theme.ok, borderWidth: 2, opacity: checkerIn }}>
            {s3Copy.checker}: <strong style={{ color: theme.ok }}>{VERDICT}</strong>
          </div>
        ) : null}
        <div style={chip}>{CLOCK}</div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-CAPTION_LIFT}px)` }}>
        {CAPTIONS.map((caption) => (
          <Caption key={caption.start} text={caption.text} startFrame={caption.start} endFrame={caption.end} size={CAPTION_SIZE} />
        ))}
      </div>
    </div>
  );
};

function look(frame: number): DeskLook {
  return { blurPx: 0, dim: 0.6 * fade(frame, COMPARE_AT) * (1 - fade(frame, LEAVE_AT)) };
}

export const S3: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(START + 15, FOUND, { ease: "signature", frames: 30 }),
    kf(START + 45, FOUND_PUSH, { ease: "linear", frames: SHELF_OUT_AT - START - 45 }),
    kf(SHELF_OUT_AT, CALLS, { ease: "signature", frames: 30 }),
    kf(SHELF_OUT_AT + 30, CALLS_PUSH, { ease: "linear", frames: CHECKER_AT - SHELF_OUT_AT - 30 }),
    kf(CHECKER_AT, WIDE, { ease: "signature", frames: 30 }),
    kf(CHECKER_AT + 30, "fullDesk", { scaleBias: 1.025, ease: "linear", frames: 100 }),
    exitKf(END + 1),
  ],
  cursor: [],
  look,
  cues: [],
};
