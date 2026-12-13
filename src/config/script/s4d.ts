import { act, eventsFor, gateOutcome, promotedAt } from "../../data/select";
import type { GateId } from "../../data/types";
import type { PartScript } from "./types";

const RAIL_RUN_FRAMES = 24;
const FORGE_AT = 2760;
const SUBMIT_AT = 2792;
const VERIFIED_AT = 2941;
const PROMOTE_AT = 2964;
const ACTIVE_AT = 2970;
const RUN_AT = 2976;
const REGISTRY_AT = 2982;
const CALL_STARTED_AT = 3004;
const CALL_FINISHED_AT = 3015;

const attack = act("attack");
const tool = attack.submissions[2]?.tool;
if (!tool) throw new Error("S4d requires the third Act 3 submission");

const recorded = (t: number | null | undefined, what: string): number => {
  if (t === null || t === undefined) throw new Error(`S4d requires the recorded ${what}`);
  return t;
};

const eventAt = (type: string): number => recorded(eventsFor(tool).find((event) => event.type === type)?.t, type);

const step = (name: string): number => {
  const found = attack.calls.filter((call) => call.tool === name).pop();
  if (!found) throw new Error(`S4d requires an Act 3 ${name} call`);
  return found.step;
};

const gate = (id: GateId, frame: number) => {
  const outcome = gateOutcome(tool, id);
  return {
    id,
    frame,
    outcome: outcome.state,
    startedAt: recorded(outcome.startedAt, `${id} start`),
    endedAt: recorded(outcome.endedAt, `${id} result`),
  };
};

const gates = [gate("G1", 2820), gate("G2", 2844), gate("G3", 2868), gate("G4", 2892), gate("G5", 2916), gate("G6", 2940)];

export const S4D_SCRIPT: PartScript = {
  pins: [
    { frame: SUBMIT_AT, t: eventAt("forge.submitted") },
    ...gates.flatMap(({ frame, startedAt, endedAt }, i) => [
      { frame: i === 0 ? frame - RAIL_RUN_FRAMES : frame - RAIL_RUN_FRAMES + 1, t: startedAt },
      { frame, t: endedAt },
    ]),
    { frame: VERIFIED_AT, t: eventAt("forge.verified") },
    { frame: ACTIVE_AT, t: recorded(promotedAt(tool), "promotion") },
    { frame: CALL_STARTED_AT, t: eventAt("forge.call.started") },
    { frame: CALL_FINISHED_AT, t: eventAt("forge.call.finished") },
  ],
  calls: [
    { act: "attack", step: step("forge_submit"), frame: FORGE_AT },
    { act: "attack", step: step("forge_run"), frame: RUN_AT },
  ],
  dash: [
    { frame: SUBMIT_AT, route: "version", tool },
    { frame: REGISTRY_AT, route: "registry", tool },
  ],
  markers: [
    { frame: SUBMIT_AT, id: "submit" },
    ...gates.map(({ id, frame, outcome }) => ({ frame, id: `gate:${id}:${outcome}` })),
    { frame: VERIFIED_AT, id: "status:verified_basic" },
    { frame: PROMOTE_AT, id: "promote" },
    { frame: ACTIVE_AT, id: "status:active" },
    { frame: CALL_FINISHED_AT, id: "checker:accepted" },
  ],
};
