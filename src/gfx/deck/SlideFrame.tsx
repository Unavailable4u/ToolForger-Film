import React, { useEffect, useRef, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { DECK } from "../../config/deck";
import { fonts, theme } from "../../config/theme";
import { STAGE } from "../../config/timeline";
import { FontsReady, loadFonts } from "../../lib/fonts";
import { Mark } from "../../ui/Mark";

const MARK_SIZE = 56;
const HEADLINE_SIZE = 80;
const HEADLINE_LINE = 87;
const SUB_GAP = 17;

const two = (n: number): string => String(n).padStart(2, "0");

const Headline: React.FC<{ headline: SlideFrameProps["headline"]; lines: 1 | 2 }> = ({ headline, lines }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender("Fitting the slide headline"));
  const { plain, accent } = headline;
  const part: React.CSSProperties = { display: lines === 2 ? "block" : "inline" };

  useEffect(() => {
    let live = true;
    const fit = () => {
      const el = ref.current;
      if (live && el) {
        el.style.fontSize = `${HEADLINE_SIZE}px`;
        const width = el.offsetWidth;
        if (width > DECK.contentW) el.style.fontSize = `${Math.floor((HEADLINE_SIZE * DECK.contentW) / width)}px`;
      }
      continueRender(handle);
    };
    loadFonts().then(fit, fit);
    return () => {
      live = false;
      continueRender(handle);
    };
  }, [handle, plain, accent, lines]);

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        left: DECK.margin,
        top: DECK.headlineY,
        display: "inline-block",
        fontFamily: fonts.display,
        fontWeight: 800,
        fontSize: HEADLINE_SIZE,
        lineHeight: `${HEADLINE_LINE}px`,
        color: theme.ink,
        whiteSpace: "nowrap",
      }}
    >
      <span style={part}>{plain}</span>
      {lines === 2 ? null : " "}
      <span style={{ ...part, color: theme.accent }}>{accent}</span>
    </div>
  );
};

export const SlidePaper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <FontsReady>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: STAGE.w,
        height: STAGE.h,
        overflow: "hidden",
        background: theme.paper,
        color: theme.ink,
        fontFamily: fonts.sans,
      }}
    >
      {children}
    </div>
  </FontsReady>
);

export interface SlideFrameProps {
  number: number;
  total: number;
  kicker: string;
  headline: { plain: string; accent: string };
  sub: string;
  lines?: 1 | 2;
  footnote?: React.ReactNode;
  children?: React.ReactNode;
}

export const SlideFrame: React.FC<SlideFrameProps> = ({ number, total, kicker, headline, sub, lines = 1, footnote, children }) => {
  const small: React.CSSProperties = {
    position: "absolute",
    fontFamily: fonts.mono,
    fontSize: 22,
    lineHeight: "30px",
    color: theme.ink3,
    whiteSpace: "nowrap",
  };
  return (
    <SlidePaper>
      <div
        style={{
          position: "absolute",
          left: DECK.margin,
          top: DECK.kickerY,
          fontFamily: fonts.mono,
          fontWeight: 600,
          fontSize: 24,
          lineHeight: "32px",
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: theme.accent,
          whiteSpace: "nowrap",
        }}
      >
        {`${two(number - 1)} · ${kicker}`}
      </div>
      <div style={{ position: "absolute", right: DECK.margin, top: DECK.kickerY - 12 }}>
        <Mark size={MARK_SIZE} />
      </div>
      <Headline headline={headline} lines={lines} />
      <div
        style={{
          position: "absolute",
          left: DECK.margin,
          top: DECK.headlineY + lines * HEADLINE_LINE + SUB_GAP,
          width: DECK.contentW,
          fontFamily: fonts.sans,
          fontWeight: 400,
          fontSize: 36,
          lineHeight: "46px",
          color: theme.ink3,
        }}
      >
        {sub}
      </div>
      {children}
      {footnote ? <div style={{ ...small, left: DECK.margin, top: DECK.footnoteY }}>{footnote}</div> : null}
      <div style={{ ...small, right: DECK.margin, top: DECK.pageY }}>{`${two(number)} / ${two(total)}`}</div>
    </SlidePaper>
  );
};
