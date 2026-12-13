import type { PartScript } from "./types";

const LIVE_AT = 3672;

export const S6_SCRIPT: PartScript = {
  pins: [],
  calls: [],
  dash: [{ frame: LIVE_AT, route: "live" }],
  markers: [],
};
