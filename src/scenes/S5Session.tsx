import React from "react";
import { globalCopy } from "../config/copy/global";
import { s5Copy } from "../config/copy/s5";
import { kf } from "../config/camera";
import type { Rect } from "../config/focus";
import { DASH, DESK } from "../config/layout";
import { S5_SCRIPT } from "../config/script/s5";
import { alpha, fonts, layout, theme } from "../config/theme";
import { SCENES, STAGE } from "../config/timeline";
import { act, sessionEvents, toolStatusAt } from "../data/select";
import { GATE_IDS } from "../data/types";
import { Caption } from "../fx/Caption";
import { GateRailMotion } from "../gfx/GateRailMotion";
import type { GateStep } from "../gfx/gateMotion";
import { SnapshotTimeline, type SnapshotStep } from "../gfx/SnapshotTimeline";
import { mapRange, signature } from "../lib/ease";
import { anchor } from "../state/anchors";
import { recordingTime } from "../state/clock";
import { entryKf, exitKf } from "./handoff";
import type { SceneModule, SceneOverlay } from "./types";

const { start: START, end: END } = SCENES.S5;

const markerFrame = (id: string): number => {
  const marker = S5_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S5 has no ${id} marker`);
  return marker.frame;
};

const software = act("software");
const tool = software.submissions[0]?.tool;
if (!tool) throw new Error("S5 requires the Act 4 submission");

const events = sessionEvents().filter((event) => event.tool === tool);
const opened = events.find((event) => event.type === "forge.session.opened");
const stepped = events.filter((event) => event.type === "forge.session.step");
const rewound = events.find((event) => event.type === "forge.session.rewound");
const closed = events.find((event) => event.type === "forge.session.closed");
if (!opened || !rewound || !closed || stepped.length === 0) {
  throw new Error("S5 requires the recorded session open, steps, rewind and close");
}

const pinFrame = (t: number): number => {
  const pin = S5_SCRIPT.pins.find((item) => item.t === t);
  if (!pin) throw new Error(`S5 has no pin at recording second ${t}`);
  return pin.frame;
};

const fact = (facts: Record<string, unknown>, key: string): number => {
  const value = facts[key];
  if (typeof value !== "number") throw new Error(`S5 requires the recorded ${key}`);
  return value;
};

const SUBMIT_AT = markerFrame("submit");
const G5_SKIPPED_AT = markerFrame("gate:G5:skipped");
const VERIFIED_AT = markerFrame("status:verified_basic");
const PROMOTE_AT = markerFrame("promote");
const ACTIVE_AT = markerFrame("status:active");
const CHECKER_AT = markerFrame("checker:accepted");
const SESSIONS_AT = S5_SCRIPT.dash.find((step) => step.route === "sessions")?.frame ?? START;
const OPENED_AT = pinFrame(opened.t);
const REWIND_AT = markerFrame("rewind");
const CLOSED_AT = pinFrame(closed.t);
const REWIND_CAPTION_AT = 3420;
const CLOSE_CAPTION_AT = 3540;
const GATES_OUT_AT = VERIFIED_AT + 3;
const OUT_AT = END - 17;
const FADE_FRAMES = 12;
const PROMOTE_DY = -58;

const STEPS: readonly GateStep[] = GATE_IDS.flatMap((gate): GateStep[] => {
  if (S5_SCRIPT.markers.some((item) => item.id === `gate:${gate}:passed`)) {
    return [{ gate, at: markerFrame(`gate:${gate}:passed`), outcome: "passed" }];
  }
  if (S5_SCRIPT.markers.some((item) => item.id === `gate:${gate}:skipped`)) {
    return [{ gate, at: markerFrame(`gate:${gate}:skipped`), outcome: "skipped" }];
  }
  return [];
});

const SNAPSHOTS: readonly SnapshotStep[] = stepped.map((event) => ({
  at: pinFrame(event.t),
  name: String(fact(event.facts, "step")),
  label: `${Math.round(fact(event.facts, "snapshot_bytes") / 1024)} ${s5Copy.kilobytes}`,
}));

const rewindFrom = stepped.filter((event) => event.t < rewound.t).length - 1;
const rewindTo = stepped.findIndex((event) => fact(event.facts, "step") === fact(rewound.facts, "to_step"));
if (rewindFrom < 0 || rewindTo < 0) throw new Error("S5 cannot place the recorded rewind");
const REWIND = { from: rewindFrom, to: rewindTo, at: REWIND_AT };

const AUDIT = [
  closed.facts.cleanup_ok === true ? s5Copy.cleanupDone : s5Copy.cleanupOpen,
  closed.facts.quarantined === true ? s5Copy.quarantined : s5Copy.notQuarantined,
  `${s5Copy.secretAudit}: ${
    closed.facts.real_secret_audit === "not_measured" ? globalCopy.notMeasured : String(closed.facts.real_secret_audit)
  }`,
].join(" · ");

const STATS = [
  { label: s5Copy.steps, value: String(software.steps) },
  { label: s5Copy.requests, value: String(software.requests) },
  { label: s5Copy.time, value: `${(software.wallMs / 1000).toFixed(1)} ${s5Copy.seconds}` },
  {
    label: `${s5Copy.tokens}, ${globalCopy.estimated}`,
    value: software.tokensEstimated === null ? globalCopy.notMeasured : `~${software.tokensEstimated}`,
  },
];

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const BAR = { x: layout.safeMargin, y: 14, w: STAGE.w - 2 * layout.safeMargin, h: 92 };
const DESK_TOP = { x: DESK.w / 2, y: DASH.y };
const STAGE_TOP = { x: STAGE.w / 2, y: BAR.y + BAR.h + 14 };
const FRAMED = place(1.09, DESK_TOP, STAGE_TOP);
const FRAMED_PUSH = place(1.11, DESK_TOP, STAGE_TOP);
const REWOUND = place(1.095, { x: DESK.w / 2 + 12, y: DASH.y }, STAGE_TOP);
const REWOUND_PUSH = place(1.11, { x: DESK.w / 2 + 16, y: DASH.y }, STAGE_TOP);
const CLOSING = place(1.095, DESK_TOP, STAGE_TOP);

const PANEL = { x: 848, y: 626, w: 976, h: 424 };

const CAPTIONS = [
  { text: s5Copy.cap1, start: START, end: GATES_OUT_AT },
  { text: globalCopy.scriptedOperator, start: GATES_OUT_AT, end: SESSIONS_AT },
  { text: s5Copy.cap2, start: SESSIONS_AT, end: REWIND_CAPTION_AT },
  { text: s5Copy.cap3, start: REWIND_CAPTION_AT, end: CLOSE_CAPTION_AT },
  { text: s5Copy.cap4, start: CLOSE_CAPTION_AT, end: OUT_AT + FADE_FRAMES },
];

const CAPTION_SIZE = 52;
const CAPTION_LIFT = STAGE.h - layout.captionBottom - CAPTION_SIZE / 2 - (BAR.y + BAR.h / 2);

const card: React.CSSProperties = {
  position: "absolute",
  boxSizing: "border-box",
  border: `1px solid ${theme.rule2}`,
  borderRadius: 14,
  background: theme.raised,
  boxShadow: `0 18px 48px ${alpha(theme.ink, 0.18)}`,
};

const line: React.CSSProperties = {
  position: "absolute",
  left: PANEL.x,
  width: PANEL.w,
  display: "flex",
  justifyContent: "center",
  alignItems: "baseline",
  gap: 24,
  whiteSpace: "nowrap",
  fontFamily: fonts.serif,
  fontSize: 20,
  color: theme.ink,
};

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const Overlay: SceneOverlay = ({ frame }) => {
  const out = 1 - fade(frame, OUT_AT);
  const gates = fade(frame, SUBMIT_AT) * (1 - fade(frame, GATES_OUT_AT));
  const session = fade(frame, SESSIONS_AT) * out;
  const chip = fade(frame, ACTIVE_AT) * (1 - fade(frame, SESSIONS_AT - FADE_FRAMES));
  const state = frame >= CLOSED_AT ? s5Copy.closed : frame >= OPENED_AT ? s5Copy.open : s5Copy.starting;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...card, left: BAR.x, top: BAR.y, width: BAR.w, height: BAR.h, opacity: fade(frame, START) * out }} />

      {gates > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: gates }}>
          <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h }} />
          <GateRailMotion frame={frame} steps={STEPS} x={PANEL.x + 8} y={PANEL.y + 92} w={PANEL.w - 16} size={72} />
          <div style={{ ...line, top: PANEL.y + 284, color: theme.warn, fontWeight: 600, opacity: fade(frame, G5_SKIPPED_AT) }}>
            {globalCopy.g5Skipped}
          </div>
          <div style={{ ...line, top: PANEL.y + 320, color: theme.ink2 }}>{globalCopy.scriptedAgent}</div>
          <div style={{ ...line, top: PANEL.y + 382, gap: 20 }}>
            <span style={{ color: theme.ink3, fontStyle: "italic" }}>{s5Copy.scope}</span>
            {STATS.map((stat) => (
              <span key={stat.label}>
                <strong style={{ fontFamily: fonts.display }}>{stat.value}</strong> {stat.label}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {chip > 0 ? (
        <div
          style={{
            ...card,
            left: PANEL.x + PANEL.w - 300,
            top: PANEL.y + PANEL.h - 80,
            width: 300,
            padding: "16px 0",
            textAlign: "center",
            border: `2px solid ${theme.ok}`,
            color: theme.ink,
            fontFamily: fonts.mono,
            fontSize: 26,
            opacity: chip,
          }}
        >
          {s5Copy.status}: <strong style={{ color: theme.ok }}>{toolStatusAt(tool, recordingTime(frame, S5_SCRIPT))}</strong>
        </div>
      ) : null}

      {session > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: session }}>
          <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h }} />
          <div style={{ ...line, left: PANEL.x + 28, width: PANEL.w - 56, top: PANEL.y + 18, justifyContent: "space-between" }}>
            <strong style={{ fontFamily: fonts.display, fontSize: 28 }}>{s5Copy.timeline}</strong>
            <span style={{ fontFamily: fonts.mono, color: frame >= OPENED_AT ? theme.ok : theme.ink3 }}>{state}</span>
          </div>
          <SnapshotTimeline
            frame={frame}
            x={PANEL.x}
            y={PANEL.y + 62}
            w={PANEL.w}
            steps={SNAPSHOTS}
            rewind={REWIND}
            closeAt={CLOSED_AT}
            closeText={s5Copy.cap}
          />
          <div style={{ ...line, top: PANEL.y + 360, fontSize: 21, opacity: fade(frame, CLOSED_AT) }}>{AUDIT}</div>
          <div style={{ ...line, top: PANEL.y + 394, opacity: fade(frame, CHECKER_AT) }}>
            <span>
              {s5Copy.checker}: <strong style={{ color: theme.ok }}>{software.checker}</strong>
            </span>
          </div>
        </div>
      ) : null}

      <div style={{ position: "absolute", inset: 0, opacity: out, transform: `translateY(${-CAPTION_LIFT}px)` }}>
        {CAPTIONS.map((caption) => (
          <Caption key={caption.start} text={caption.text} startFrame={caption.start} endFrame={caption.end} size={CAPTION_SIZE} />
        ))}
      </div>
    </div>
  );
};

export const S5: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(START + 1, FRAMED, { ease: "signature", frames: 45 }),
    kf(START + 46, FRAMED_PUSH, { ease: "linear", frames: REWIND_CAPTION_AT - START - 46 }),
    kf(REWIND_CAPTION_AT, REWOUND, { ease: "signature", frames: 45 }),
    kf(REWIND_CAPTION_AT + 45, REWOUND_PUSH, { ease: "linear", frames: CLOSE_CAPTION_AT - REWIND_CAPTION_AT - 45 }),
    kf(CLOSE_CAPTION_AT, CLOSING, { ease: "signature", frames: 45 }),
    exitKf(END + 1),
  ],
  cursor: [
    { frame: VERIFIED_AT + 8, ...anchor("dash:center") },
    { frame: PROMOTE_AT, ...anchor("btn:promote", 0, PROMOTE_DY), hover: "btn:promote", click: true },
    { frame: PROMOTE_AT + 10, ...anchor("btn:promote", 0, PROMOTE_DY), hover: "btn:promote" },
    { frame: PROMOTE_AT + 16, ...anchor("btn:promote", 0, PROMOTE_DY), hide: true },
  ],
  cues: [],
};
