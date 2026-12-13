import type { PartScript } from "./types";

export const S2A_SCRIPT: PartScript = {
  pins: [{ frame: 840, t: 0 }],
  calls: [
    { act: "forge", step: 1, frame: 690 },
    { act: "forge", step: 2, frame: 750 },
  ],
  dash: [{ frame: 600, route: "registry" }],
  markers: [
    { frame: 615, id: "type:prompt" },
    { frame: 840, id: "submit" },
  ],
};
