import { act, eventsFor, gateOutcome, promotedAt } from "../../data/select";
import type { PartScript } from "./types";

const RAIL_RUN_FRAMES = 24;
const SKIP_AT = 1200;
const CONTAINED_AT = 1290;
const VERIFIED_AT = 1320;
const PROMOTE_AT = 1374;
const ACTIVE_AT = 1380;
const REGISTRY_AT = 1410;
const CALL_AT = 1410;
const CALL_STARTED_AT = 1440;
const CALL_FINISHED_AT = 1458;
const CHECKER_AT = 1470;

const tool = act("forge").submissions[0]?.tool;
if (!tool) throw new Error("S2c requires the Act 1 submission");

const recorded = (t: number | null | undefined, what: string): number => {
  if (t === null || t === undefined) throw new Error(`S2c requires the recorded ${what}`);
  return t;
};

const eventAt = (type: string): number => recorded(eventsFor(tool).find((event) => event.type === type)?.t, type);

const run = act("forge").calls.find((call) => call.tool === "forge_run");
if (!run) throw new Error("S2c requires the Act 1 forge_run call");

const skipped = gateOutcome(tool, "G5");
const contained = gateOutcome(tool, "G6");

export const S2C_SCRIPT: PartScript = {
  pins: [
    { frame: SKIP_AT, t: recorded(skipped.endedAt, "G5 result") },
    { frame: CONTAINED_AT - RAIL_RUN_FRAMES, t: recorded(contained.startedAt, "G6 start") },
    { frame: CONTAINED_AT, t: recorded(contained.endedAt, "G6 result") },
    { frame: VERIFIED_AT, t: eventAt("forge.verified") },
    { frame: ACTIVE_AT, t: recorded(promotedAt(tool), "promotion") },
    { frame: CALL_STARTED_AT, t: eventAt("forge.call.started") },
    { frame: CALL_FINISHED_AT, t: eventAt("forge.call.finished") },
  ],
  calls: [{ act: "forge", step: run.step, frame: CALL_AT }],
  dash: [{ frame: REGISTRY_AT, route: "registry", tool }],
  markers: [
    { frame: SKIP_AT, id: "gate:G5:skipped" },
    { frame: CONTAINED_AT, id: "gate:G6:passed" },
    { frame: VERIFIED_AT, id: "status:verified_basic" },
    { frame: PROMOTE_AT, id: "promote" },
    { frame: ACTIVE_AT, id: "status:active" },
    { frame: CHECKER_AT, id: "checker:accepted" },
  ],
};
