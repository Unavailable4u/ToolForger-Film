import { PARTS } from "../config/timeline";
import { mergeParts } from "./merge";
import { S2a } from "./s2/S2a";
import { S2b } from "./s2/S2b";
import { S2c } from "./s2/S2c";
import type { SceneModule } from "./types";

export const S2: SceneModule = mergeParts([
  { range: PARTS.S2a, module: S2a },
  { range: PARTS.S2b, module: S2b },
  { range: PARTS.S2c, module: S2c },
]);
