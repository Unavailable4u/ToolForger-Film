import React from "react";
import { deck09Copy } from "../../config/copy/deck09";
import { globalCopy } from "../../config/copy/global";
import { contentTop, DECK, SETTLED } from "../../config/deck";
import { DEMO_URL } from "../../config/submission";
import { fonts, theme } from "../../config/theme";
import { ARCH_NODES, PARTNER_NODES } from "../archLayout";
import { ArchitectureDiagram } from "../ArchitectureDiagram";
import { Pill } from "./parts";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";
import { Viewport } from "./Viewport";

const TOP = contentTop(1);
const VIEW = { x: DECK.contentX, w: 1120 };
const SIDE = { x: 1260, w: DECK.contentX + DECK.contentW - 1260 };
const PAD = { x: 18, y: 8 };
const SHOWN = [...ARCH_NODES.filter((node) => node.id !== "client"), ...PARTNER_NODES];
const BOX = {
  left: Math.min(...SHOWN.map((node) => node.x)),
  top: Math.min(...SHOWN.map((node) => node.y)),
  right: Math.max(...SHOWN.map((node) => node.x + node.w)),
  bottom: Math.max(...SHOWN.map((node) => node.y + node.h)),
};
const CROP = {
  x: BOX.left - PAD.x,
  y: BOX.top - PAD.y,
  w: BOX.right - BOX.left + 2 * PAD.x,
  h: BOX.bottom - BOX.top + 2 * PAD.y,
};
const VIEW_H = (CROP.h * VIEW.w) / CROP.w;

const RULE = { w: 64, h: 6, gap: 18 };
const LINE = { size: 36, height: 46, rows: 2 };
const BLOCK_H = RULE.h + RULE.gap + LINE.height * LINE.rows;

const ROW = { repo: TOP + VIEW_H + 18, repoH: 36, pillGap: 10, pill: 44, pillsGap: 16 };
const PILLS_Y = ROW.repo + ROW.repoH + ROW.pillGap;
const MONO_ADVANCE = 0.6;
const PILL = { pad: 40, border: 4, size: 22 };
const pillWidth = (text: string): number => Math.round(text.length * PILL.size * MONO_ADVANCE) + PILL.pad + PILL.border;

const HYPHENATED = /(\w+(?:-\w+)+)/;
const keepTogether = (text: string): React.ReactNode[] =>
  text.split(HYPHENATED).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>
        {part}
      </span>
    ) : (
      part
    ),
  );

export const Slide09: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck09Copy;
  const lines = [body.minilocker, body.ledger, body.person];
  const trackW = pillWidth(body.track);
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1}>
      <Viewport x={VIEW.x} y={TOP} w={VIEW.w} crop={CROP}>
        <ArchitectureDiagram frame={SETTLED} reveal={() => 1} partners />
      </Viewport>
      {lines.map((line, i) => (
        <div
          key={line}
          style={{
            position: "absolute",
            left: SIDE.x,
            top: TOP + (i * (VIEW_H - BLOCK_H)) / (lines.length - 1),
            width: SIDE.w,
          }}
        >
          <div style={{ width: RULE.w, height: RULE.h, borderRadius: RULE.h / 2, background: theme.accent }} />
          <div
            style={{
              marginTop: RULE.gap,
              fontFamily: fonts.sans,
              fontWeight: 600,
              fontSize: LINE.size,
              lineHeight: `${LINE.height}px`,
              color: theme.ink,
              textWrap: "balance",
            }}
          >
            {keepTogether(line)}
          </div>
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: DECK.contentX,
          top: ROW.repo,
          height: ROW.repoH,
          display: "flex",
          alignItems: "baseline",
          gap: 56,
          lineHeight: `${ROW.repoH}px`,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ fontFamily: fonts.mono, fontSize: 28, color: theme.ink }}>{globalCopy.repo}</span>
        {DEMO_URL === "" ? null : (
          <span style={{ fontFamily: fonts.sans, fontSize: 28, color: theme.ink2 }}>
            {`${body.tryIt} `}
            <span style={{ fontFamily: fonts.mono, fontWeight: 600, color: theme.ink }}>{DEMO_URL}</span>
            {body.thenOpen}
          </span>
        )}
      </div>
      <Pill x={DECK.contentX} y={PILLS_Y}>
        {body.track}
      </Pill>
      <Pill x={DECK.contentX + trackW + ROW.pillsGap} y={PILLS_Y}>
        {body.area}
      </Pill>
    </SlideFrame>
  );
};
