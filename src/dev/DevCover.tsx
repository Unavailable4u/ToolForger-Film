import React from "react";
import { AbsoluteFill } from "remotion";
import { globalCopy } from "../config/copy/global";
import { openCopy } from "../config/copy/open";
import { s1Copy } from "../config/copy/s1";
import { alpha, fonts, theme } from "../config/theme";
import { STAGE } from "../config/timeline";
import { PARTNER_NAMES, type PartnerId } from "../gfx/partners/PartnerPipeline";
import { FontsReady } from "../lib/fonts";
import { Wordmark } from "../ui/Wordmark";

export const DEV_COVER_FRAMES = 1;

const ORDER: readonly PartnerId[] = ["wellknown", "sandcovery", "boxlite"];

const MARGIN = 96;
const COLUMN_GAP = 48;
const COLUMN_W = (STAGE.w - 2 * MARGIN - 2 * COLUMN_GAP) / 3;

const honest = "A replay of a scripted agent. Partner results are separate, dated runs.";

export const DevCover: React.FC = () => (
  <FontsReady>
    <AbsoluteFill style={{ background: theme.paper, fontFamily: fonts.sans }}>
      <div style={{ position: "absolute", left: MARGIN, top: 84 }}>
        <Wordmark size={132} mark />
      </div>
      <div
        style={{
          position: "absolute",
          left: MARGIN,
          top: 300,
          width: STAGE.w - 2 * MARGIN,
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: 86,
          lineHeight: 1.1,
          letterSpacing: "-0.01em",
          color: theme.ink,
          whiteSpace: "nowrap",
        }}
      >
        {s1Copy.tagline}
      </div>
      <div style={{ position: "absolute", left: MARGIN, top: 440, width: STAGE.w - 2 * MARGIN, height: 4, background: theme.accent }} />
      <div style={{ position: "absolute", left: MARGIN, top: 500, width: STAGE.w - 2 * MARGIN, display: "flex", gap: COLUMN_GAP }}>
        {ORDER.map((id) => (
          <div
            key={id}
            style={{
              width: COLUMN_W,
              boxSizing: "border-box",
              padding: "28px 32px 32px",
              border: `2px solid ${theme.rule2}`,
              borderRadius: 18,
              background: theme.raised,
              boxShadow: theme.liftShadow,
            }}
          >
            <div
              style={{
                fontFamily: fonts.display,
                fontWeight: 800,
                fontSize: 66,
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
                color: theme.ink,
                whiteSpace: "nowrap",
              }}
            >
              {PARTNER_NAMES[id]}
            </div>
            <div style={{ marginTop: 14, fontFamily: fonts.serif, fontSize: 38, lineHeight: 1.2, color: theme.ink2 }}>{openCopy.roles[id]}</div>
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: MARGIN,
          top: 880,
          width: STAGE.w - 2 * MARGIN,
          fontFamily: fonts.serif,
          fontSize: 36,
          lineHeight: 1.25,
          color: theme.ink2,
        }}
      >
        {honest}
      </div>
      <div
        style={{
          position: "absolute",
          left: MARGIN,
          top: 960,
          width: STAGE.w - 2 * MARGIN,
          fontFamily: fonts.mono,
          fontSize: 28,
          color: alpha(theme.ink, 0.62),
        }}
      >
        {globalCopy.repo}
      </div>
    </AbsoluteFill>
  </FontsReady>
);
