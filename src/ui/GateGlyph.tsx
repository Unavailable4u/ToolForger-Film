import React from "react";
import { theme } from "../config/theme";
import type { GateId } from "../data/types";

export interface GateGlyphProps {
  gate: GateId;
  size: number;
  color?: string;
}

const PATHS: Record<GateId, readonly string[]> = {
  G1: ["M11 21H5V3h9l4 4v3", "M14 3v4h4", "M12 15.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0", "M18 18l3 3"],
  G2: ["M8 4h8v8H8z", "M4 12h8v8H4z", "M12 12h8v8h-8z"],
  G3: ["M7 4H3v16h4", "M17 4h4v16h-4", "M7.5 12.5l3 3 6-7"],
  G4: ["M2 12l2.5-4 3 8 2.5-4h4", "M11.5 9.5L14 12l-2.5 2.5", "M16 5h6v14h-6z"],
  G5: ["M4 6l6 6-6 6", "M20 6l-6 6 6 6"],
  G6: ["M4 4h16v16H4z", "M4 10h5", "M15 10h5", "M9 8h6v6H9z"],
  G7: ["M10 12V9.5C10 8 9 7.5 9 6a3 3 0 0 1 6 0c0 1.5-1 2-1 3.5V12", "M5 12h14v5H5z", "M4 21h16"],
};

export const GateGlyph: React.FC<GateGlyphProps> = ({ gate, size, color = theme.ink }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: "block", flexShrink: 0 }}
  >
    {PATHS[gate].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);
