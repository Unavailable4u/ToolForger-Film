import React from "react";
import { theme } from "../config/theme";

export interface MarkProps {
  size: number;
  glow?: boolean;
}

export const Mark: React.FC<MarkProps> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    style={{
      display: "block",
      flexShrink: 0,
    }}
  >
    <path d="M31 16 23.5 29h-15L1 16 8.5 3h15z" fill={theme.ink} />
    <path d="M7 11h18v4c-4 0-6 2-6 4v2h3v3H10v-3h3v-2c0-2-2-4-6-4z" fill={theme.raised} />
    <path d="M9 8h14" stroke={theme.accent} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
