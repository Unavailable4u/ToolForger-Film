import React from "react";
import { useVideoConfig } from "remotion";
import { s6Copy } from "../config/copy/s6";
import { globalCopy } from "../config/copy/global";
import { kf, type CameraKeyframe } from "../config/camera";
import type { Rect } from "../config/focus";
import { DASH, DESK, TERMINAL } from "../config/layout";
import { alpha, fonts, layout, theme } from "../config/theme";
import { LOGICAL, SCENES, STAGE } from "../config/timeline";
import { evidence } from "../data/select";
import { cameraTransform, getCameraState } from "../fx/Camera";
import { Caption } from "../fx/Caption";
import { StatNumeral } from "../fx/StatNumeral";
import { chainBlocks, chainLayout, BLOCK_H, CHAIN_ROW_GAP } from "../gfx/chainMotion";
import { LedgerChain } from "../gfx/LedgerChain";
import { mapRange, signature } from "../lib/ease";
import { DashWindow } from "../ui/dash/DashWindow";
import { LivePage, type LiveRow } from "../ui/pages/LivePage";
import { countRows, formatEvent } from "../ui/terminal/format";
import { TerminalView } from "../ui/terminal/TerminalView";
import { TERMINAL_VIEW, TerminalWindow } from "../ui/terminal/TerminalWindow";
import { entryKf, exitKf } from "./handoff";
import type { SceneModule, SceneOverlay } from "./types";

const { start: START, end: END } = SCENES.S6;

const STREAM_AT = 3666;
const STREAM_END_AT = 3738;
const CHAIN_AT = 3750;
const COUNT_AT = 3900;
const COUNT_FRAMES = 30;
const TAMPER_AT = 3960;
const CHAIN_OUT_AT = 4014;
const CAP3_AT = 4020;
const DESK_OUT_AT = CHAIN_AT + 8;
const OUT_AT = END - 11;
const FADE_FRAMES = 12;

const events = evidence.events;
const TOTAL_EVENTS = events.length;
const LIVE_ROWS = 16;

const TERM_LINES = events.map((event, i) => formatEvent(event).map((line) => ({ ...line, id: `${line.id}:${i}` })));
const LIVE: readonly LiveRow[] = events.map((event) => ({
  time: `${event.t.toFixed(1)} s`,
  kind: event.ledger,
  subject: `${event.type} · ${event.tool}`,
}));

const BLOCKS = chainBlocks(events);
const CHAIN_W = 1610;
const COLS = chainLayout(BLOCKS.length, CHAIN_W).cols;
const ROWS = Math.ceil(BLOCKS.length / COLS);
const VIEW_ROWS = 3;
const ROW_STEP = BLOCK_H + CHAIN_ROW_GAP;
const VIEW_H = VIEW_ROWS * BLOCK_H + (VIEW_ROWS - 1) * CHAIN_ROW_GAP;
const TAMPER_INDEX = COLS + 1;

const { ledgerFiles: FILES, ledgerFilesVerified: VERIFIED } = evidence.meta;

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const BAR = { x: layout.safeMargin, y: 6, w: STAGE.w - 2 * layout.safeMargin, h: 86 };
const DESK_TOP = { x: DESK.w / 2, y: DASH.y };
const STAGE_TOP = { x: STAGE.w / 2, y: BAR.y + BAR.h + 16 };
const FRAMED = place(1.02, DESK_TOP, STAGE_TOP);
const FRAMED_PUSH = place(1.08, DESK_TOP, STAGE_TOP);

const CAMERA: readonly CameraKeyframe[] = [
  entryKf(START),
  kf(START + 1, FRAMED, { ease: "signature", frames: 30 }),
  kf(START + 31, FRAMED_PUSH, { ease: "linear", frames: CAP3_AT - START - 31 }),
  kf(CAP3_AT, "dashboard", { ease: "signature", frames: 30 }),
  exitKf(END + 1),
];

const PANEL = { x: layout.safeMargin, y: 98, w: STAGE.w - 2 * layout.safeMargin, h: 964 };
const CHAIN = { x: (STAGE.w - CHAIN_W) / 2, y: 470 };
const DEMO_ROOM = 70;

const CAPTIONS = [
  { text: s6Copy.cap1, start: START, end: COUNT_AT },
  { text: s6Copy.cap2, start: COUNT_AT, end: CAP3_AT },
  { text: s6Copy.cap3, start: CAP3_AT, end: OUT_AT + FADE_FRAMES },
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

const centred: React.CSSProperties = {
  position: "absolute",
  left: PANEL.x,
  width: PANEL.w,
  display: "flex",
  justifyContent: "center",
  alignItems: "baseline",
  gap: 24,
  whiteSpace: "nowrap",
  fontFamily: fonts.serif,
  color: theme.ink2,
};

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const LedgerDesk: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const { fps } = useVideoConfig();
  const shown = Math.round(mapRange(frame, STREAM_AT, STREAM_END_AT, 0, TOTAL_EVENTS, signature));
  const lines = TERM_LINES.slice(0, shown).flat();
  const scroll = Math.max(0, countRows(lines) - TERMINAL_VIEW.rows);
  const clock = shown > 0 ? events[shown - 1].t : 0;
  const rows = LIVE.slice(Math.max(0, shown - LIVE_ROWS), shown).reverse();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: LOGICAL.w,
        height: LOGICAL.h,
        transformOrigin: `${STAGE.w / 2}px ${STAGE.h / 2}px`,
        transform: cameraTransform(getCameraState(frame, CAMERA, fps)),
        opacity,
        fontFamily: fonts.sans,
      }}
    >
      <div style={{ position: "absolute", left: TERMINAL.x, top: TERMINAL.y }}>
        <TerminalWindow title={`${s6Copy.title} · t = ${clock.toFixed(1)} s`} badge={globalCopy.renderedBadge}>
          <TerminalView lines={lines} cursor={0} scroll={scroll} />
        </TerminalWindow>
      </div>
      <DashWindow route="live" version={evidence.meta.toolforgeVersion}>
        <LivePage rows={rows} />
      </DashWindow>
    </div>
  );
};

const Chain: React.FC<{ frame: number }> = ({ frame }) => {
  const revealed = Math.max(0, Math.min(BLOCKS.length, frame - CHAIN_AT));
  const scrolled = Math.max(0, Math.min(ROWS - VIEW_ROWS, revealed / COLS - (VIEW_ROWS - 1)));
  const firstRow = Math.floor(scrolled);
  const first = firstRow * COLS;
  const visible = BLOCKS.slice(first, first + (VIEW_ROWS + 1) * COLS);
  const tampering = frame >= TAMPER_AT;
  return (
    <div
      style={{
        position: "absolute",
        left: PANEL.x + 2,
        top: CHAIN.y - DEMO_ROOM,
        width: PANEL.w - 4,
        height: DEMO_ROOM + VIEW_H + 12,
        overflow: "hidden",
      }}
    >
      <LedgerChain
        frame={frame}
        x={CHAIN.x - PANEL.x - 2}
        y={DEMO_ROOM - (scrolled - firstRow) * ROW_STEP}
        w={CHAIN_W}
        blocks={visible}
        revealAt={CHAIN_AT + first}
        perBlock={1}
        sweepAt={tampering ? undefined : COUNT_AT}
        tamperAt={tampering ? TAMPER_AT : undefined}
        tamperIndex={TAMPER_INDEX}
        sweepPerBlock={1}
      />
      {tampering ? null : (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: DEMO_ROOM - 8,
            background: `linear-gradient(180deg, ${theme.raised} 40%, ${alpha(theme.raised, 0)})`,
          }}
        />
      )}
    </div>
  );
};

const Overlay: SceneOverlay = ({ frame }) => {
  const out = 1 - fade(frame, OUT_AT);
  const desk = fade(frame, START) * (1 - fade(frame, DESK_OUT_AT));
  const chain = fade(frame, CHAIN_AT - 6) * (1 - fade(frame, CHAIN_OUT_AT));
  const counting = frame >= COUNT_AT;
  const aside = 1 - 0.7 * fade(frame, TAMPER_AT);
  const appended = Math.max(0, Math.min(TOTAL_EVENTS, frame - CHAIN_AT));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {desk > 0 ? <LedgerDesk frame={frame} opacity={desk} /> : null}

      <div style={{ ...card, left: BAR.x, top: BAR.y, width: BAR.w, height: BAR.h, opacity: fade(frame, START) * out }} />

      {chain > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: chain }}>
          <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h }} />
          <div style={{ ...centred, top: PANEL.y + 40, opacity: aside }}>
            {counting ? (
              <StatNumeral
                value={VERIFIED}
                unit={`${s6Copy.of} ${FILES}`}
                startFrame={COUNT_AT}
                durationFrames={COUNT_FRAMES}
                size={150}
                color={VERIFIED === FILES ? theme.ok : theme.bad}
              />
            ) : (
              <div style={{ display: "flex", alignItems: "baseline", gap: 18, height: 150 }}>
                <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 150, lineHeight: 1, color: theme.ink, fontVariantNumeric: "tabular-nums" }}>
                  {appended}
                </span>
                <span style={{ fontSize: 40 }}>{s6Copy.events}</span>
              </div>
            )}
          </div>
          <div style={{ ...centred, top: PANEL.y + 228, fontSize: 22, fontStyle: "italic" }}>{s6Copy.note}</div>
          <Chain frame={frame} />
          <div style={{ ...centred, top: CHAIN.y + VIEW_H + 34, fontSize: 26, color: theme.warn, fontWeight: 600, opacity: fade(frame, TAMPER_AT) }}>
            {s6Copy.demo}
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

export const S6: SceneModule = {
  overlay: Overlay,
  camera: CAMERA,
  cursor: [],
  cues: [],
};
