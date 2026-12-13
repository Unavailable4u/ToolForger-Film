import React from "react";
import { alpha, fonts, theme } from "../config/theme";
import { kf } from "../config/camera";
import { FPS, SCENES, STAGE } from "../config/timeline";
import { clamp01, signature } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";
import { spr } from "../lib/spring";
import { KineticText } from "../fx/KineticText";
import { GateRail, GateRailSample } from "../gfx/GateRail";
import { Mark } from "../ui/Mark";
import { Wordmark } from "../ui/Wordmark";
import { s1Copy } from "../config/copy/s1";
import { exitKf } from "./handoff";
import type { SceneModule, SceneOverlay } from "./types";
import { DESK_HIDDEN } from "./types";

const START = SCENES.S1.start;
const END = SCENES.S1.end;
const WORD_AT = 330;
const TAGLINE_AT = 390;
const SUB_AT = 450;
const FOOT_AT = 510;
const DRIFT_AT = 576;
const DRIFT_PX = 24;

const MARK = 160;
const KEYLINE = 204;
const GAP = 48;
const LOCKUP_TOP = 222;
const WORD_SIZE = 150;

const RAIL = { x: 96, y: 880, w: 1728 };
const RAIL_OPACITY = 0.12;

const row = (top: number): React.CSSProperties => ({
  position: "absolute",
  left: 0,
  top,
  width: STAGE.w,
  display: "flex",
  justifyContent: "center",
});

const Overlay: SceneOverlay = ({ frame }) => {
  const push = 1 + 0.02 * clamp01((frame - START) / (END - START));
  const drift = signature(clamp01((frame - DRIFT_AT) / (END - DRIFT_AT)));
  const pop = spr(frame, FPS, START, "uiPop");
  const slide = spr(frame, FPS, WORD_AT, "panel");
  const hidden = 1 - clamp01(slide);
  const rail = signature(clamp01((frame - SUB_AT) / 30));
  const packet = 7 * signature(clamp01((frame - SUB_AT) / (DRIFT_AT - SUB_AT)));

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: 1 - drift,
        transform: `translateY(${-DRIFT_PX * drift}px) scale(${push})`,
        transformOrigin: "center center",
      }}
    >
      {frame >= SUB_AT ? (
        <div style={{ position: "absolute", inset: 0, opacity: RAIL_OPACITY * rail }}>
          <GateRail states={GateRailSample} {...RAIL} packet={packet} />
        </div>
      ) : null}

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

      <div style={row(498)}>
        <KineticText text={s1Copy.tagline} startFrame={TAGLINE_AT} fontSize={68} />
      </div>
      <div style={row(606)}>
        <KineticText text={s1Copy.sub} startFrame={SUB_AT} fontSize={56} weight={500} color={theme.ink2} />
      </div>
      <div
        style={{
          ...row(712),
          fontFamily: fonts.mono,
          fontSize: 26,
          color: theme.ink3,
          ...riseStyle(riseProgress(frame, FOOT_AT, 15)),
          visibility: frame >= FOOT_AT ? "visible" : "hidden",
        }}
      >
        {s1Copy.foot}
      </div>
    </div>
  );
};

export const S1: SceneModule = {
  overlay: Overlay,
  camera: [kf(START, "fullDesk"), exitKf(END + 1)],
  cursor: [],
  reveal: () => DESK_HIDDEN,
  cues: [],
};
