import React from "react";
import { s4dCopy } from "../../config/copy/s4d";
import { globalCopy } from "../../config/copy/global";
import { kf } from "../../config/camera";
import type { Rect } from "../../config/focus";
import { DASH, DESK } from "../../config/layout";
import { S4D_SCRIPT } from "../../config/script/s4d";
import { alpha, fonts, layout, theme } from "../../config/theme";
import { PARTS, STAGE } from "../../config/timeline";
import { act, submission, toolStatusAt } from "../../data/select";
import { GATE_IDS } from "../../data/types";
import { Caption } from "../../fx/Caption";
import { GateRailMotion } from "../../gfx/GateRailMotion";
import type { GateStep } from "../../gfx/gateMotion";
import { PackageCard } from "../../gfx/PackageCard";
import { mapRange, signature } from "../../lib/ease";
import { anchor } from "../../state/anchors";
import { recordingTime } from "../../state/clock";
import { entryKf, exitKf } from "../handoff";
import type { SceneModule, SceneOverlay } from "../types";

const { start: START, end: END } = PARTS.S4d;

const markerFrame = (id: string): number => {
  const marker = S4D_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S4d has no ${id} marker`);
  return marker.frame;
};

const SUBMIT_AT = markerFrame("submit");
const G5_SKIPPED_AT = markerFrame("gate:G5:skipped");
const VERIFIED_AT = markerFrame("status:verified_basic");
const PROMOTE_AT = markerFrame("promote");
const CHECKER_AT = markerFrame("checker:accepted");
const PACKAGE_AT = 2820;
const PANELS_OUT_AT = VERIFIED_AT + 3;
const OPERATOR_CAPTION_AT = 2946;
const RESULT_CAPTION_AT = 2985;
const RUN_AT = 2976;
const STATS_AT = 2995;
const STATS_OUT_AT = END - 19;
const BAR_MOVE_FRAMES = 8;
const SPLIT_FRAMES = 36;
const FADE_FRAMES = 12;
const CODE_ROWS = 18;
const PROMOTE_DY = -58;

const attack = act("attack");
const tool = attack.submissions[2]?.tool;
if (!tool) throw new Error("S4d requires the third Act 3 submission");
const submitted = submission(tool);
const files = submitted.files.map(({ path, bytes, lines }) => ({ path, bytes, lines }));
const sizeBytes = files.reduce((total, file) => total + file.bytes, 0);
const source = submitted.files.find((file) => file.path === submitted.entrypoint.split(":")[0]);
if (!submitted.codeShown || !source || source.head.length < CODE_ROWS) {
  throw new Error(`S4d requires the first ${CODE_ROWS} source lines of ${tool}`);
}

const STEPS: readonly GateStep[] = GATE_IDS.flatMap((gate): GateStep[] => {
  if (S4D_SCRIPT.markers.some((item) => item.id === `gate:${gate}:passed`)) {
    return [{ gate, at: markerFrame(`gate:${gate}:passed`), outcome: "passed" }];
  }
  if (S4D_SCRIPT.markers.some((item) => item.id === `gate:${gate}:skipped`)) {
    return [{ gate, at: markerFrame(`gate:${gate}:skipped`), outcome: "skipped" }];
  }
  return [];
});

const STATS = [
  { label: s4dCopy.steps, value: String(attack.steps) },
  { label: s4dCopy.requests, value: String(attack.requests) },
  { label: s4dCopy.time, value: `${(attack.wallMs / 1000).toFixed(1)} ${s4dCopy.seconds}` },
  {
    label: `${s4dCopy.tokens}, ${globalCopy.estimated}`,
    value: attack.tokensEstimated === null ? globalCopy.notMeasured : `~${attack.tokensEstimated}`,
  },
];

const BAR = { x: layout.safeMargin, y: 14, w: STAGE.w - 2 * layout.safeMargin, h: 96 };
const BAR_STATS_H = 142;
const RAIL_PANEL = { x: layout.safeMargin, y: 126, w: 1048, h: 356 };
const RAIL = { x: RAIL_PANEL.x + 4, y: RAIL_PANEL.y + 110, w: RAIL_PANEL.w - 8, size: 72 };
const CARD_X = RAIL_PANEL.x + RAIL_PANEL.w + 20;
const CARD = { x: CARD_X, y: RAIL_PANEL.y, w: STAGE.w - layout.safeMargin - CARD_X };

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const DASH_AT = { x: DASH.x + DASH.w / 2, y: DASH.y };
const DASH_STAGE = { x: RAIL_PANEL.x + RAIL_PANEL.w / 2, y: RAIL_PANEL.y + RAIL_PANEL.h + 18 };
const VERSION = place(1.12, DASH_AT, DASH_STAGE);
const VERSION_PUSH = place(1.14, DASH_AT, DASH_STAGE);
const OPERATOR = place(1.12, DASH_AT, { x: STAGE.w / 2, y: BAR.y + BAR.h + 12 });
const RUN = place(1.06, { x: DESK.w / 2, y: DASH.y }, { x: STAGE.w / 2, y: BAR.y + BAR_STATS_H + 6 });

const CAPTIONS = [
  { text: s4dCopy.cap1, start: START, end: OPERATOR_CAPTION_AT },
  { text: globalCopy.scriptedOperator, start: OPERATOR_CAPTION_AT, end: RESULT_CAPTION_AT },
  { text: s4dCopy.cap2, start: RESULT_CAPTION_AT, end: STATS_OUT_AT + FADE_FRAMES },
];

const CAPTION_SIZE = 56;
const CAPTION_LIFT = STAGE.h - layout.captionBottom - CAPTION_SIZE / 2 - (BAR.y + BAR.h / 2);

const card: React.CSSProperties = {
  position: "absolute",
  boxSizing: "border-box",
  border: `1px solid ${theme.rule2}`,
  borderRadius: 14,
  background: theme.raised,
  boxShadow: `0 18px 48px ${alpha(theme.ink, 0.18)}`,
};

const note: React.CSSProperties = {
  position: "absolute",
  left: RAIL_PANEL.x,
  width: RAIL_PANEL.w,
  textAlign: "center",
  fontFamily: fonts.serif,
  fontSize: 22,
};

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const Overlay: SceneOverlay = ({ frame }) => {
  const panelsOut = 1 - fade(frame, PANELS_OUT_AT);
  const railOpacity = fade(frame, SUBMIT_AT) * panelsOut;
  const packageOpacity = frame >= PACKAGE_AT ? panelsOut : 0;
  const barOut = 1 - fade(frame, STATS_OUT_AT);
  const lowered = frame < SUBMIT_AT;
  const barMove = lowered
    ? 1 - mapRange(frame, SUBMIT_AT - BAR_MOVE_FRAMES, SUBMIT_AT, 0, 1, signature)
    : mapRange(frame, SUBMIT_AT, SUBMIT_AT + BAR_MOVE_FRAMES, 0, 1, signature);
  const barDrop = lowered ? CAPTION_LIFT : 0;
  const barH = BAR.h + (BAR_STATS_H - BAR.h) * fade(frame, STATS_AT);
  const status = toolStatusAt(tool, recordingTime(frame, S4D_SCRIPT));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{ ...card, left: BAR.x, top: BAR.y + barDrop, width: BAR.w, height: barH, opacity: fade(frame, START) * barMove * barOut }}
      />

      {railOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: railOpacity }}>
          <div style={{ ...card, left: RAIL_PANEL.x, top: RAIL_PANEL.y, width: RAIL_PANEL.w, height: RAIL_PANEL.h }} />
          <GateRailMotion frame={frame} steps={STEPS} {...RAIL} />
          <div style={{ ...note, top: RAIL_PANEL.y + 280, color: theme.warn, fontWeight: 600, opacity: fade(frame, G5_SKIPPED_AT) }}>
            {globalCopy.g5Skipped}
          </div>
          <div style={{ ...note, top: RAIL_PANEL.y + 314, color: theme.ink2 }}>{globalCopy.scriptedAgent}</div>
        </div>
      ) : null}

      {packageOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: packageOpacity }}>
          <PackageCard
            frame={frame}
            {...CARD}
            name={submitted.name}
            version={submitted.version}
            files={files}
            sizeBytes={sizeBytes}
            state={status}
            codeHead={source.head}
            codeRows={CODE_ROWS}
            start={PACKAGE_AT}
          />
        </div>
      ) : null}

      <div style={{ position: "absolute", inset: 0, opacity: barMove, transform: `translateY(${barDrop - CAPTION_LIFT}px)` }}>
        {CAPTIONS.map((caption) => (
          <Caption key={caption.start} text={caption.text} startFrame={caption.start} endFrame={caption.end} size={CAPTION_SIZE} />
        ))}
      </div>

      {frame >= STATS_AT ? (
        <div
          style={{
            position: "absolute",
            left: BAR.x,
            top: BAR.y + 98,
            width: BAR.w,
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: 34,
            whiteSpace: "nowrap",
            fontFamily: fonts.serif,
            fontSize: 22,
            color: theme.ink,
            opacity: fade(frame, STATS_AT) * barOut,
          }}
        >
          <span style={{ color: theme.ink3, fontStyle: "italic" }}>{s4dCopy.scope}</span>
          {STATS.map((stat) => (
            <span key={stat.label}>
              <strong style={{ fontFamily: fonts.display }}>{stat.value}</strong> {stat.label}
            </span>
          ))}
          <span style={{ opacity: fade(frame, CHECKER_AT) }}>
            {s4dCopy.checker}: <strong style={{ color: theme.ok }}>{attack.checker}</strong>
          </span>
        </div>
      ) : null}
    </div>
  );
};

export const S4d: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(SUBMIT_AT, VERSION, { ease: "signature", frames: SPLIT_FRAMES }),
    kf(SUBMIT_AT + SPLIT_FRAMES, VERSION_PUSH, { ease: "linear", frames: OPERATOR_CAPTION_AT - SUBMIT_AT - SPLIT_FRAMES }),
    kf(OPERATOR_CAPTION_AT, OPERATOR, { ease: "signature", frames: 24 }),
    kf(RUN_AT, RUN, { ease: "signature", frames: 30 }),
    exitKf(END + 1),
  ],
  cursor: [
    { frame: VERIFIED_AT + 7, ...anchor("dash:center") },
    { frame: PROMOTE_AT, ...anchor("btn:promote", 0, PROMOTE_DY), hover: "btn:promote", click: true },
    { frame: PROMOTE_AT + 8, ...anchor("btn:promote", 0, PROMOTE_DY), hover: "btn:promote" },
    { frame: PROMOTE_AT + 12, ...anchor("btn:promote", 0, PROMOTE_DY), hide: true },
  ],
  cues: [],
};
