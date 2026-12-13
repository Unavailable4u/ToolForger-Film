import React from "react";
import { theme } from "../../config/theme";
import { STAGE } from "../../config/timeline";

export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const FULL_STAGE: CropRect = { x: 0, y: 0, w: STAGE.w, h: STAGE.h };

export interface ViewportProps {
  x: number;
  y: number;
  w: number;
  crop?: CropRect;
  frame?: boolean;
  children?: React.ReactNode;
}

export const Viewport: React.FC<ViewportProps> = ({ x, y, w, crop = FULL_STAGE, frame = true, children }) => {
  const scale = w / crop.w;
  const radius = frame ? 18 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: crop.h * scale,
        borderRadius: radius,
        boxShadow: frame ? theme.liftShadow : undefined,
      }}
    >
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: `inset(0 round ${radius}px)`, filter: "opacity(1)" }}>
        <div
          style={{
            position: "absolute",
            left: -crop.x * scale,
            top: -crop.y * scale,
            width: STAGE.w,
            height: STAGE.h,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        >
          {children}
        </div>
      </div>
      {frame ? (
        <div
          style={{ position: "absolute", inset: 0, boxSizing: "border-box", border: `2px solid ${theme.rule2}`, borderRadius: radius }}
        />
      ) : null}
    </div>
  );
};
