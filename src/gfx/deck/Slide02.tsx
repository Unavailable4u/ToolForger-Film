import React from "react";
import { deck02Copy } from "../../config/copy/deck02";
import { contentTop } from "../../config/deck";
import { fonts, theme } from "../../config/theme";
import { AccentBar, Item, MonoLabel, Panel } from "./parts";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";

const TOP = contentTop(1);
const LEFT = { x: 96, y: TOP, w: 940, h: 590 };
const RIGHT = { x: 1096, w: 728 };
const ITEM = { h: 92, gap: 20, y: TOP + 52 };
const BAR = { y: 850, h: 80, size: 31 };
const CARD = { w: 880, h: 221, gap: 24 };
const PICTURE = { w: 330, h: 120, left: 28 };

const Path: React.FC<{ end: "empty" | "tool" }> = ({ end }) => (
  <svg width={PICTURE.w} height={PICTURE.h} viewBox={`0 0 ${PICTURE.w} ${PICTURE.h}`} fill="none" style={{ display: "block", flexShrink: 0 }}>
    <circle cx={40} cy={60} r={30} fill={theme.ink} />
    <circle cx={40} cy={60} r={10} fill={theme.raised} />
    <path d="M82 60H176" stroke={theme.ink} strokeWidth={4} strokeLinecap="round" />
    <path d="M164 47 180 60 164 73" stroke={theme.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    {end === "empty" ? (
      <rect x={208} y={15} width={100} height={90} rx={10} stroke={theme.ink3} strokeWidth={4} strokeDasharray="10 8" />
    ) : (
      <g>
        <rect x={208} y={15} width={100} height={90} rx={10} fill={theme.raised} stroke={theme.ink} strokeWidth={4} />
        <path d="M208 41H308" stroke={theme.ink} strokeWidth={4} />
        <text
          x={258}
          y={92}
          textAnchor="middle"
          fontFamily={fonts.display}
          fontWeight={800}
          fontSize={52}
          fill={theme.warn}
        >
          ?
        </text>
      </g>
    )}
  </svg>
);

const WayCard: React.FC<{ y: number; title: string; line: string; end: "empty" | "tool" }> = ({ y, title, line, end }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: y,
      width: CARD.w,
      height: CARD.h,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: 32,
      padding: `0 28px 0 ${PICTURE.left}px`,
      background: theme.paper,
      border: `2px solid ${theme.rule}`,
      borderRadius: 14,
    }}
  >
    <Path end={end} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: fonts.mono, fontWeight: 600, fontSize: 28, lineHeight: "36px", letterSpacing: "0.08em", color: theme.ink }}>
        {title}
      </div>
      <div style={{ marginTop: 8, fontFamily: fonts.sans, fontSize: 28, lineHeight: "38px", color: theme.ink2 }}>{line}</div>
    </div>
  </div>
);

export const Slide02: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck02Copy;
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1}>
      <Panel x={LEFT.x} y={LEFT.y} w={LEFT.w} h={LEFT.h} label={body.wrong} dot={1}>
        <WayCard y={0} title={body.stuck.title} line={body.stuck.line} end="empty" />
        <WayCard y={CARD.h + CARD.gap} title={body.unchecked.title} line={body.unchecked.line} end="tool" />
      </Panel>

      <MonoLabel x={RIGHT.x} y={TOP}>
        {body.needLabel}
      </MonoLabel>
      {body.needs.map((title, i) => (
        <Item key={title} n={i + 1} title={title} detail="" x={RIGHT.x} y={ITEM.y + i * (ITEM.h + ITEM.gap)} w={RIGHT.w} h={ITEM.h} />
      ))}

      <AccentBar x={RIGHT.x} y={BAR.y} w={RIGHT.w} h={BAR.h}>
        <span style={{ fontSize: BAR.size }}>{body.bar}</span>
      </AccentBar>
    </SlideFrame>
  );
};
