import React from "react";
import { globalCopy } from "../config/copy/global";
import { s7Copy } from "../config/copy/s7";
import { kf, type CameraKeyframe } from "../config/camera";
import type { Rect } from "../config/focus";
import { DASH, type DashRoute } from "../config/layout";
import { S7_SCRIPT } from "../config/script/s7";
import { alpha, fonts, layout, theme } from "../config/theme";
import { SCENES, STAGE } from "../config/timeline";
import { evidence, g5WasSkipped, notMeasured } from "../data/select";
import type { Limit } from "../data/types";
import { Caption } from "../fx/Caption";
import { StatNumeral } from "../fx/StatNumeral";
import { LimitsCard } from "../gfx/LimitsCard";
import { MeasuredTable, type MeasuredRow } from "../gfx/MeasuredTable";
import { mapRange, signature } from "../lib/ease";
import { entryKf } from "./handoff";
import type { DeskLook, SceneModule, SceneOverlay } from "./types";

const { start: START, end: END } = SCENES.S7;

const stepFrame = (route: DashRoute): number => {
  const step = S7_SCRIPT.dash.find((item) => item.route === route);
  if (!step) throw new Error(`S7 has no ${route} dash step`);
  return step.frame;
};

const ATTACKS_AT = stepFrame("attacks");
const BENCH_AT = stepFrame("bench");
const TABLE_AT = 4230;
const LIMITS_AT = 4320;
const MORE_AT = 4365;
const REVEAL_FRAMES = 30;
const FADE_FRAMES = 12;
const NOTE_OUT_AT = TABLE_AT - FADE_FRAMES;
const TABLE_OUT_AT = LIMITS_AT - FADE_FRAMES;
const DIM_AT = TABLE_AT - 24;
const DIM_FRAMES = 30;
const DIM_MAX = 0.92;
const OUT_AT = END - 11;

const LIMIT_TITLES = [
  "The tour shows one recorded run",
  "Results are one machine, one model and one date",
  "The challenger can be wrong",
  "Containment evidence is a sample",
  "The container is not a virtual machine",
  "The ledger is a hash chain, not a witness",
] as const;

const LIMITS: readonly Limit[] = LIMIT_TITLES.map((title) => {
  const found = evidence.limits.find((limit) => limit.title === title);
  if (!found) throw new Error(`S7 requires the recorded limit "${title}"`);
  return found;
});

const missing = notMeasured();

const unmeasured = (flag: boolean, what: string): null => {
  if (!flag) throw new Error(`S7 shows ${what} as not measured, but the evidence now holds a result`);
  return null;
};

const CATALOGUE = evidence.attacks.catalogue.length;

const estimates = evidence.acts.map((item) => item.tokensEstimated);
const TOKENS = estimates.every((value): value is number => value !== null) ? estimates.reduce((sum, value) => sum + value, 0) : null;

const grouped = (value: number): string => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const ROWS: readonly MeasuredRow[] = [
  { label: s7Copy.attacks, value: `${CATALOGUE} ${s7Copy.catalogued}` },
  { label: s7Copy.attackResults, value: unmeasured(missing.attacks, "the attack results") },
  { label: s7Copy.bench, value: unmeasured(missing.bench, "the benchmark") },
  { label: s7Copy.challenger, value: g5WasSkipped() ? globalCopy.g5Skipped : null, note: s7Copy.challengerNote },
  {
    label: s7Copy.tokens,
    value: TOKENS === null ? null : `~${grouped(TOKENS)} ${globalCopy.estimated}`,
    note: s7Copy.tokensNote,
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

const BAR = { x: layout.safeMargin, y: 6, w: STAGE.w - 2 * layout.safeMargin, h: 86 };
const DASH_TOP = { x: DASH.x + DASH.w / 2, y: DASH.y };
const STAGE_TOP = { x: STAGE.w / 2, y: BAR.y + BAR.h + 16 };
const FRAMED = place(1.02, DASH_TOP, STAGE_TOP);
const FRAMED_PUSH = place(1.08, DASH_TOP, STAGE_TOP);

const CAMERA: readonly CameraKeyframe[] = [
  entryKf(START),
  kf(START + 1, FRAMED, { ease: "signature", frames: 30 }),
  kf(START + 31, FRAMED_PUSH, { ease: "linear", frames: END - START - 31 }),
  kf(END, FRAMED_PUSH, { ease: "linear", frames: 1 }),
];

const NOTE = { x: 1480, y: 390, w: 344, h: 300 };
const TABLE = { x: (STAGE.w - 1100) / 2, y: 300, w: 1100 };
const LIMITS_BOX = { x: layout.safeMargin, y: 190, w: STAGE.w - 2 * layout.safeMargin };

const CAPTIONS = [
  { text: s7Copy.cap1, start: START, end: TABLE_AT },
  { text: s7Copy.cap2, start: TABLE_AT, end: LIMITS_AT },
  { text: s7Copy.cap3, start: LIMITS_AT, end: OUT_AT + FADE_FRAMES },
];

const CAPTION_SIZE = 48;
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
  ...card,
  left: NOTE.x,
  top: NOTE.y,
  width: NOTE.w,
  height: NOTE.h,
  padding: "0 28px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "flex-start",
  gap: 14,
  fontFamily: fonts.serif,
};

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const Overlay: SceneOverlay = ({ frame }) => {
  const out = 1 - fade(frame, OUT_AT);
  const attacksNote = fade(frame, ATTACKS_AT + 6) * (1 - fade(frame, BENCH_AT - FADE_FRAMES));
  const benchNote = fade(frame, BENCH_AT + 6) * (1 - fade(frame, NOTE_OUT_AT));
  const table = frame >= TABLE_AT ? 1 - fade(frame, TABLE_OUT_AT) : 0;
  const shown = mapRange(frame, LIMITS_AT, LIMITS_AT + REVEAL_FRAMES, 0, 3) + mapRange(frame, MORE_AT, MORE_AT + REVEAL_FRAMES, 0, 3);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...card, left: BAR.x, top: BAR.y, width: BAR.w, height: BAR.h, opacity: fade(frame, START) * out }} />

      {attacksNote > 0 ? (
        <div style={{ ...note, opacity: attacksNote * out }}>
          <StatNumeral value={CATALOGUE} startFrame={ATTACKS_AT + 12} durationFrames={24} size={132} />
          <div style={{ fontSize: 26, lineHeight: 1.3, color: theme.ink2 }}>{s7Copy.attacksNote}</div>
        </div>
      ) : null}

      {benchNote > 0 ? (
        <div style={{ ...note, opacity: benchNote * out }}>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 44, lineHeight: 1.1, color: theme.ink }}>{s7Copy.bench}</div>
          <div
            style={{
              boxSizing: "border-box",
              padding: "6px 16px",
              borderRadius: 10,
              border: `2px dashed ${theme.ink3}`,
              fontFamily: fonts.mono,
              fontSize: 22,
              color: theme.ink2,
            }}
          >
            {globalCopy.notMeasured}
          </div>
        </div>
      ) : null}

      {table > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: table * out }}>
          <MeasuredTable frame={frame} {...TABLE} rows={ROWS} revealAt={TABLE_AT} stagger={6} />
        </div>
      ) : null}

      {shown > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: out }}>
          <LimitsCard frame={frame} {...LIMITS_BOX} heading={s7Copy.limitsHeading} limits={LIMITS} visible={shown} />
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

function look(frame: number): DeskLook {
  const dim = DIM_MAX * mapRange(frame, DIM_AT, DIM_AT + DIM_FRAMES, 0, 1, signature) + (1 - DIM_MAX) * fade(frame, OUT_AT);
  return { blurPx: 0, dim: Math.min(1, dim) };
}

export const S7: SceneModule = {
  overlay: Overlay,
  camera: CAMERA,
  cursor: [],
  look,
  cues: [],
};
