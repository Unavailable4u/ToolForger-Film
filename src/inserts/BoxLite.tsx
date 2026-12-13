import React from "react";
import { boxliteCopy as copy } from "../config/copy/boxlite";
import { fonts, theme } from "../config/theme";
import { boxliteRun, partnerCode } from "../data/partners";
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

const LENGTH = 240;
const BARE_TAIL = 8;
const FADE_FRAMES = 10;
const CAPTION_END = LENGTH - BARE_TAIL;
const CAPTION_SIZE = 64;

const INTRO_AT = 6;
const REVEAL_END = 30;
const SKIPPED_AT = 36;
const FALLBACK_AT = 75;
const ACTIVE_AT = 80;
const RESULT_AT = 105;
const STAMP_AT = 110;
const CODE_AT = 150;

const STAMP_X = 560;
const STAMP_Y = 460;
const STAMP_W = 560;
const OUTAGE_Y = 790;

const run = boxliteRun();

const Outage: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < SKIPPED_AT) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        top: OUTAGE_Y,
        padding: "10px 26px",
        borderRadius: 999,
        border: `3px dashed ${theme.warn}`,
        background: theme.warnWash,
        color: theme.ink,
        fontFamily: fonts.sans,
        fontWeight: 700,
        fontSize: 30,
        lineHeight: "38px",
        whiteSpace: "nowrap",
        ...riseStyle(riseProgress(frame, SKIPPED_AT)),
      }}
    >
      {copy.outage}
    </div>
  );
};

const Overlay: React.FC<{ frame: number }> = ({ frame }) => {
  const code = partnerCode("takeover");
  const condition = code.lines.findIndex((line) => line.trim().startsWith("if "));
  const fade = clamp01((CAPTION_END - frame) / FADE_FRAMES);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      <SceneTitle frame={frame} partner="boxlite" when={copy.when} from={INTRO_AT} />
      <RunChip frame={frame} at={run.checkedAt} from={INTRO_AT} />
      {frame < CODE_AT ? (
        <>
          <PartnerPipeline
            frame={frame}
            reveal={mapRange(frame, INTRO_AT, REVEAL_END, 0, PIPELINE_ORDER.length)}
            active="boxlite"
            activeFrom={ACTIVE_AT}
            results={{
              sandcovery: { label: copy.skipped, tone: "skipped", from: SKIPPED_AT },
              boxlite: { label: `${copy.tookOver}: ${run.status}`, tone: run.status === "agreed" ? "ok" : "bad", from: RESULT_AT },
            }}
          />
          <ResultStamp frame={frame} status={run.status} summary={run.summary} x={STAMP_X} y={STAMP_Y} w={STAMP_W} from={STAMP_AT} />
        </>
      ) : null}
      {frame >= CODE_AT ? <CodeExcerpt frame={frame} code={code} mark={condition >= 0 ? condition : undefined} from={CODE_AT} /> : null}
      <Outage frame={frame} />
      <Caption text={copy.cap1} startFrame={15} endFrame={FALLBACK_AT} size={CAPTION_SIZE} />
      <Caption text={copy.cap2} startFrame={FALLBACK_AT} endFrame={CODE_AT} size={CAPTION_SIZE} />
      <Caption text={copy.cap3} startFrame={CODE_AT} endFrame={CAPTION_END} size={CAPTION_SIZE} />
    </div>
  );
};

const CUES: readonly CueAnchor[] = [
  { cue: "amber", frame: SKIPPED_AT },
  { cue: "tick", frame: ACTIVE_AT },
  { cue: "tick", frame: STAMP_AT },
  { cue: "click", frame: CODE_AT + 6 },
];

export const BOXLITE: InsertModule = { overlay: Overlay, cues: CUES };
