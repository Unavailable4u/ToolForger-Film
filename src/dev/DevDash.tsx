import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DASH_INNER, DASH_NAV, DASH_ROUTES, DESK } from "../config/layout";
import type { DashRoute } from "../config/layout";
import { STAGE } from "../config/timeline";
import { fonts, hatch, theme } from "../config/theme";
import { evidence } from "../data/select";
import { FontsReady } from "../lib/fonts";
import { DashWindow } from "../ui/dash/DashWindow";
import type { LiveRow } from "../ui/pages/LivePage";
import { LivePage } from "../ui/pages/LivePage";
import { NotFoundPage } from "../ui/pages/NotFoundPage";

export const DEV_DASH_FRAMES = 120;

const ROUTE_FRAMES = 15;

const LIVE_ROWS: readonly LiveRow[] = evidence.events
  .slice(0, 16)
  .map((e) => ({ time: `${e.t.toFixed(1)} s`, kind: e.ledger, subject: `${e.type} · ${e.tool}` }))
  .reverse();

const Placeholder: React.FC<{ route: DashRoute }> = ({ route }) => (
  <div
    style={{
      width: DASH_INNER.w,
      height: DASH_INNER.h,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      border: `1px dashed ${theme.rule2}`,
      borderRadius: 10,
      backgroundImage: hatch(theme.ink3, 0.12),
      fontFamily: fonts.mono,
      fontSize: 20,
      color: theme.ink2,
    }}
  >
    {`placeholder body · ${route}`}
  </div>
);

export const DevDash: React.FC = () => {
  const frame = useCurrentFrame();
  const index = Math.min(DASH_ROUTES.length - 1, Math.floor(frame / ROUTE_FRAMES));
  const route = DASH_ROUTES[index];
  const local = frame - index * ROUTE_FRAMES;
  const hoverIndex = (index + 1) % DASH_NAV.length;
  const hoverAmount = 1 - local / (ROUTE_FRAMES - 1);

  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: DESK.w,
            height: DESK.h,
            transform: `scale(${STAGE.w / DESK.w})`,
            transformOrigin: "0 0",
          }}
        >
          <DashWindow route={route} hoverIndex={hoverIndex} hoverAmount={hoverAmount} version={evidence.meta.toolforgeVersion}>
            {route === "live" ? <LivePage rows={LIVE_ROWS} /> : route === "attacks" ? <NotFoundPage route={route} /> : <Placeholder route={route} />}
          </DashWindow>
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};
