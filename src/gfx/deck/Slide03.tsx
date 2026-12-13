import React from "react";
import { deck03Copy } from "../../config/copy/deck03";
import { contentTop, momentOut } from "../../config/deck";
import { DotLabel, Item } from "./parts";
import { FilmStill } from "./FilmStill";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";

const TOP = contentTop(1);
const STILL = { x: 96, w: 1000, offset: 0 };
const STEPS = { x: 1136, w: 688, h: 100, gap: 14 };
const DOTS = { y: 352, one: 160, two: 550 };

export const Slide03: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck03Copy;
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1} footnote={body.scripted}>
      <FilmStill at={momentOut("status:verified_basic", 0, STILL.offset)} x={STILL.x} y={TOP} w={STILL.w} />
      <DotLabel n={1} label={body.dot1} x={DOTS.one} y={DOTS.y} />
      <DotLabel n={2} label={body.dot2} x={DOTS.two} y={DOTS.y} />
      {body.steps.map(([title, detail], i) => (
        <Item key={title} n={i + 1} title={title} detail={detail} x={STEPS.x} y={TOP + i * (STEPS.h + STEPS.gap)} w={STEPS.w} h={STEPS.h} />
      ))}
    </SlideFrame>
  );
};
