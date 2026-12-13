import React from "react";
import { fonts, theme } from "../../config/theme";
import { riseProgress, riseStyle } from "../../lib/rise";
import { PARTNER_NAMES, type PartnerId } from "./PartnerPipeline";

export interface SceneTitleProps {
  frame: number;
  partner: PartnerId;
  when: string;
  x?: number;
  y?: number;
  from?: number;
}

export const SceneTitle: React.FC<SceneTitleProps> = ({ frame, partner, when, x = 96, y = 96, from = 0 }) => {
  if (frame < from) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, whiteSpace: "nowrap" }}>
      <div
        style={{
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: 88,
          lineHeight: 1,
          letterSpacing: "-0.01em",
          color: theme.ink,
          ...riseStyle(riseProgress(frame, from)),
        }}
      >
        {PARTNER_NAMES[partner]}
      </div>
      <div style={{ width: 120 * riseProgress(frame, from + 4, 16), height: 6, marginTop: 10, background: theme.accent }} />
      <div
        style={{
          marginTop: 12,
          fontFamily: fonts.sans,
          fontSize: 34,
          lineHeight: 1.25,
          color: theme.ink2,
          ...riseStyle(riseProgress(frame, from + 8)),
        }}
      >
        {when}
      </div>
    </div>
  );
};
