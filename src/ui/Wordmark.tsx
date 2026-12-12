import React from "react";
import { fonts, theme } from "../config/theme";
import { Mark } from "./Mark";

export interface WordmarkProps {
  size: number;
  mark?: boolean;
}

export const Wordmark: React.FC<WordmarkProps> = ({ size, mark }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3 }}>
    {mark && <Mark size={size} />}
    <span
      style={{
        fontFamily: fonts.display,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        color: theme.ink,
        whiteSpace: "nowrap",
      }}
    >
      Tool<i style={{ color: theme.accent, fontStyle: "normal" }}>Forge</i>
    </span>
  </div>
);
