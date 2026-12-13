import { kf, type CameraKeyframe } from "../config/camera";
import type { FocusTarget } from "../config/focus";

export interface Pose {
  target: FocusTarget;
  padding: number;
  scaleBias: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
}

const pose = (target: FocusTarget, padding = 96, scaleBias = 1): Pose => ({
  target,
  padding,
  scaleBias,
  rotateX: 0,
  rotateY: 0,
  rotateZ: 0,
});

const TAIL_PADDING = 240;

export const HANDOFF: Readonly<Record<number, Pose>> = {
  600: pose("fullDesk"),
  900: pose("terminal"),
  1200: pose("terminalTail", TAIL_PADDING),
  1500: pose("fullDesk"),
  1860: pose("fullDesk"),
  2160: pose("terminalTail", TAIL_PADDING),
  2460: pose("terminalTail", TAIL_PADDING),
  2760: pose("terminalTail", TAIL_PADDING),
  3060: pose("fullDesk"),
  3660: pose("fullDesk"),
  4080: pose("dashboard"),
};

export function handoffPose(boundary: number): Pose {
  const p = HANDOFF[boundary];
  if (!p) throw new Error(`no handoff pose at frame ${boundary}; known boundaries: ${Object.keys(HANDOFF).join(", ")}`);
  return p;
}

export function entryKf(boundary: number): CameraKeyframe {
  const p = handoffPose(boundary);
  return kf(boundary, p.target, { padding: p.padding, scaleBias: p.scaleBias, rotateX: p.rotateX, rotateY: p.rotateY, rotateZ: p.rotateZ });
}

export function exitKf(boundary: number, lead = 30): CameraKeyframe {
  const p = handoffPose(boundary);
  return kf(boundary - lead, p.target, {
    ease: "signature",
    padding: p.padding,
    scaleBias: p.scaleBias,
    rotateX: p.rotateX,
    rotateY: p.rotateY,
    rotateZ: p.rotateZ,
  });
}
