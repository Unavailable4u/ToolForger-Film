import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DESK } from "../config/layout";
import { FPS, STAGE } from "../config/timeline";
import { act, evidenceEndTime } from "../data/select";
import { FontsReady } from "../lib/fonts";
import type { PartScript } from "../config/script/types";
import { theme } from "../config/theme";
import { ForgeDesk } from "../ui/ForgeDesk";

export const DEV_DESK_FRAMES = 300;

const forge = act("forge");
const firstCall = forge.calls[0];
const firstTool = forge.submissions[0]?.tool;

if (!firstCall) throw new Error("DevDesk needs the first recorded Forge call");
if (!firstTool) throw new Error("DevDesk needs the first recorded Forge tool");

function makeScript(anchorMode: boolean): PartScript {
  const duration = (DEV_DESK_FRAMES - 1) / FPS;
  const start = anchorMode ? evidenceEndTime() - duration : 0;
  return {
    pins: [
      { frame: 0, t: start },
      { frame: DEV_DESK_FRAMES - 1, t: start + duration },
    ],
    calls: anchorMode ? [] : [{ act: "forge", step: firstCall.step, frame: 180 }],
    dash: [
      { frame: 0, route: "registry", tool: firstTool },
      { frame: 90, route: "approvals" },
      { frame: 150, route: "version", tool: firstTool },
    ],
    markers: [
      { frame: 0, id: "type:prompt" },
      ...(anchorMode ? [{ frame: 190, id: "promote" }] : []),
    ],
  };
}

const SAMPLE_SCRIPT = makeScript(false);
const ANCHOR_SCRIPT = makeScript(true);

export interface DevDeskProps {
  anchorMode?: boolean;
}

export const DevDesk: React.FC<DevDeskProps> = ({ anchorMode = false }) => {
  const frame = useCurrentFrame();
  const script = anchorMode ? ANCHOR_SCRIPT : SAMPLE_SCRIPT;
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
          <ForgeDesk frame={frame} script={script} />
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};
