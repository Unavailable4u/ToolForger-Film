import type { PartScript } from "./types";

const ATTACKS_AT = 4080;
const BENCH_AT = 4170;

export const S7_SCRIPT: PartScript = {
  pins: [],
  calls: [],
  dash: [
    { frame: ATTACKS_AT, route: "attacks" },
    { frame: BENCH_AT, route: "bench" },
  ],
  markers: [],
};
