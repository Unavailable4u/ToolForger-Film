import type React from "react";
import { Easing } from "remotion";
import { clamp01 } from "./ease";
export const RISE_FRAMES = 8;
export const RISE_PX = 14;
const riseEase = Easing.bezier(0.2, 0.7, 0.2, 1);
export function riseProgress(frame: number, startFrame: number, duration: number = RISE_FRAMES): number {
  if (!(duration > 0)) return frame >= startFrame ? 1 : 0;
  return riseEase(clamp01((frame - startFrame) / duration));
}
export function riseStyle(p: number, px: number = RISE_PX): React.CSSProperties {
  const v = clamp01(p);
  return v >= 1 ? {} : { opacity: v, transform: `translateY(${((1 - v) * px).toFixed(2)}px)` };
}
