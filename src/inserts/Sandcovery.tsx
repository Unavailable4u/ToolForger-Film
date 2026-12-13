import React from "react";
import { sandcoveryCopy as copy } from "../config/copy/sandcovery";
import { fonts, theme } from "../config/theme";
import { partnerCode, partners, sandcoveryRun } from "../data/partners";
import { Caption } from "../fx/Caption";
import { CodeExcerpt } from "../gfx/partners/CodeExcerpt";
import { PIPELINE_ORDER, PartnerPipeline } from "../gfx/partners/PartnerPipeline";
import { ResultStamp } from "../gfx/partners/ResultStamp";
import { RunChip } from "../gfx/partners/RunChip";
import { SceneTitle } from "../gfx/partners/SceneTitle";
import { clamp01, mapRange } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";
import type { CueAnchor } from "../scenes/types";
import type { InsertModule } from "./types";

const LENGTH = 300;
const BARE_TAIL = 8;
const FADE_FRAMES = 10;
const CAPTION_END = LENGTH - BARE_TAIL;
const CAPTION_SIZE = 64;

const INTRO_AT = 6;
const REVEAL_END = 42;
const ACTIVE_AT = 48;
const TOOL_AT = 54;
const CODE_AT = 90;
const COMMAND_AT = 126;
const STAMP_AT = 195;
const SCOPE_AT = 225;

const CODE_Y = 330;
const COMMAND_Y = 660;
const STAMP_Y = 340;
const STAMP_W = 880;
const SCOPE_Y = 640;
const TOOL_Y = 720;
const HASH_CHARS = 12;

const run = sandcoveryRun();

const panel: React.CSSProperties = {
  boxSizing: "border-box",
  padding: "16px 28px",
  borderRadius: 16,
  border: `2px solid ${theme.rule2}`,
  background: theme.raised,
  boxShadow: theme.panelShadow,
  fontFamily: fonts.mono,
  fontWeight: 600,
  fontSize: 30,
  lineHeight: "36px",
  color: theme.ink,
  whiteSpace: "nowrap",
};

const ToolLine: React.FC<{ frame: number; from: number }> = ({ frame, from }) => {
  if (frame < from) return null;
  const { tool } = partners;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: TOOL_Y,
        display: "flex",
        justifyContent: "center",
        ...riseStyle(riseProgress(frame, from)),
      }}
    >
      <div style={{ ...panel, display: "flex", alignItems: "center", gap: 32 }}>
        <span>{tool.ref}</span>
        <span style={{ fontWeight: 500, color: theme.ink2 }}>{`${copy.code} ${tool.codeSha.slice(0, HASH_CHARS)}`}</span>
        {tool.sameCodeAsRecording ? (
          <span style={{ fontFamily: fonts.sans, fontWeight: 700, color: theme.ok }}>{copy.sameCode}</span>
        ) : null}
      </div>
    </div>
  );
};

const Command: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < COMMAND_AT) return null;
  return (
    <div style={{ position: "absolute", left: 96, top: COMMAND_Y, ...panel, ...riseStyle(riseProgress(frame, COMMAND_AT)) }}>
      <span style={{ color: theme.accent }}>{`$ ${copy.command}`}</span>
      {` ${run.ref}`}
    </div>
  );
};

const Scope: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < SCOPE_AT) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: SCOPE_Y,
        textAlign: "center",
        fontFamily: fonts.sans,
        fontSize: 30,
        lineHeight: "36px",
        color: theme.ink2,
        ...riseStyle(riseProgress(frame, SCOPE_AT)),
      }}
    >
      {copy.scope}
    </div>
  );
};

const Overlay: React.FC<{ frame: number }> = ({ frame }) => {
  const code = partnerCode("sandcovery");
  const guard = code.lines.findIndex((line) => line.includes("deny_all"));
  const fade = clamp01((CAPTION_END - frame) / FADE_FRAMES);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      <SceneTitle frame={frame} partner="sandcovery" when={copy.when} from={INTRO_AT} />
      <RunChip frame={frame} at={run.checkedAt} from={INTRO_AT} />
      {frame < CODE_AT ? (
        <>
          <PartnerPipeline
            frame={frame}
            reveal={mapRange(frame, INTRO_AT, REVEAL_END, 0, PIPELINE_ORDER.length)}
            active="sandcovery"
            activeFrom={ACTIVE_AT}
          />
          <ToolLine frame={frame} from={TOOL_AT} />
        </>
      ) : null}
      {frame >= CODE_AT && frame < STAMP_AT ? (
        <>
          <CodeExcerpt frame={frame} code={code} mark={guard >= 0 ? guard : undefined} y={CODE_Y} from={CODE_AT} />
          <Command frame={frame} />
        </>
      ) : null}
      {frame >= STAMP_AT ? (
        <>
          <ResultStamp
            frame={frame}
            status={run.status}
            summary={run.summary}
            x={(1920 - STAMP_W) / 2}
            y={STAMP_Y}
            w={STAMP_W}
            from={STAMP_AT}
          />
          <Scope frame={frame} />
          <ToolLine frame={frame} from={STAMP_AT} />
        </>
      ) : null}
      <Caption text={copy.cap1} startFrame={15} endFrame={CODE_AT} size={CAPTION_SIZE} />
      <Caption text={copy.cap2} startFrame={CODE_AT} endFrame={STAMP_AT} size={CAPTION_SIZE} />
      <Caption text={copy.cap3} startFrame={STAMP_AT} endFrame={CAPTION_END} size={CAPTION_SIZE} />
    </div>
  );
};

const CUES: readonly CueAnchor[] = [
  { cue: "tick", frame: ACTIVE_AT },
  { cue: "click", frame: CODE_AT + 6 },
  { cue: run.status === "agreed" ? "pass" : "fail", frame: STAMP_AT },
];

export const SANDCOVERY: InsertModule = { overlay: Overlay, cues: CUES };
