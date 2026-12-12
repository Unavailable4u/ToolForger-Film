import React from "react";
import { DASH_NAV, DASH_PARTS } from "../../config/layout";
import type { DashRoute } from "../../config/layout";
import { alpha, fonts, theme } from "../../config/theme";
import { clamp01 } from "../../lib/ease";
import { Wordmark } from "../Wordmark";

export interface DashHeaderProps {
  route: DashRoute;
  highlight?: number;
  hoverIndex?: number;
  version: string;
}

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = channels(a);
  const [br, bg, bb] = channels(b);
  const m = (x: number, y: number): number => Math.round(x + (y - x) * t);
  return `rgb(${m(ar, br)},${m(ag, bg)},${m(ab, bb)})`;
}

const RULE_GRADIENT = `linear-gradient(90deg, ${theme.accent}, ${theme.accent2} 60%, transparent 100%)`;

export const DashHeader: React.FC<DashHeaderProps> = ({ route, highlight = 0, hoverIndex, version }) => {
  const hover = clamp01(highlight);
  return (
    <div style={{ flex: "none", height: DASH_PARTS.headerH + DASH_PARTS.hairlineH }}>
      <div
        style={{
          height: DASH_PARTS.headerH,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `0 ${DASH_PARTS.pad}px`,
          background: theme.raised,
          fontFamily: fonts.sans,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", alignSelf: "stretch", gap: 24 }}>
          <Wordmark size={18} mark />
          <div style={{ display: "flex", alignItems: "stretch", alignSelf: "stretch", gap: 6 }}>
            {DASH_NAV.map((item, i) => {
              const active = item.route === route;
              const h = i === hoverIndex ? hover : 0;
              return (
                <div
                  key={item.route}
                  data-anchor={`nav:${item.route}`}
                  style={{ position: "relative", display: "flex", alignItems: "center", whiteSpace: "nowrap" }}
                >
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: 4,
                      fontSize: 13,
                      fontWeight: 500,
                      color: active ? theme.ink : mixHex(theme.ink3, theme.ink, h),
                      background: alpha(theme.accent, 0.08 * h),
                    }}
                  >
                    {item.label}
                  </span>
                  {active ? (
                    <div
                      style={{
                        position: "absolute",
                        left: 8,
                        right: 8,
                        bottom: 0,
                        height: 2,
                        borderRadius: 1,
                        background: RULE_GRADIENT,
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 28,
              height: 28,
              boxSizing: "border-box",
              border: `1px solid ${theme.rule}`,
              borderRadius: 6,
              color: theme.ink3,
            }}
          >
            <svg width={16} height={16} viewBox="0 0 16 16" style={{ display: "block" }}>
              <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M8 1v3M8 12v3M1 8h3M12 8h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>
          <span style={{ fontFamily: fonts.mono, fontSize: 12, color: theme.ink3, whiteSpace: "nowrap" }}>{`v${version}`}</span>
        </div>
      </div>
      <div style={{ height: DASH_PARTS.hairlineH, background: RULE_GRADIENT, opacity: 0.7 }} />
    </div>
  );
};
