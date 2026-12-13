import React from "react";
import { fonts, theme } from "../../config/theme";
import { runDate } from "../../data/partners";
import { riseProgress, riseStyle } from "../../lib/rise";

export interface RunChipProps {
  frame: number;
  at: string;
  x?: number;
  y?: number;
  from?: number;
}

export const RunChip: React.FC<RunChipProps> = ({ frame, at, x, y = 112, from = 0 }) => {
  if (frame < from) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        right: x === undefined ? 96 : undefined,
        top: y,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 24px",
        borderRadius: 999,
        border: `2px solid ${theme.warn}`,
        background: theme.warnWash,
        color: theme.ink,
        fontFamily: fonts.sans,
        fontWeight: 600,
        fontSize: 26,
        lineHeight: "32px",
        whiteSpace: "nowrap",
        ...riseStyle(riseProgress(frame, from)),
      }}
    >
      <span style={{ width: 12, height: 12, borderRadius: "50%", background: theme.warn, flex: "none" }} />
      {`Separate run, ${runDate(at)}, not part of the recording`}
    </div>
  );
};
