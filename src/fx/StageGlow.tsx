import React from "react";
import { useCurrentFrame } from "remotion";
import { STAGE } from "../config/timeline";
import { theme } from "../config/theme";
export interface StageGlowProps {
  opacity?: number;
}
export const StageGlow: React.FC<StageGlowProps> = ({ opacity = 1 }) => {
  const frame = useCurrentFrame();
  const x = STAGE.w * (0.5 + 0.12 * Math.sin((Math.PI * 2 * frame) / 600 + 0.4));
  const y = STAGE.h * (0.46 + 0.08 * Math.sin((Math.PI * 2 * frame) / 840 + 1.9));
  const a = 0.11 + 0.03 * Math.sin((Math.PI * 2 * frame) / 240);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
        background: `radial-gradient(ellipse 980px 620px at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(${theme.glowRgb},${a.toFixed(4)}), transparent 70%)`,
      }}
    />
  );
};
