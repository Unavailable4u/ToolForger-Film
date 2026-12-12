import React from "react";
import { DASH, DASH_INNER, DASH_PARTS } from "../../config/layout";
import type { DashRoute } from "../../config/layout";
import { theme } from "../../config/theme";
import { DashHeader } from "./DashHeader";

export interface DashWindowProps {
  route: DashRoute;
  hoverIndex?: number;
  hoverAmount?: number;
  version: string;
  scrollY?: number;
  children?: React.ReactNode;
}

export const DashWindow: React.FC<DashWindowProps> = ({ route, hoverIndex, hoverAmount = 0, version, scrollY = 0, children }) => (
  <div
    data-anchor="dash:center"
    style={{
      position: "absolute",
      left: DASH.x,
      top: DASH.y,
      width: DASH.w,
      height: DASH.h,
      boxSizing: "border-box",
      borderRadius: 12,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      background: theme.paper,
      boxShadow: `0 0 0 1px ${theme.rule}, ${theme.panelShadow}`,
    }}
  >
    <DashHeader route={route} hoverIndex={hoverIndex} highlight={hoverAmount} version={version} />
    <div
      style={{
        flex: "none",
        width: DASH.w,
        height: DASH.h - DASH_PARTS.headerH - DASH_PARTS.hairlineH,
        boxSizing: "border-box",
        padding: DASH_PARTS.pad,
        background: theme.paper,
        backgroundImage: theme.appBackground,
        backgroundSize: theme.appBackgroundSize,
      }}
    >
      <div style={{ width: DASH_INNER.w, height: DASH_INNER.h, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${-scrollY}px)` }}>{children}</div>
      </div>
    </div>
  </div>
);
