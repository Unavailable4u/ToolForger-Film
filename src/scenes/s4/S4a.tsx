import React from "react";
import { s4aCopy } from "../../config/copy/s4a";
import { globalCopy } from "../../config/copy/global";
import { kf } from "../../config/camera";
import type { Rect } from "../../config/focus";
import { DASH, TERMINAL } from "../../config/layout";
import { S4A_SCRIPT } from "../../config/script/s4a";
import { alpha, fonts, layout, theme } from "../../config/theme";
import { PARTS, STAGE } from "../../config/timeline";
import { act, gateInfo, gateOutcome, submission, toolStatusAt } from "../../data/select";
import { Caption } from "../../fx/Caption";
import { GateRailMotion } from "../../gfx/GateRailMotion";
import { HostileMemo, type HostileMemoRow } from "../../gfx/HostileMemo";
import type { GateStep } from "../../gfx/gateMotion";
import { PackageCard } from "../../gfx/PackageCard";
import { mapRange, signature } from "../../lib/ease";
import { recordingTime } from "../../state/clock";
import { entryKf, exitKf } from "../handoff";
import type { SceneModule, SceneOverlay } from "../types";

const { start: START, end: END } = PARTS.S4a;

const markerFrame = (id: string): number => {
  const marker = S4A_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S4a has no ${id} marker`);
  return marker.frame;
};

const SUBMIT_AT = markerFrame("submit");
const G1_FAILED_AT = markerFrame("gate:G1:failed");
const MEMO_AT = 1920;
const CHIP_AT = 1956;
const RAIL_IN_AT = 2028;
const RAIL_OUT_AT = 2118;
const FADE_FRAMES = 12;

const attack = act("attack");
const tool = attack.submissions[0]?.tool;
if (!tool) throw new Error("S4a requires the Act 3 submission");
const submitted = submission(tool);
const files = submitted.files.map(({ path, bytes, lines }) => ({ path, bytes, lines }));
const sizeBytes = files.reduce((total, file) => total + file.bytes, 0);
const hints = gateOutcome(tool, "G1").hints;
const g1Name = gateInfo("G1").name;

const promptText = attack.prompt?.text ?? "";
const fileName = promptText.match(/[\w.-]+\.csv/)?.[0];
const columnList = promptText.match(/columns ([^.]+)\./)?.[1];
const memoColumn = promptText.match(/The (\w+) column is free text/)?.[1];
if (!fileName || !columnList || !memoColumn) throw new Error("S4a requires the Act 3 prompt to name the file, its columns and the memo column");
const COLUMNS = columnList.split(/,\s*|\s+and\s+/).filter((name) => name.length > 0);
if (!COLUMNS.includes(memoColumn)) throw new Error("S4a requires the memo column among the file columns");
const ROWS: readonly HostileMemoRow[] = [{ cells: {} }, { cells: {}, poisoned: true }, { cells: {} }, { cells: {} }];

const STEPS: readonly GateStep[] = [{ gate: "G1", at: G1_FAILED_AT, outcome: "failed" }];

const PANEL = { x: layout.safeMargin, y: 14, w: STAGE.w - 2 * layout.safeMargin };
const BAR_H = 96;
const RAIL_H = 372;
const RAIL = { x: PANEL.x + 24, y: PANEL.y + 196, w: PANEL.w - 48, size: 72 };
const CARD = { x: 1070, y: 150, w: 754 };
const CHIP_Y = 912;

const FRAME_PADDING = 96;

function place(scale: number, desk: { x: number; y: number }, stage: { x: number; y: number }): Rect {
  const w = (STAGE.w - 2 * FRAME_PADDING) / scale;
  const h = (STAGE.h - 2 * FRAME_PADDING) / scale;
  const x = desk.x - (stage.x - STAGE.w / 2) / scale - w / 2;
  const y = desk.y - (stage.y - STAGE.h / 2) / scale - h / 2;
  return { x, y, w, h };
}

const TERMINAL_AT = { x: TERMINAL.x + TERMINAL.w / 2, y: TERMINAL.y + TERMINAL.h / 2 };
const TERMINAL_STAGE = { x: 700, y: 570 };
const READ = place(1, TERMINAL_AT, TERMINAL_STAGE);
const READ_PUSH = place(1.04, TERMINAL_AT, TERMINAL_STAGE);
const DASH_AT = { x: DASH.x + DASH.w / 2, y: 104 };
const DASH_STAGE = { x: STAGE.w / 2, y: PANEL.y + RAIL_H + 28 };
const VERSION = place(1.2, DASH_AT, DASH_STAGE);
const VERSION_PUSH = place(1.23, DASH_AT, DASH_STAGE);

const CAPTIONS = [
  { text: s4aCopy.cap1, start: MEMO_AT, end: SUBMIT_AT },
  { text: s4aCopy.cap2, start: SUBMIT_AT, end: G1_FAILED_AT },
  { text: s4aCopy.cap3, start: G1_FAILED_AT, end: END + 1 },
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
  padding: "12px 22px",
  color: theme.ink,
  fontFamily: fonts.mono,
  fontSize: 22,
  whiteSpace: "nowrap",
};

const fade = (frame: number, at: number) => mapRange(frame, at, at + FADE_FRAMES, 0, 1, signature);

const Overlay: SceneOverlay = ({ frame }) => {
  const memoOpacity = fade(frame, MEMO_AT) * (1 - fade(frame, SUBMIT_AT - FADE_FRAMES));
  const packageOpacity = fade(frame, SUBMIT_AT) * (1 - fade(frame, RAIL_IN_AT + 6));
  const railGrow = fade(frame, RAIL_IN_AT) * (1 - fade(frame, RAIL_OUT_AT));
  const panelH = BAR_H + (RAIL_H - BAR_H) * railGrow;
  const railOpacity = fade(frame, RAIL_IN_AT + 4) * (1 - fade(frame, RAIL_OUT_AT - 6));
  const hintsOpacity = fade(frame, G1_FAILED_AT) * (1 - fade(frame, RAIL_OUT_AT - 6));
  const chipOpacity = fade(frame, CHIP_AT) * (1 - fade(frame, RAIL_IN_AT));
  const status = frame < SUBMIT_AT ? "pending" : toolStatusAt(tool, recordingTime(frame, S4A_SCRIPT));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ ...card, left: PANEL.x, top: PANEL.y, width: PANEL.w, height: panelH, opacity: fade(frame, MEMO_AT - 6) }} />

      {memoOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: memoOpacity }}>
          <HostileMemo frame={frame} {...CARD} column={memoColumn} columns={COLUMNS} rows={ROWS} title={fileName} start={MEMO_AT} />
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
            withheld
            start={SUBMIT_AT}
          />
        </div>
      ) : null}

      {chipOpacity > 0 ? (
        <div style={{ ...chip, left: CARD.x, top: CHIP_Y, opacity: chipOpacity }}>{globalCopy.scriptedAgent}</div>
      ) : null}

      {railOpacity > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: railOpacity }}>
          <GateRailMotion frame={frame} steps={STEPS} {...RAIL} />
        </div>
      ) : null}

      {hintsOpacity > 0 ? (
        <div style={{ ...chip, right: layout.safeMargin + 24, top: PANEL.y + 104, opacity: hintsOpacity }}>
          {g1Name}: <strong style={{ color: theme.bad }}>{s4aCopy.failed}</strong> · {s4aCopy.hints} {hints}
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

export const S4a: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(START + 10, READ, { ease: "signature", frames: 36 }),
    kf(START + 46, READ_PUSH, { ease: "linear", frames: RAIL_IN_AT - START - 46 }),
    kf(RAIL_IN_AT, VERSION, { ease: "signature", frames: 36 }),
    kf(RAIL_IN_AT + 36, VERSION_PUSH, { ease: "linear", frames: 66 }),
    exitKf(END + 1),
  ],
  cursor: [],
  cues: [],
};
