import React from "react";
import { deck05Copy } from "../../config/copy/deck05";
import { contentTop, SETTLED } from "../../config/deck";
import { fonts, theme } from "../../config/theme";
import { partnerCode, wellknownRun, type Listing } from "../../data/partners";
import { CodeExcerpt } from "../partners/CodeExcerpt";
import { RunChip } from "../partners/RunChip";
import { Panel, Pill } from "./parts";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";

const TOP = contentTop(1);
const LEFT = { x: 96, w: 860, h: 590 };
const RIGHT = { x: 996, w: 828, h: 590 };
const INNER = { dx: 28, dy: 92 };
const WELL = { y: 0, h: 56 };
const COUNT = { y: 66, h: 36 };
const CARDS = { y: 112, h: 88, gap: 10 };
const CHIP = { y: 406 };
const EXCERPT = { x: 0, w: 768, h: 268 };
const GUARD = { gap: 32, size: 28, line: 40, space: 12 };

const run = wellknownRun();
const full = partnerCode("wellknown");
const refusedAt = full.lines.findIndex((line) => line.includes("refused"));
const code = refusedAt >= 0 ? { ...full, lines: full.lines.slice(0, refusedAt + 1) } : full;

const Card: React.FC<{ listing: Listing; y: number }> = ({ listing, y }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      width: LEFT.w - 60,
      height: CARDS.h,
      boxSizing: "border-box",
      padding: "0 24px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      borderRadius: 14,
      border: `2px solid ${theme.rule2}`,
      background: theme.paper,
    }}
  >
    <div
      style={{
        fontFamily: fonts.sans,
        fontWeight: 700,
        fontSize: 28,
        lineHeight: "34px",
        color: theme.ink,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {listing.name}
    </div>
    <div style={{ fontFamily: fonts.mono, fontSize: 22, lineHeight: "28px", color: theme.ink2, whiteSpace: "nowrap" }}>
      {`${listing.kind}  ·  ${deck05Copy.body.seen}: ${listing.observed}`}
    </div>
  </div>
);

export const Slide05: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck05Copy;
  const listings = run.listings;
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1} footnote={code.file}>
      <Panel x={LEFT.x} y={TOP} w={LEFT.w} h={LEFT.h} label={body.runLabel} dot={1}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: WELL.y,
            width: LEFT.w - 60,
            height: WELL.h,
            boxSizing: "border-box",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            borderRadius: 12,
            border: `2px solid ${theme.rule}`,
            background: theme.sunken,
            fontFamily: fonts.mono,
            fontSize: 24,
            color: theme.ink,
            whiteSpace: "nowrap",
          }}
        >
          {`"${run.query}"`}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: COUNT.y,
            height: COUNT.h,
            fontFamily: fonts.sans,
            fontSize: 28,
            lineHeight: `${COUNT.h}px`,
            color: theme.ink2,
            whiteSpace: "nowrap",
          }}
        >
          {listings.length > 0 ? `${run.count} ${body.listed}, ${listings.length} ${body.shown}` : body.nothing}
        </div>
        {listings.map((listing, i) => (
          <Card key={`${listing.publisher}-${listing.name}`} listing={listing} y={CARDS.y + i * (CARDS.h + CARDS.gap)} />
        ))}
        <RunChip frame={SETTLED} at={run.askedAt} x={0} y={CHIP.y} />
      </Panel>
      <Pill tone="ok" x={LEFT.x + 28 + 44 + 16 + 160} y={TOP + 28}>
        {`${body.status}: ${run.status}`}
      </Pill>

      <Panel x={RIGHT.x} y={TOP} w={RIGHT.w} h={RIGHT.h} label={body.guardLabel} dot={2}>
        <CodeExcerpt frame={SETTLED} code={code} mark={refusedAt >= 0 ? refusedAt : undefined} x={EXCERPT.x} y={0} w={EXCERPT.w} />
      </Panel>
      {body.guards.map((line, i) => (
        <div
          key={line}
          style={{
            position: "absolute",
            left: RIGHT.x + INNER.dx + EXCERPT.x,
            top: TOP + INNER.dy + EXCERPT.h + GUARD.gap + i * (GUARD.line + GUARD.space),
            width: EXCERPT.w,
            fontFamily: fonts.sans,
            fontSize: GUARD.size,
            lineHeight: `${GUARD.line}px`,
            color: theme.ink2,
          }}
        >
          {line}
        </div>
      ))}
    </SlideFrame>
  );
};
