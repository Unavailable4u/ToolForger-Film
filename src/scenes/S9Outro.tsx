import React from "react";
import { kf } from "../config/camera";
import { globalCopy } from "../config/copy/global";
import { s9Copy } from "../config/copy/s9";
import { alpha, fonts, theme } from "../config/theme";
import { FPS, SCENES, STAGE } from "../config/timeline";
import { KineticText } from "../fx/KineticText";
import { clamp01, signature } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";
import { spr } from "../lib/spring";
import { Mark } from "../ui/Mark";
import { Wordmark } from "../ui/Wordmark";
import type { SceneModule, SceneOverlay } from "./types";
import { DESK_HIDDEN } from "./types";

const { start: START, end: END } = SCENES.S9;

const WORD_AT = START + 15;
const TAGLINE_AT = 4980;
const SUB_AT = 5030;
const REPO_AT = 5055;
const BADGE_AT = 5065;
const FADE_AT = 5085;
const PUSH = 0.02;

const MARK = 160;
const KEYLINE = 204;
const GAP = 48;
const WORD_SIZE = 150;

const LOCKUP_TOP = 222;
const TAGLINE_TOP = 498;
const SUB_TOP = 606;
const REPO_TOP = 748;
const BADGE_TOP = 806;

const row = (top: number): React.CSSProperties => ({
  position: "absolute",
  left: 0,
  top,
  width: STAGE.w,
  display: "flex",
  justifyContent: "center",
});

const Overlay: SceneOverlay = ({ frame }) => {
  const push = 1 + PUSH * clamp01((frame - START) / (END - START));
  const fade = 1 - signature(clamp01((frame - FADE_AT) / (END - FADE_AT)));
  const pop = spr(frame, FPS, START, "uiPop");
  const slide = spr(frame, FPS, WORD_AT, "panel");
  const hidden = 1 - clamp01(slide);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fade,
        transform: `scale(${push})`,
        transformOrigin: "center center",
      }}
    >
      <div style={row(LOCKUP_TOP)}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: GAP,
            transform: `translateX(calc(${hidden} * (50% - ${MARK / 2}px)))`,
          }}
        >
          <div
            style={{
              position: "relative",
              width: MARK,
              height: MARK,
              opacity: clamp01(pop * 1.6),
              transform: `scale(${0.6 + 0.4 * pop})`,
              zIndex: 1,
            }}
          >
            <svg
              width={KEYLINE}
              height={KEYLINE}
              viewBox="0 0 32 32"
              fill="none"
              style={{ position: "absolute", left: (MARK - KEYLINE) / 2, top: (MARK - KEYLINE) / 2 }}
            >
              <path d="M31 16 23.5 29h-15L1 16 8.5 3h15z" stroke={alpha(theme.accent, 0.7)} strokeWidth={0.32} />
            </svg>
            <Mark size={MARK} />
          </div>
          <div
            style={{
              opacity: frame >= WORD_AT ? 1 : 0,
              clipPath: `inset(-30px ${hidden * WORD_SIZE * 5.5}px -30px -10px)`,
              transform: `translateX(${-60 * hidden}px)`,
            }}
          >
            <Wordmark size={WORD_SIZE} />
          </div>
        </div>
      </div>

      <div style={row(TAGLINE_TOP)}>
        <KineticText text={s9Copy.tagline} startFrame={TAGLINE_AT} fontSize={68} />
      </div>
      <div style={row(SUB_TOP)}>
        <KineticText text={s9Copy.sub} startFrame={SUB_AT} fontSize={56} weight={500} color={theme.ink2} />
      </div>

      <div
        style={{
          ...row(REPO_TOP),
          fontFamily: fonts.mono,
          fontSize: 30,
          color: theme.ink3,
          ...riseStyle(riseProgress(frame, REPO_AT, 15)),
          visibility: frame >= REPO_AT ? "visible" : "hidden",
        }}
      >
        {globalCopy.repo}
      </div>
      <div
        style={{
          ...row(BADGE_TOP),
          fontFamily: fonts.serif,
          fontSize: 24,
          letterSpacing: "0.02em",
          color: theme.ink3,
          ...riseStyle(riseProgress(frame, BADGE_AT, 15)),
          visibility: frame >= BADGE_AT ? "visible" : "hidden",
        }}
      >
        {globalCopy.renderedBadge}
      </div>
    </div>
  );
};

export const S9: SceneModule = {
  overlay: Overlay,
  camera: [kf(START, "fullDesk"), kf(END, "fullDesk")],
  cursor: [],
  reveal: () => DESK_HIDDEN,
  cues: [],
};
