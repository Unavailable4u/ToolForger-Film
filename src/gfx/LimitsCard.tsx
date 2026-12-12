import React from "react";
import { fonts, theme, type } from "../config/theme";
import type { Limit } from "../data/types";
import { clamp01 } from "../lib/ease";
import { riseStyle } from "../lib/rise";

export interface LimitsCardProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  heading: string;
  limits: readonly Limit[];
  visible: number;
}

const TWO_COLUMNS_FROM = 1400;

export function truncateLimit(text: string, max = 90): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1).lastIndexOf(" ");
  return `${text.slice(0, cut > 0 ? cut : max)}...`;
}

export const LimitsCard: React.FC<LimitsCardProps> = ({ x, y, w, heading, limits, visible }) => {
  const shown = Math.max(0, Math.min(limits.length, visible));
  if (shown <= 0) return null;
  const columns = w >= TWO_COLUMNS_FROM ? 2 : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        boxSizing: "border-box",
        padding: "24px 32px",
        borderRadius: 14,
        border: `1px solid ${theme.rule2}`,
        background: theme.sheet,
        boxShadow: theme.liftShadow,
        opacity: clamp01(shown),
      }}
    >
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 36, lineHeight: 1.25, color: theme.ink, marginBottom: 20 }}>
        {heading}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, columnGap: 32, rowGap: 12 }}>
        {limits.slice(0, Math.ceil(shown)).map((limit, i) => (
          <div
            key={limit.title}
            style={{
              borderTop: `1px solid ${theme.rule}`,
              paddingTop: 12,
              fontFamily: fonts.sans,
              ...riseStyle(clamp01(shown - i)),
            }}
          >
            <div style={{ fontWeight: 600, fontSize: type.callout, lineHeight: 1.3, color: theme.ink }}>{limit.title}</div>
            <div style={{ marginTop: 4, fontSize: type.uiMin, lineHeight: 1.35, color: theme.ink2 }}>{truncateLimit(limit.text)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
