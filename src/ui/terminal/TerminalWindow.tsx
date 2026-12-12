import React from "react";
import { TERMINAL, TERMINAL_PARTS } from "../../config/layout";
import { alpha, fonts, theme } from "../../config/theme";

export interface TerminalWindowProps {
  title: string;
  badge?: string;
  children?: React.ReactNode;
}

const BORDER = 1;
const BODY_H = TERMINAL.h - 2 * BORDER - TERMINAL_PARTS.titleH;
const VIEW_W = TERMINAL.w - 2 * BORDER - 2 * TERMINAL_PARTS.pad;
const VIEW_H = BODY_H - 2 * TERMINAL_PARTS.pad;

export const TERMINAL_VIEW = {
  w: VIEW_W,
  h: VIEW_H,
  rows: Math.floor(VIEW_H / TERMINAL_PARTS.lineH),
} as const;

const dot: React.CSSProperties = {
  width: 10,
  height: 10,
  borderRadius: 5,
  background: theme.rule2,
  flex: "none",
};

export const TerminalWindow: React.FC<TerminalWindowProps> = ({ title, badge, children }) => (
  <div
    data-anchor="terminal:center"
    style={{
      position: "relative",
      boxSizing: "border-box",
      width: TERMINAL.w,
      height: TERMINAL.h,
      background: theme.termBg,
      border: `${BORDER}px solid ${theme.rule2}`,
      borderRadius: 12,
      boxShadow: theme.panelShadow,
      overflow: "hidden",
      fontFamily: fonts.mono,
    }}
  >
    <div
      style={{
        boxSizing: "border-box",
        height: TERMINAL_PARTS.titleH,
        display: "flex",
        alignItems: "center",
        gap: 7,
        padding: "0 14px",
        background: theme.raised,
        borderBottom: `1px solid ${theme.rule}`,
      }}
    >
      <span style={dot} />
      <span style={dot} />
      <span style={dot} />
      <div
        style={{
          flex: 1,
          minWidth: 0,
          marginLeft: 8,
          fontSize: 13,
          color: theme.ink3,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {title}
      </div>
      {badge ? (
        <div
          style={{
            flex: "none",
            padding: "2px 8px",
            borderRadius: 999,
            background: theme.warnWash,
            border: `1px solid ${alpha(theme.warn, 0.6)}`,
            color: theme.warn,
            fontSize: 11,
            lineHeight: "14px",
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          {badge}
        </div>
      ) : null}
    </div>
    <div style={{ boxSizing: "border-box", position: "relative", width: "100%", height: BODY_H, padding: TERMINAL_PARTS.pad }}>
      <div style={{ position: "relative", width: "100%", height: "100%" }}>{children}</div>
    </div>
  </div>
);
