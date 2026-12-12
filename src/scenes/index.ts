import { kf, type CameraKeyframe, type CursorWaypoint } from "../config/camera";
import { SCENE_ORDER, SCENES, type SceneKey } from "../config/timeline";
import { S0 } from "./S0Hook";
import { S1 } from "./S1Title";
import { S2 } from "./S2Work";
import { S3 } from "./S3Reuse";
import { S4 } from "./S4Attack";
import { S5 } from "./S5Session";
import { S6 } from "./S6Ledger";
import { S7 } from "./S7Measured";
import { S8 } from "./S8Architecture";
import { S9 } from "./S9Outro";
import { DESK_CLEAR, DESK_SHOWN, type CueAnchor, type DeskLook, type DeskReveal, type SceneModule } from "./types";

export const SCENE_MODULES: Record<SceneKey, SceneModule> = { S0, S1, S2, S3, S4, S5, S6, S7, S8, S9 };

export const FILM_CAMERA: readonly CameraKeyframe[] = [kf(0, "fullDesk"), ...SCENE_ORDER.flatMap((k) => SCENE_MODULES[k].camera)].sort(
  (a, b) => a.frame - b.frame,
);

export const FILM_CURSOR: readonly CursorWaypoint[] = SCENE_ORDER.flatMap((k) => SCENE_MODULES[k].cursor)
  .slice()
  .sort((a, b) => a.frame - b.frame);

export const FILM_CUES: readonly CueAnchor[] = SCENE_ORDER.flatMap((k) => SCENE_MODULES[k].cues)
  .slice()
  .sort((a, b) => a.frame - b.frame);

export function moduleAt(frame: number): SceneModule {
  for (const k of SCENE_ORDER) {
    const s = SCENES[k];
    if (frame >= s.start && frame <= s.end) return SCENE_MODULES[k];
  }
  return SCENE_MODULES.S9;
}

export function deskRevealAt(frame: number): DeskReveal {
  return moduleAt(frame).reveal?.(frame) ?? DESK_SHOWN;
}

export function deskLookAt(frame: number): DeskLook {
  return moduleAt(frame).look?.(frame) ?? DESK_CLEAR;
}
