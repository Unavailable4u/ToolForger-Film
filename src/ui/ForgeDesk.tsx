import React from "react";
import { DASH, DESK, TERMINAL } from "../config/layout";
import { fonts, theme } from "../config/theme";

export interface ForgeDeskProps {
  frame: number;
}

const pane = (r: { x: number; y: number; w: number; h: number }): React.CSSProperties => ({
  position: "absolute",
  left: r.x,
  top: r.y,
  width: r.w,
  height: r.h,
  borderRadius: 14,
  border: `1px solid ${theme.rule2}`,
  boxShadow: theme.panelShadow,
  overflow: "hidden",
});

export const ForgeDesk: React.FC<ForgeDeskProps> = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: DESK.w, height: DESK.h, fontFamily: fonts.sans }}>
    <div style={{ ...pane(TERMINAL), background: theme.termBg }} />
    <div style={{ ...pane(DASH), background: theme.paper }} />
  </div>
);
