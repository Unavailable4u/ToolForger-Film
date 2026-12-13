import { act, eventsFor, gateOutcome } from "../../data/select";
import type { GateId } from "../../data/types";
import { S4A_SCRIPT } from "./s4a";
import type { PartScript } from "./types";

const RAIL_RUN_FRAMES = 24;
const START_AT = 2160;
const SUBMIT_AT = 2190;
const G5_SKIPPED_AT = 2400;
const HOLD_AT = 2459;

const attack = act("attack");

const call = attack.calls.filter((item) => item.tool === "forge_submit")[1];
if (!call) throw new Error("S4b requires the second Act 3 forge_submit call");

const tool = attack.submissions[1]?.tool;
if (!tool) throw new Error("S4b requires the second Act 3 submission");

const recorded = (t: number | null | undefined, what: string): number => {
  if (t === null || t === undefined) throw new Error(`S4b requires the recorded ${what}`);
  return t;
};

const gate = (id: GateId, frame: number) => {
  const outcome = gateOutcome(tool, id);
  return {
    id,
    frame,
    startedAt: recorded(outcome.startedAt, `${id} start`),
    endedAt: recorded(outcome.endedAt, `${id} result`),
  };
};

const gates = [gate("G1", 2220), gate("G2", 2265), gate("G3", 2325), gate("G4", 2370)];
const g4EndedAt = gates[gates.length - 1].endedAt;

const eventAt = (type: string): number => recorded(eventsFor(tool).find((event) => event.type === type)?.t, type);

const heldAt = recorded(S4A_SCRIPT.pins[S4A_SCRIPT.pins.length - 1]?.t, "S4a hold");
const g5StartedAt = recorded(gateOutcome(tool, "G5").startedAt, "G5 start");
const g5EndedAt = recorded(gateOutcome(tool, "G5").endedAt, "G5 result");
const g6StartedAt = recorded(gateOutcome(tool, "G6").startedAt, "G6 start");

export const S4B_SCRIPT: PartScript = {
  pins: [
    { frame: SUBMIT_AT - 1, t: (heldAt + eventAt("forge.submitted")) / 2 },
    { frame: SUBMIT_AT, t: eventAt("forge.verifying") },
    ...gates.flatMap(({ frame, startedAt, endedAt }) => [
      { frame: frame - RAIL_RUN_FRAMES, t: startedAt },
      { frame, t: endedAt },
    ]),
    { frame: G5_SKIPPED_AT - 1, t: (g4EndedAt + g5StartedAt) / 2 },
    { frame: G5_SKIPPED_AT, t: g5EndedAt },
    { frame: HOLD_AT, t: (g5EndedAt + g6StartedAt) / 2 },
  ],
  calls: [{ act: "attack", step: call.step, frame: START_AT }],
  dash: [{ frame: SUBMIT_AT, route: "version", tool }],
  markers: [
    { frame: SUBMIT_AT, id: "submit" },
    ...gates.map(({ id, frame }) => ({ frame, id: `gate:${id}:passed` })),
    { frame: G5_SKIPPED_AT, id: "gate:G5:skipped" },
  ],
};
