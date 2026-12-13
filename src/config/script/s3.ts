import { act, eventsOf } from "../../data/select";
import type { PartScript } from "./types";

const PROMPT_AT = 1500;
const FIND_AT = 1546;
const FOUND_AT = 1563;
const RUN_AT = 1620;
const CALL_STARTED_AT = 1640;
const CALL_FINISHED_AT = 1690;
const CHECKER_AT = 1700;

const reuse = act("reuse");

const step = (tool: string): number => {
  const call = reuse.calls.find((item) => item.tool === tool);
  if (!call) throw new Error(`S3 requires the Act 2 ${tool} call`);
  return call.step;
};

const event = (type: string) => {
  const found = eventsOf("reuse").find((item) => item.type === type);
  if (!found) throw new Error(`S3 requires the recorded ${type}`);
  return found;
};

const started = event("forge.call.started");
const finished = event("forge.call.finished");

export const S3_SCRIPT: PartScript = {
  pins: [
    { frame: CALL_STARTED_AT, t: started.t },
    { frame: CALL_FINISHED_AT, t: finished.t },
  ],
  calls: [
    { act: "reuse", step: step("forge_find"), frame: FIND_AT },
    { act: "reuse", step: step("forge_run"), frame: RUN_AT },
  ],
  dash: [{ frame: PROMPT_AT, route: "registry", tool: started.tool }],
  markers: [
    { frame: PROMPT_AT, id: "type:prompt" },
    { frame: FOUND_AT, id: "reuse:found" },
    { frame: CHECKER_AT, id: "checker:accepted" },
  ],
};
