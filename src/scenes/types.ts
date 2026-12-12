import type React from "react";
import type { CameraKeyframe, CursorWaypoint } from "../config/camera";

export interface SceneOverlayProps {
  frame: number;
}

export type SceneOverlay = React.FC<SceneOverlayProps>;

export interface DeskReveal {
  mounted: boolean;
  opacity: number;
  dy: number;
}

export interface DeskLook {
  blurPx: number;
  dim: number;
}

export interface CueAnchor {
  cue: string;
  frame: number;
}

export interface SceneModule {
  overlay: SceneOverlay;
  camera: readonly CameraKeyframe[];
  cursor: readonly CursorWaypoint[];
  reveal?: (frame: number) => DeskReveal;
  look?: (frame: number) => DeskLook;
  cues: readonly CueAnchor[];
}

export const DESK_SHOWN: DeskReveal = { mounted: true, opacity: 1, dy: 0 };
export const DESK_HIDDEN: DeskReveal = { mounted: false, opacity: 0, dy: 0 };
export const DESK_CLEAR: DeskLook = { blurPx: 0, dim: 0 };

export const NO_OVERLAY: SceneOverlay = () => null;

export function emptyScene(overrides: Partial<SceneModule> = {}): SceneModule {
  return { overlay: NO_OVERLAY, camera: [], cursor: [], cues: [], ...overrides };
}
