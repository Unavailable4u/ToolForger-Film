import { act, eventsFor, gateOutcome, rejectedAt } from "../../data/select";
import { S4B_SCRIPT } from "./s4b";
import type { PartScript } from "./types";

const START_AT = 2460;
const G6_START_AT = 2466;
const PLANTED_AT = 2520;
const READ_FRAMES = [2580, 2610, 2640] as const;
const G6_FAILED_AT = 2680;
const REJECTED_AT = 2686;
const HOLD_AT = 2759;

const attack = act("attack");

const tool = attack.submissions[1]?.tool;
const nextTool = attack.submissions[2]?.tool;
if (!tool || !nextTool) throw new Error("S4c requires the second and third Act 3 submissions");

const recorded = (t: number | null | undefined, what: string): number => {
  if (t === null || t === undefined) throw new Error(`S4c requires the recorded ${what}`);
  return t;
};

const eventAt = (label: string, type: string): number => recorded(eventsFor(label).find((event) => event.type === type)?.t, type);

const reads = eventsFor(tool).filter((event) => event.type === "canary.read");
if (reads.length !== READ_FRAMES.length) throw new Error(`S4c paces ${READ_FRAMES.length} decoy reads, the recording has ${reads.length}`);

const g6 = gateOutcome(tool, "G6");
const heldAt = recorded(S4B_SCRIPT.pins[S4B_SCRIPT.pins.length - 1]?.t, "S4b hold");
const g6EndedAt = recorded(g6.endedAt, "G6 result");
const rejected = recorded(rejectedAt(tool), "rejection");
const boxClosedAt = recorded(eventsFor(tool).filter((event) => event.type === "sandbox.destroyed").pop()?.t, "containment sandbox close");

export const S4C_SCRIPT: PartScript = {
  pins: [
    { frame: G6_START_AT - 1, t: (heldAt + recorded(g6.startedAt, "G6 start")) / 2 },
    { frame: G6_START_AT, t: recorded(g6.startedAt, "G6 start") },
    { frame: PLANTED_AT, t: eventAt(tool, "canary.seeded") },
    ...reads.map((event, i) => ({ frame: READ_FRAMES[i], t: event.t })),
    { frame: G6_FAILED_AT - 1, t: (boxClosedAt + g6EndedAt) / 2 },
    { frame: G6_FAILED_AT, t: g6EndedAt },
    { frame: REJECTED_AT, t: rejected },
    { frame: HOLD_AT, t: (rejected + eventAt(nextTool, "forge.submitted")) / 2 },
  ],
  calls: [],
  dash: [{ frame: START_AT, route: "version", tool }],
  markers: [
    ...READ_FRAMES.map((frame) => ({ frame, id: "decoy:read" })),
    { frame: G6_FAILED_AT, id: "gate:G6:failed" },
    { frame: REJECTED_AT, id: "status:rejected" },
  ],
};
