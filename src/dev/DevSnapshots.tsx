import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../config/theme";
import { sessionEvents } from "../data/select";
import { SNAPSHOT_TIMELINE_H, SnapshotTimeline, type SnapshotRewind, type SnapshotStep } from "../gfx/SnapshotTimeline";
import { FontsReady } from "../lib/fonts";

export const DEV_SNAPSHOTS_FRAMES = 180;

const STEP_FRAMES = [15, 40, 90] as const;
const REWIND_AT = 60;
const CLOSE_AT = 105;

function sessionModel(): { steps: SnapshotStep[]; rewind: SnapshotRewind } {
  const steps: SnapshotStep[] = [];
  let rewind: SnapshotRewind | null = null;
  for (const e of sessionEvents()) {
    if (e.type === "forge.session.step") {
      const i = steps.length;
      const kb = Math.round(Number(e.facts.snapshot_bytes) / 1024);
      steps.push({ at: STEP_FRAMES[i] ?? STEP_FRAMES[STEP_FRAMES.length - 1], name: String(e.facts.step), label: `${kb} KB` });
    } else if (e.type === "forge.session.rewound" && !rewind) {
      const fromStep = String(e.facts.from_step);
      const toStep = String(e.facts.to_step);
      const from = steps.map((s) => s.name).lastIndexOf(fromStep);
      const to = steps.map((s) => s.name).lastIndexOf(toStep);
      rewind = { from, to, at: REWIND_AT };
    }
  }
  if (!rewind) throw new Error("the session evidence has no rewind");
  return { steps, rewind };
}

export const DevSnapshots: React.FC = () => {
  const frame = useCurrentFrame();
  const { steps, rewind } = sessionModel();
  const w = 1500;
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <SnapshotTimeline
          frame={frame}
          x={(1920 - w) / 2}
          y={(1080 - SNAPSHOT_TIMELINE_H) / 2}
          w={w}
          steps={steps}
          rewind={rewind}
          closeAt={CLOSE_AT}
        />
      </AbsoluteFill>
    </FontsReady>
  );
};
