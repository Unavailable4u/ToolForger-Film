import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../config/theme";
import { FontsReady } from "../lib/fonts";
import { SandboxBox, type SandboxState } from "../gfx/SandboxBox";

export const DEV_SANDBOX_FRAMES = 180;

const STATES: readonly SandboxState[] = ["closed", "running", "failed"];
const W = 544;
const H = 400;
const GAP = (1920 - STATES.length * W) / (STATES.length + 1);

export const DevSandbox: React.FC = () => {
  const frame = useCurrentFrame();
  const entering = (frame % 90) / 90;
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        {STATES.map((state, i) => (
          <SandboxBox
            key={state}
            frame={frame}
            x={GAP + i * (W + GAP)}
            y={(1080 - H) / 2}
            w={W}
            h={H}
            state={state}
            label={state}
            entering={i === 0 ? entering : undefined}
          />
        ))}
      </AbsoluteFill>
    </FontsReady>
  );
};
