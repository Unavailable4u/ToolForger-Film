import React from "react";
import { railCopy } from "../../config/copy/rail";
import { RAIL_BOTTOM, RAIL_HEIGHT, RAIL_X, type RailRow } from "../../config/rail";
import { alpha, fonts, theme } from "../../config/theme";
import { riseProgress, riseStyle } from "../../lib/rise";
import { PARTNER_NAMES, type PartnerId } from "./PartnerPipeline";

export interface PartnerRailProps {
  frame: number;
  row: RailRow;
  barFrom: number;
}

const PARTNER_IDS: readonly PartnerId[] = ["wellknown", "sandcovery", "boxlite"];

const Chip: React.FC<{ text: string; on: boolean; person?: boolean }> = ({ text, on, person = false }) => {
  const tone = person ? theme.warn : theme.accent;
  return (
    <span
      style={{
        boxSizing: "border-box",
        padding: "3px 14px",
        borderRadius: 999,
        border: `2px ${on || !person ? "solid" : "dashed"} ${on ? tone : theme.rule2}`,
        background: on ? (person ? theme.warnWash : alpha(theme.accent, 0.12)) : "transparent",
        color: on ? theme.ink : theme.ink3,
        fontFamily: fonts.sans,
        fontWeight: on ? 700 : 600,
        fontSize: 22,
        lineHeight: "28px",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </span>
  );
};

export const PartnerRail: React.FC<PartnerRailProps> = ({ frame, row, barFrom }) => (
  <div
    style={{
      position: "absolute",
      left: row.x ?? RAIL_X,
      bottom: row.bottom ?? RAIL_BOTTOM,
      height: RAIL_HEIGHT,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "0 20px",
      borderRadius: 16,
      border: `2px solid ${theme.rule2}`,
      background: theme.raised,
      boxShadow: theme.panelShadow,
      whiteSpace: "nowrap",
      ...riseStyle(riseProgress(frame, barFrom)),
    }}
  >
    <span style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 22, lineHeight: "28px", color: theme.ink2 }}>{railCopy.label}</span>
    {PARTNER_IDS.map((id) => (
      <Chip key={id} text={PARTNER_NAMES[id]} on={row.active === id} />
    ))}
    <Chip text={railCopy.person} on={row.active === "person"} person />
    <span style={{ width: 2, height: 28, background: theme.rule2 }} />
    <span
      style={{
        fontFamily: fonts.sans,
        fontSize: 24,
        lineHeight: "32px",
        color: theme.ink,
        ...riseStyle(riseProgress(frame, row.from)),
      }}
    >
      {railCopy.lines[row.copyKey]}
    </span>
  </div>
);
