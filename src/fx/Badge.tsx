import React from "react";
import { alpha, fonts, theme } from "../config/theme";
import { clamp01, signature } from "../lib/ease";
export type BadgeTone = "accent" | "ok" | "bad" | "warn" | "info" | "mute";
export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  pulse?: number;
  reveal?: number;
  dot?: boolean;
  size?: number;
}
const COLORS: Record<BadgeTone, string> = {
  accent: theme.accent,
  ok: theme.ok,
  bad: theme.bad,
  warn: theme.warn,
  info: theme.info,
  mute: theme.ink3,
};
export function badgePulse(frame: number, period = 45): number {
  return 0.5 + 0.5 * Math.cos((Math.PI * 2 * frame) / Math.max(1, period));
}
export function badgeReveal(frame: number, startFrame: number, frames = 14): number {
  return signature(clamp01((frame - startFrame) / Math.max(1, frames)));
}
export const Badge: React.FC<BadgeProps> = ({ label, tone = "accent", pulse = 1, reveal = 1, dot = true, size = 22 }) => {
  const c = COLORS[tone];
  const fs = Math.max(20, size);
  const p = clamp01(pulse);
  const r = clamp01(reveal);
  if (r <= 0) return null;
  const dotSize = Math.round(fs * 0.42);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: fs * 0.5,
        height: fs * 1.9,
        padding: `0 ${fs * 0.75}px`,
        borderRadius: fs * 1.0,
        border: `1px solid ${alpha(c, 0.42)}`,
        background: tone === "mute" ? theme.sheet : alpha(c, 0.08),
        fontFamily: fonts.mono,
        fontWeight: 600,
        fontSize: fs,
        letterSpacing: "0.04em",
        color: tone === "mute" ? theme.ink3 : c,
        whiteSpace: "nowrap",
        clipPath: `inset(0 ${(1 - r) * 100}% 0 0 round ${fs}px)`,
        WebkitClipPath: `inset(0 ${(1 - r) * 100}% 0 0 round ${fs}px)`,
      }}
    >
      {dot ? (
        <span style={{ position: "relative", width: dotSize, height: dotSize, flex: "none" }}>
          <span
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: dotSize * (1.6 + 1.4 * p),
              height: dotSize * (1.6 + 1.4 * p),
              marginLeft: -(dotSize * (1.6 + 1.4 * p)) / 2,
              marginTop: -(dotSize * (1.6 + 1.4 * p)) / 2,
              borderRadius: "50%",
              background: alpha(c, 0.16 * (1 - 0.4 * p)),
            }}
          />
          <span
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: c,
              opacity: 0.75 + 0.25 * p,
            }}
          />
        </span>
      ) : null}
      <span>{label}</span>
    </div>
  );
};
