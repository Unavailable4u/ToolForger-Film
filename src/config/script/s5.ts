import { act, eventsFor, gateOutcome, promotedAt, sessionEvents } from "../../data/select";
import type { GateId, LedgerEvent } from "../../data/types";
import type { PartScript } from "./types";

const PROMPT_AT = 3060;
const FIND_AT = 3069;
const FORGE_AT = 3081;
const SUBMIT_AT = 3108;
const VERIFIED_AT = 3187;
const PROMOTE_AT = 3210;
const ACTIVE_AT = 3216;
const NEW_AT = 3222;
const BOX_AT = 3244;
const SESSIONS_AT = 3243;
const OPENED_AT = 3258;
const DEAL_AT = 3288;
const HIT_AT = 3318;
const SECOND_AT = 3354;
const REWIND_CALL_AT = 3420;
const REWIND_AT = 3456;
const STAND_AT = 3480;
const STOOD_AT = 3510;
const CLOSE_AT = 3540;
const CLOSED_AT = 3576;
const CHECKER_AT = 3594;

const software = act("software");
const tool = software.submissions[0]?.tool;
if (!tool) throw new Error("S5 requires the Act 4 submission");

const recorded = (t: number | null | undefined, what: string): number => {
  if (t === null || t === undefined) throw new Error(`S5 requires the recorded ${what}`);
  return t;
};

const eventAt = (type: string): number => recorded(eventsFor(tool).find((event) => event.type === type)?.t, type);

const session = (type: string, index = 0): LedgerEvent => {
  const found = sessionEvents().filter((event) => event.tool === tool && event.type === type)[index];
  if (!found) throw new Error(`S5 requires recorded ${type} number ${index + 1}`);
  return found;
};

const call = (name: string, index = 0): number => {
  const found = software.calls.filter((item) => item.tool === name)[index];
  if (!found) throw new Error(`S5 requires Act 4 ${name} call number ${index + 1}`);
  return found.step;
};

const gate = (id: GateId, frame: number) => {
  const outcome = gateOutcome(tool, id);
  return { id, frame, outcome: outcome.state, endedAt: recorded(outcome.endedAt, `${id} result`) };
};

const gates = [gate("G1", 3132), gate("G2", 3141), gate("G3", 3152), gate("G4", 3163), gate("G5", 3172), gate("G6", 3183)];

export const S5_SCRIPT: PartScript = {
  pins: [
    { frame: SUBMIT_AT, t: eventAt("forge.submitted") },
    ...gates.map(({ frame, endedAt }) => ({ frame, t: endedAt })),
    { frame: VERIFIED_AT, t: eventAt("forge.verified") },
    { frame: ACTIVE_AT, t: recorded(promotedAt(tool), "promotion") },
    { frame: BOX_AT, t: eventAt("forge.call.started") },
    { frame: OPENED_AT, t: session("forge.session.opened").t },
    { frame: DEAL_AT, t: session("forge.session.step", 0).t },
    { frame: SECOND_AT, t: session("forge.session.step", 1).t },
    { frame: REWIND_AT, t: session("forge.session.rewound").t },
    { frame: STOOD_AT, t: session("forge.session.step", 2).t },
    { frame: CLOSED_AT, t: session("forge.session.closed").t },
  ],
  calls: [
    { act: "software", step: call("forge_find"), frame: FIND_AT },
    { act: "software", step: call("forge_submit"), frame: FORGE_AT },
    { act: "software", step: call("forge_run", 0), frame: NEW_AT },
    { act: "software", step: call("forge_run", 1), frame: HIT_AT },
    { act: "software", step: call("forge_session_rewind"), frame: REWIND_CALL_AT },
    { act: "software", step: call("forge_run", 2), frame: STAND_AT },
    { act: "software", step: call("forge_session_close"), frame: CLOSE_AT },
  ],
  dash: [
    { frame: SUBMIT_AT, route: "version", tool },
    { frame: SESSIONS_AT, route: "sessions", tool },
  ],
  markers: [
    { frame: PROMPT_AT, id: "type:prompt" },
    { frame: SUBMIT_AT, id: "submit" },
    ...gates.map(({ id, frame, outcome }) => ({ frame, id: `gate:${id}:${outcome}` })),
    { frame: VERIFIED_AT, id: "status:verified_basic" },
    { frame: PROMOTE_AT, id: "promote" },
    { frame: ACTIVE_AT, id: "status:active" },
    { frame: REWIND_AT, id: "rewind" },
    { frame: CHECKER_AT, id: "checker:accepted" },
  ],
};
