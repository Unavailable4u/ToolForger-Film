import type React from "react";
import type { CueAnchor } from "../scenes/types";

export interface InsertModule {
  overlay: React.FC<{ frame: number }>;
  cues: readonly CueAnchor[];
}
