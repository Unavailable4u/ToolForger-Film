import React from "react";
import { fonts, theme } from "../config/theme";
import { STAGE } from "../config/timeline";
import { openCopy } from "../config/copy/open";
import { boxliteRun, runDate, sandcoveryRun } from "../data/partners";
import { Caption } from "../fx/Caption";
import { PARTNER_NAMES, PIPELINE_ORDER, PartnerPipeline, type PartnerId, type PipelineNodeId, type PipelineResult } from "../gfx/partners/PartnerPipeline";
import { RunChip } from "../gfx/partners/RunChip";
import { clamp01, mapRange, signature } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";
import { Wordmark } from "../ui/Wordmark";
import type { InsertModule } from "./types";

const LENGTH = 300;
const BARE_FROM = LENGTH - 8;
const FADE_START = 276;
const FADE_FRAMES = 14;

const INTRO_OUT_START = 44;
const INTRO_OUT_FRAMES = 14;
const INTRO_END = 60;

const PIPELINE_IN = { start: 60, end: 102 };

const BEATS = {
  wellknown: { from: 60, to: 120 },
  sandcovery: { from: 120, to: 180 },
  boxlite: { from: 180, to: 240 },
  person: { from: 240, to: BARE_FROM },
} as const;

const NAMES: readonly PartnerId[] = ["wellknown", "sandcovery", "boxlite"];

const COLUMN_W = 576;

const Intro: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame >= INTRO_END) return null;
  const out = signature(clamp01((frame - INTRO_OUT_START) / INTRO_OUT_FRAMES));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${(-28 * out).toFixed(2)}px)` }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 150,
          width: STAGE.w,
          textAlign: "center",
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: 104,
          lineHeight: 1.1,
          letterSpacing: "-0.01em",
          color: theme.ink,
          whiteSpace: "nowrap",
        }}
      >
        <div>{openCopy.headlineA}</div>
        <div style={{ color: theme.accent }}>{openCopy.headlineB}</div>
      </div>
      <div style={{ position: "absolute", left: 96, top: 560, width: STAGE.w - 192, display: "flex" }}>
        {NAMES.map((id) => (
          <div key={id} style={{ width: COLUMN_W, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                fontFamily: fonts.display,
                fontWeight: 800,
                fontSize: 80,
                lineHeight: 1,
                letterSpacing: "-0.01em",
                color: theme.ink,
                whiteSpace: "nowrap",
              }}
            >
              {PARTNER_NAMES[id]}
            </div>
            <div style={{ width: 120, height: 6, marginTop: 18, background: theme.accent }} />
            <div style={{ marginTop: 20, fontFamily: fonts.sans, fontSize: 34, lineHeight: 1.25, color: theme.ink2, whiteSpace: "nowrap" }}>
              {openCopy.roles[id]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Overlay: React.FC<{ frame: number }> = ({ frame }) => {
  const sandcovery = sandcoveryRun();
  const boxlite = boxliteRun();

  const fade = 1 - signature(clamp01((frame - FADE_START) / FADE_FRAMES));

  const reveal = mapRange(frame, PIPELINE_IN.start, PIPELINE_IN.end, 0, PIPELINE_ORDER.length);

  const lit: { id: PipelineNodeId; from: number } | undefined =
    frame >= BEATS.person.from
      ? { id: "person", from: BEATS.person.from }
      : frame >= BEATS.boxlite.from
        ? { id: "boxlite", from: BEATS.boxlite.from }
        : frame >= BEATS.sandcovery.from
          ? { id: "sandcovery", from: BEATS.sandcovery.from }
          : frame >= BEATS.wellknown.from
            ? { id: "wellknown", from: 78 }
            : undefined;

  const results: Partial<Record<PartnerId, PipelineResult>> = {};
  if (frame >= BEATS.sandcovery.from && frame < BEATS.boxlite.from) {
    results.sandcovery = { label: sandcovery.status, tone: sandcovery.status === "agreed" ? "ok" : "bad", from: 132 };
  }
  if (frame >= BEATS.boxlite.from) {
    results.sandcovery = { label: openCopy.simulatedOutage, tone: "skipped", from: BEATS.boxlite.from };
    results.boxlite = {
      label: `${openCopy.tookOver}: ${boxlite.status}`,
      tone: boxlite.status === "agreed" ? "ok" : "bad",
      from: 198,
    };
  }

  const dateChanges = runDate(sandcovery.checkedAt) !== runDate(boxlite.checkedAt);
  const chipAt = frame >= BEATS.boxlite.from ? boxlite.checkedAt : sandcovery.checkedAt;
  const chipFrom = frame >= BEATS.boxlite.from && dateChanges ? BEATS.boxlite.from : BEATS.sandcovery.from;

  const caption =
    frame < BEATS.sandcovery.from
      ? { text: openCopy.captions.wellknown, highlight: PARTNER_NAMES.wellknown, ...BEATS.wellknown }
      : frame < BEATS.boxlite.from
        ? { text: openCopy.captions.sandcovery, highlight: PARTNER_NAMES.sandcovery, ...BEATS.sandcovery }
        : frame < BEATS.person.from
          ? { text: openCopy.captions.boxlite, highlight: PARTNER_NAMES.boxlite, ...BEATS.boxlite }
          : { text: openCopy.captions.person, highlight: "ToolForge", ...BEATS.person };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <Intro frame={frame} />
        {frame >= PIPELINE_IN.start ? (
          <PartnerPipeline frame={frame} reveal={reveal} active={lit?.id} activeFrom={lit?.from} results={results} />
        ) : null}
        {frame >= BEATS.sandcovery.from ? <RunChip frame={frame} at={chipAt} from={chipFrom} /> : null}
        {frame >= BEATS.person.from ? (
          <div style={{ position: "absolute", left: 96, top: 96, ...riseStyle(riseProgress(frame, BEATS.person.from)) }}>
            <Wordmark size={88} mark />
          </div>
        ) : null}
      </div>
      {frame >= BEATS.wellknown.from && frame < BARE_FROM ? (
        <Caption key={caption.from} text={caption.text} highlight={caption.highlight} startFrame={caption.from} endFrame={caption.to} />
      ) : null}
    </div>
  );
};

export const OPEN: InsertModule = {
  overlay: Overlay,
  cues: [
    { cue: "tick", frame: 78 },
    { cue: "tick", frame: BEATS.sandcovery.from },
    { cue: "pass", frame: 132 },
    { cue: "amber", frame: BEATS.boxlite.from },
    { cue: "tick", frame: 198 },
    { cue: "stamp", frame: BEATS.person.from },
  ],
};
