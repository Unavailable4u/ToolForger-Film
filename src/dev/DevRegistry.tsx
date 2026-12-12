import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DESK, type DashRoute } from "../config/layout";
import { STAGE } from "../config/timeline";
import { evidence, evidenceEndTime, registryAt } from "../data/select";
import { fonts, theme } from "../config/theme";
import { FontsReady } from "../lib/fonts";
import { ApprovalsPage } from "../ui/pages/ApprovalsPage";
import { RegistryPage } from "../ui/pages/RegistryPage";
import { ToolPage } from "../ui/pages/ToolPage";
import { DashWindow } from "../ui/dash/DashWindow";

export const DEV_REGISTRY_FRAMES = 120;

const ROWS = registryAt(evidenceEndTime());

export const DevRegistry: React.FC = () => {
  const frame = useCurrentFrame();
  const step = Math.min(2, Math.floor(frame / 40));
  const route: DashRoute = step === 0 ? "registry" : step === 1 ? "version" : "approvals";
  if (ROWS.length === 0) throw new Error("DevRegistry needs recorded tool submissions");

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
            fontFamily: fonts.sans,
          }}
        >
          <DashWindow route={route} version={evidence.meta.toolforgeVersion}>
            {route === "registry" ? (
              <RegistryPage rows={ROWS} selected={ROWS[0].name} />
            ) : route === "version" ? (
              <ToolPage model={ROWS[0]} />
            ) : (
              <ApprovalsPage rows={[]} emptyText="No approval requests." />
            )}
          </DashWindow>
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};
