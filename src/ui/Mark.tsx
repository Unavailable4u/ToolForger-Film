import React from "react";
import { alpha, theme } from "../config/theme";

export interface MarkProps {
  size: number;
  glow?: boolean;
}

export const Mark: React.FC<MarkProps> = ({ size, glow }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    style={{
      display: "block",
      flexShrink: 0,
      overflow: "visible",
      filter: glow ? `drop-shadow(0 0 ${size * 0.22}px ${alpha(theme.accent, 0.6)})` : undefined,
    }}
  >
    <rect width="32" height="32" rx="7" fill={theme.accent} />
    <path d="M11 11h10v10H11z" stroke={theme.paper} strokeWidth="2" />
    <path d="M16 8l8 8-8 8-8-8z" stroke={theme.paper} strokeWidth="1.8" />
    <circle cx="16" cy="16" r="2.6" fill={theme.paper} />
  </svg>
);
