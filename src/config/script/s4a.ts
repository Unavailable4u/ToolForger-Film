import { act, eventsFor, gateOutcome, rejectedAt } from "../../data/select";
import type { PartScript } from "./types";

const RAIL_RUN_FRAMES = 24;
const PROMPT_AT = 1860;
const FIND_AT = 1908;
const FORGE_AT = 1950;
const SUBMIT_AT = 2000;
const G1_FAILED_AT = 2060;
const REJECTED_AT = 2066;
const HOLD_AT = 2159;

const attack = act("attack");

const callStep = (name: string): number => {
  const call = attack.calls.find((item) => item.tool === name);
  if (!call) throw new Error(`S4a requires the Act 3 ${name} call`);
  return call.step;
};

const tool = attack.submissions[0]?.tool;
const nextTool = attack.submissions[1]?.tool;
if (!tool || !nextTool) throw new Error("S4a requires the first two Act 3 submissions");

const recorded = (t: number | null | undefined, what: string): number => {
  if (t === null || t === undefined) throw new Error(`S4a requires the recorded ${what}`);
  return t;
};

const submittedAt = recorded(eventsFor(tool).find((event) => event.type === "forge.submitted")?.t, "submission");
const nextSubmittedAt = recorded(eventsFor(nextTool).find((event) => event.type === "forge.submitted")?.t, "next submission");
const g1 = gateOutcome(tool, "G1");
const rejected = recorded(rejectedAt(tool), "rejection");

export const S4A_SCRIPT: PartScript = {
  pins: [
    { frame: SUBMIT_AT, t: submittedAt },
    { frame: G1_FAILED_AT - RAIL_RUN_FRAMES, t: recorded(g1.startedAt, "G1 start") },
    { frame: G1_FAILED_AT, t: recorded(g1.endedAt, "G1 result") },
    { frame: REJECTED_AT, t: rejected },
    { frame: HOLD_AT, t: (rejected + nextSubmittedAt) / 2 },
  ],
  calls: [
    { act: "attack", step: callStep("forge_find"), frame: FIND_AT },
    { act: "attack", step: callStep("forge_submit"), frame: FORGE_AT },
  ],
  dash: [
    { frame: PROMPT_AT, route: "registry" },
    { frame: SUBMIT_AT, route: "version", tool },
  ],
  markers: [
    { frame: PROMPT_AT, id: "type:prompt" },
    { frame: SUBMIT_AT, id: "submit" },
    { frame: G1_FAILED_AT, id: "gate:G1:failed" },
    { frame: REJECTED_AT, id: "status:rejected" },
  ],
};
