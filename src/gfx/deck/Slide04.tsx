import React from "react";
import { deck04Copy } from "../../config/copy/deck04";
import { DECK, SETTLED } from "../../config/deck";
import { fonts, theme } from "../../config/theme";
import { PARTNER_NAMES, PartnerPipeline, PIPELINE_ORDER, type PartnerId } from "../partners/PartnerPipeline";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";

const PIPELINE = { x: DECK.contentX, y: 330, w: DECK.contentW };
const COLUMNS = { y: 738, gap: 48, count: 3 };
const COLUMN_W = (DECK.contentW - (COLUMNS.count - 1) * COLUMNS.gap) / COLUMNS.count;
const PARTNERS = PIPELINE_ORDER.filter((id): id is PartnerId => id in PARTNER_NAMES);

const Column: React.FC<{ index: number; id: PartnerId }> = ({ index, id }) => {
  const { roles, when } = deck04Copy.body;
  return (
    <div
      style={{
        position: "absolute",
        left: DECK.contentX + index * (COLUMN_W + COLUMNS.gap),
        top: COLUMNS.y,
        width: COLUMN_W,
        boxSizing: "border-box",
        paddingTop: 14,
        borderTop: `2px solid ${theme.rule2}`,
      }}
    >
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, lineHeight: "48px", color: theme.ink }}>{PARTNER_NAMES[id]}</div>
      <div style={{ fontFamily: fonts.mono, fontSize: 24, lineHeight: "32px", color: theme.accent, whiteSpace: "nowrap" }}>{roles[id]}</div>
      <div style={{ marginTop: 8, fontFamily: fonts.sans, fontSize: 28, lineHeight: "36px", color: theme.ink2, textWrap: "balance" }}>{when[id]}</div>
    </div>
  );
};

export const Slide04: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck04Copy;
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1} footnote={body.note}>
      <PartnerPipeline frame={SETTLED} x={PIPELINE.x} y={PIPELINE.y} w={PIPELINE.w} />
      {PARTNERS.map((id, i) => (
        <Column key={id} index={i} id={id} />
      ))}
    </SlideFrame>
  );
};
