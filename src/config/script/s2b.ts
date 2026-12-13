import { act, eventsFor, gateOutcome } from "../../data/select";
import type { GateId } from "../../data/types";
import type { PartScript } from "./types";

const RAIL_RUN_FRAMES = 24;
const VERSION_AT = 900;
const HOLD_AT = 1199;

const tool = act("forge").submissions[0]?.tool;
if (!tool) throw new Error("S2b requires the Act 1 submission");

const recorded = (t: number | null | undefined, what: string): number => {
  if (t === null || t === undefined) throw new Error(`S2b requires the recorded ${what}`);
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

const gates = [gate("G1", 945), gate("G2", 990), gate("G3", 1065), gate("G4", 1110)];

const verifyingAt = recorded(eventsFor(tool).find((event) => event.type === "forge.verifying")?.t, "verifying event");
const lastEndedAt = gates[gates.length - 1].endedAt;
const nextStartedAt = recorded(gateOutcome(tool, "G5").startedAt, "G5 start");

export const S2B_SCRIPT: PartScript = {
  pins: [
    { frame: VERSION_AT, t: verifyingAt },
    ...gates.flatMap(({ frame, startedAt, endedAt }) => [
      { frame: frame - RAIL_RUN_FRAMES, t: startedAt },
      { frame, t: endedAt },
    ]),
    { frame: HOLD_AT, t: (lastEndedAt + nextStartedAt) / 2 },
  ],
  calls: [],
  dash: [{ frame: VERSION_AT, route: "version", tool }],
  markers: gates.map(({ id, frame }) => ({ frame, id: `gate:${id}:passed` })),
};
