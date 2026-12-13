import React from "react";
import { deck01Copy } from "../../config/copy/deck01";
import { globalCopy } from "../../config/copy/global";
import { DECK } from "../../config/deck";
import { fonts, theme } from "../../config/theme";
import { Mark } from "../../ui/Mark";
import { Wordmark } from "../../ui/Wordmark";
import { PARTNER_NAMES } from "../partners/PartnerPipeline";
import { Pill } from "./parts";
import { SlidePaper } from "./SlideFrame";
import type { SlideProps } from "./slides";

const WORDMARK = { y: 84, size: 132 };
const HEADLINE = { y: 300, size: 104, line: 112 };
const SUB = { y: HEADLINE.y + 2 * HEADLINE.line + 40, size: 40, line: 52 };
const PARTNERS = { y: SUB.y + SUB.line + 36, size: 24, line: 32 };
const CARD = { x: 1180, y: 190, w: 644, h: 640 };
const MARK_SIZE = 360;
const RULE = { w: 120, h: 4, gap: 56 };
const FOOT = { pillY: 892, trackY: 960, areaY: 996, size: 22, line: 30 };

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NAMES = Object.values(PARTNER_NAMES);
const NAME_PATTERN = new RegExp(`(${NAMES.map(escape).join("|")})`);

const abs: React.CSSProperties = { position: "absolute", whiteSpace: "nowrap" };

const PartnerLine: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      ...abs,
      left: DECK.margin,
      top: PARTNERS.y,
      fontFamily: fonts.mono,
      fontSize: PARTNERS.size,
      lineHeight: `${PARTNERS.line}px`,
      color: theme.ink3,
    }}
  >
    {text.split(NAME_PATTERN).map((part, i) =>
      NAMES.includes(part) ? (
        <span key={i} style={{ color: theme.ink, fontWeight: 600 }}>
          {part}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      ),
    )}
  </div>
);

const FootLine: React.FC<{ y: number; align?: "left" | "right"; children: string }> = ({ y, align = "left", children }) => (
  <div
    style={{
      ...abs,
      ...(align === "left" ? { left: DECK.margin } : { right: DECK.margin }),
      top: y,
      fontFamily: fonts.mono,
      fontSize: FOOT.size,
      lineHeight: `${FOOT.line}px`,
      color: theme.ink2,
    }}
  >
    {children}
  </div>
);

export const Slide01: React.FC<SlideProps> = () => {
  const { headline, sub, body } = deck01Copy;
  return (
    <SlidePaper>
      <div style={{ ...abs, left: DECK.margin, top: WORDMARK.y }}>
        <Wordmark size={WORDMARK.size} mark />
      </div>

      <div
        style={{
          ...abs,
          left: DECK.margin,
          top: HEADLINE.y,
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: HEADLINE.size,
          lineHeight: `${HEADLINE.line}px`,
          color: theme.ink,
        }}
      >
        <div>{headline.plain}</div>
        <div style={{ color: theme.accent }}>{headline.accent}</div>
      </div>

      <div
        style={{
          ...abs,
          left: DECK.margin,
          top: SUB.y,
          fontFamily: fonts.sans,
          fontWeight: 400,
          fontSize: SUB.size,
          lineHeight: `${SUB.line}px`,
          color: theme.ink3,
        }}
      >
        {sub}
      </div>

      <PartnerLine text={body.partners} />

      <div
        style={{
          ...abs,
          left: CARD.x,
          top: CARD.y,
          width: CARD.w,
          height: CARD.h,
          boxSizing: "border-box",
          background: theme.raised,
          border: `2px solid ${theme.rule2}`,
          borderRadius: 18,
          boxShadow: theme.liftShadow,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: RULE.gap,
        }}
      >
        <div style={{ width: RULE.w, height: RULE.h, borderRadius: RULE.h / 2, background: theme.accent }} />
        <Mark size={MARK_SIZE} />
      </div>

      <Pill tone="warn" x={DECK.margin} y={FOOT.pillY}>
        {body.replay}
      </Pill>
      <FootLine y={FOOT.trackY}>{body.track}</FootLine>
      <FootLine y={FOOT.areaY}>{body.area}</FootLine>
      <FootLine y={FOOT.areaY} align="right">
        {globalCopy.repo}
      </FootLine>
    </SlidePaper>
  );
};
