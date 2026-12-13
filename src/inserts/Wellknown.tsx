import React from "react";
import { wellknownCopy as copy } from "../config/copy/wellknown";
import { fonts, theme } from "../config/theme";
import { partnerCode, wellknownRun, type Listing } from "../data/partners";
import { Caption } from "../fx/Caption";
import { CodeExcerpt } from "../gfx/partners/CodeExcerpt";
import { PIPELINE_ORDER, PartnerPipeline } from "../gfx/partners/PartnerPipeline";
import { STATE_STYLES } from "../gfx/partners/ResultStamp";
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
const CALL_AT = 54;
const RESULT_AT = 72;
const LISTINGS_AT = 90;
const CARD_AT = 100;
const CARD_STAGGER = 10;
const CODE_AT = 195;

const CARD_ROW_Y = 390;
const CARD_GAP = 32;
const CARD_HEIGHT = 300;
const CALL_Y = 772;

const run = wellknownRun();

const Card: React.FC<{ frame: number; listing: Listing; from: number }> = ({ frame, listing, from }) => {
  if (frame < from) return null;
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        boxSizing: "border-box",
        padding: "28px 28px 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 20,
        borderRadius: 16,
        border: `2px solid ${theme.rule2}`,
        background: theme.raised,
        boxShadow: theme.panelShadow,
        ...riseStyle(riseProgress(frame, from)),
      }}
    >
      <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 38, lineHeight: 1.2, color: theme.ink }}>{listing.name}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <span
          style={{
            alignSelf: "flex-start",
            fontFamily: fonts.mono,
            fontWeight: 600,
            fontSize: 26,
            lineHeight: "32px",
            padding: "4px 16px",
            borderRadius: 999,
            border: `2px solid ${theme.rule2}`,
            background: theme.sunken,
            color: theme.ink,
          }}
        >
          {listing.kind}
        </span>
        <div style={{ fontFamily: fonts.sans, fontSize: 26, lineHeight: "32px", color: theme.ink2 }}>
          {copy.seen}: <span style={{ fontWeight: 700, color: theme.ink }}>{listing.observed}</span>
        </div>
      </div>
    </div>
  );
};

const Listings: React.FC<{ frame: number }> = ({ frame }) => {
  const ok = STATE_STYLES.ok;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 300,
          display: "flex",
          alignItems: "center",
          gap: 28,
          ...riseStyle(riseProgress(frame, LISTINGS_AT + 4)),
        }}
      >
        <span
          style={{
            fontFamily: fonts.mono,
            fontWeight: 700,
            fontSize: 30,
            lineHeight: "36px",
            padding: "4px 22px",
            borderRadius: 999,
            border: `3px ${ok.line} ${ok.fg}`,
            color: ok.fg,
            background: ok.wash,
            whiteSpace: "nowrap",
          }}
        >
          {`${copy.status}: ${run.status}`}
        </span>
        {run.listings.length > 0 ? (
          <span style={{ fontFamily: fonts.sans, fontSize: 28, lineHeight: "36px", color: theme.ink2, whiteSpace: "nowrap" }}>
            {`${run.listings.length} ${copy.of} ${run.count} ${copy.shown}`}
          </span>
        ) : null}
      </div>
      {run.listings.length > 0 ? (
        <div style={{ position: "absolute", left: 96, top: CARD_ROW_Y, width: 1728, height: CARD_HEIGHT, display: "flex", gap: CARD_GAP }}>
          {run.listings.map((listing, i) => (
            <Card key={`${listing.publisher}-${listing.name}`} frame={frame} listing={listing} from={CARD_AT + i * CARD_STAGGER} />
          ))}
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            left: 96,
            top: CARD_ROW_Y,
            width: 1728,
            height: CARD_HEIGHT,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 16,
            border: `2px dashed ${theme.rule2}`,
            background: theme.raised,
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 52,
            color: theme.ink,
            ...riseStyle(riseProgress(frame, CARD_AT)),
          }}
        >
          {copy.nothing}
        </div>
      )}
    </>
  );
};

const CallLine: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < CALL_AT) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        top: CALL_Y,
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
        ...riseStyle(riseProgress(frame, CALL_AT)),
      }}
    >
      <span style={{ color: theme.accent }}>{copy.call}</span>
      {`("${run.query}")`}
    </div>
  );
};

const Overlay: React.FC<{ frame: number }> = ({ frame }) => {
  const code = partnerCode("wellknown");
  const guard = code.lines.findIndex((line) => line.trim().startsWith("if "));
  const fade = clamp01((CAPTION_END - frame) / FADE_FRAMES);
  const resultLabel = run.count === 0 ? copy.nothing : `${run.count} ${copy.listed}`;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      <SceneTitle frame={frame} partner="wellknown" when={copy.when} from={INTRO_AT} />
      <RunChip frame={frame} at={run.askedAt} from={INTRO_AT} />
      {frame < LISTINGS_AT ? (
        <>
          <PartnerPipeline
            frame={frame}
            reveal={mapRange(frame, INTRO_AT, REVEAL_END, 0, PIPELINE_ORDER.length)}
            active="wellknown"
            activeFrom={ACTIVE_AT}
            results={{ wellknown: { label: resultLabel, tone: "info", from: RESULT_AT } }}
          />
          <CallLine frame={frame} />
        </>
      ) : null}
      {frame >= LISTINGS_AT && frame < CODE_AT ? <Listings frame={frame} /> : null}
      {frame >= CODE_AT ? <CodeExcerpt frame={frame} code={code} mark={guard >= 0 ? guard : undefined} from={CODE_AT} /> : null}
      <Caption text={copy.cap1} startFrame={15} endFrame={LISTINGS_AT} size={CAPTION_SIZE} />
      <Caption text={copy.cap2} startFrame={LISTINGS_AT} endFrame={CODE_AT} size={CAPTION_SIZE} />
      <Caption text={copy.cap3} startFrame={CODE_AT} endFrame={CAPTION_END} size={CAPTION_SIZE} />
    </div>
  );
};

const CUES: readonly CueAnchor[] = [
  { cue: "tick", frame: ACTIVE_AT },
  ...run.listings.map((_, i) => ({ cue: "tick", frame: CARD_AT + i * CARD_STAGGER })),
  { cue: "click", frame: CODE_AT + 6 },
];

export const WELLKNOWN: InsertModule = { overlay: Overlay, cues: CUES };
