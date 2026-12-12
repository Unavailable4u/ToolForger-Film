import React from "react";
import type { SceneRange } from "../config/timeline";
import { DESK_CLEAR, DESK_SHOWN, type SceneModule } from "./types";

export interface Part {
  range: SceneRange;
  module: SceneModule;
}

export function mergeParts(parts: readonly Part[]): SceneModule {
  const at = (frame: number): SceneModule | null => {
    for (const p of parts) if (frame >= p.range.start && frame <= p.range.end) return p.module;
    return null;
  };
  const Overlay: SceneModule["overlay"] = ({ frame }) => {
    for (const p of parts) {
      if (frame >= p.range.start && frame <= p.range.end) {
        const O = p.module.overlay;
        return React.createElement(O, { frame });
      }
    }
    return null;
  };
  return {
    overlay: Overlay,
    camera: parts
      .flatMap((p) => p.module.camera)
      .slice()
      .sort((a, b) => a.frame - b.frame),
    cursor: parts
      .flatMap((p) => p.module.cursor)
      .slice()
      .sort((a, b) => a.frame - b.frame),
    reveal: (frame) => at(frame)?.reveal?.(frame) ?? DESK_SHOWN,
    look: (frame) => at(frame)?.look?.(frame) ?? DESK_CLEAR,
    cues: parts
      .flatMap((p) => p.module.cues)
      .slice()
      .sort((a, b) => a.frame - b.frame),
  };
}
