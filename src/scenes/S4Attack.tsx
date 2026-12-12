import { PARTS } from "../config/timeline";
import { mergeParts } from "./merge";
import { S4a } from "./s4/S4a";
import { S4b } from "./s4/S4b";
import { S4c } from "./s4/S4c";
import { S4d } from "./s4/S4d";
import type { SceneModule } from "./types";

export const S4: SceneModule = mergeParts([
  { range: PARTS.S4a, module: S4a },
  { range: PARTS.S4b, module: S4b },
  { range: PARTS.S4c, module: S4c },
  { range: PARTS.S4d, module: S4d },
]);
