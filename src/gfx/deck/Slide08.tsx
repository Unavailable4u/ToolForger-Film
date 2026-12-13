import React from "react";
import { deck08Copy } from "../../config/copy/deck08";
import { contentTop, DECK, momentOut } from "../../config/deck";
import { layout } from "../../config/theme";
import { STAGE } from "../../config/timeline";
import { FilmStill } from "./FilmStill";
import { DotLabel, Item, Strip } from "./parts";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";

const TOP = contentTop(1);
const STILL = { x: 96, w: 860 };
const FILM = { x: layout.safeMargin, w: STAGE.w - 2 * layout.safeMargin };
const CARDS = [
  { x: FILM.x, y: 14, w: FILM.w, h: 372 },
  { x: FILM.x, y: 406, w: FILM.w, h: 578 },
] as const;
const ITEMS = { x: 1036, w: 788, h: 110, gap: 14 };
const DOT1 = { x: 236, y: 801 };
const DOT2 = { x: 718, y: 508 };
const STRIP = { y: 856 };

export const Slide08: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck08Copy;
  const at = Math.round((momentOut("decoy:read") + momentOut("gate:G6:failed")) / 2);
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1} footnote={body.badge}>
      {CARDS.map((card) => (
        <FilmStill key={card.y} at={at} x={STILL.x} y={TOP + ((card.y - CARDS[0].y) * STILL.w) / FILM.w} w={STILL.w} crop={card} badge={false} />
      ))}
      <DotLabel n={1} label={body.dot1} x={DOT1.x} y={DOT1.y} />
      <DotLabel n={2} label={body.dot2} x={DOT2.x} y={DOT2.y} />
      {body.principles.map(([title, detail], i) => (
        <Item key={title} n={i + 1} title={title} detail={detail} x={ITEMS.x} y={TOP + i * (ITEMS.h + ITEMS.gap)} w={ITEMS.w} h={ITEMS.h} />
      ))}
      <Strip x={DECK.contentX} y={STRIP.y} w={DECK.contentW}>
        <div style={{ display: "flex", justifyContent: "space-between", whiteSpace: "nowrap" }}>
          <span>{body.limits.g5}</span>
          <span>{body.limits.measured}</span>
        </div>
      </Strip>
    </SlideFrame>
  );
};
