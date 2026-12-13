import type { PartScript } from "../config/script/types";
import { globalCopy } from "../config/copy/global";
import { FPS } from "../config/timeline";
import { act, eventsFor, eventsOf, gateOutcome } from "../data/select";
import type { ActId, AgentCall, LedgerEvent } from "../data/types";
import { frameOf } from "./clock";
import { formatAgent, formatCall, formatEvent, formatNote, formatPackage, formatPrompt, promptBody } from "../ui/terminal/format";
import type { TermLine } from "../ui/terminal/types";

interface CachedCall {
  call: AgentCall;
  agent: TermLine[];
  tool: TermLine;
  result: TermLine;
  pack?: TermLine;
  label?: string;
  finished?: LedgerEvent;
}

const PROMPT_RATE = 1.1;
const PROMPT_SETTLE = 6;

interface ActLines {
  prompt: TermLine[];
  calls: CachedCall[];
  events: LedgerEvent[];
  finalAgent: TermLine[];
}

export interface TimedTermLine {
  line: TermLine;
  availableAt: number;
  typingStart?: number;
  charsPerFrame?: number;
}

export interface SelectedTerminalLines {
  prompt: TermLine[];
  promptAt: number;
  promptRate: number;
  lines: TimedTermLine[];
}

const cache = new Map<ActId, ActLines>();

function cachedActLines(id: ActId): ActLines {
  const found = cache.get(id);
  if (found) return found;

  const selected = act(id);
  let submitted = 0;
  const events = eventsOf(id);
  const finished = events.filter((event) => event.type === "forge.call.finished");
  const runSteps = selected.calls.filter((call) => call.tool === "forge_run").map((call) => call.step);
  const finishedByStep = new Map(finished.length === runSteps.length ? finished.map((event, index) => [runSteps[index], event] as const) : []);
  const calls = selected.calls.map((call, index) => {
    const turn = selected.turns[index];
    if (!turn) throw new Error(`act ${id} call ${call.step} has no scripted turn`);
    const lines = formatCall(call, turn);
    const agent = lines.filter((line) => line.kind === "agent");
    const tool = lines.find((line) => line.kind === "tool");
    const result = lines.find((line) => line.kind === "result" || line.kind === "error");
    if (!tool || !result) throw new Error(`act ${id} call ${call.step} has incomplete terminal formatting`);
    const label = call.tool === "forge_submit" ? selected.submissions[submitted++]?.tool : undefined;
    if (!label) return { call, agent, tool, result, finished: finishedByStep.get(call.step) };
    const ran = gateOutcome(label, "G3").facts.metrics as { tests_ran?: unknown } | undefined;
    const tests = typeof ran?.tests_ran === "number" ? ran.tests_ran : null;
    return { call, agent, tool, result, pack: formatPackage(label, tests, `${tool.id}:package`), label };
  });
  const finalTurn = selected.turns[selected.calls.length];
  const built: ActLines = {
    prompt: selected.prompt ? formatPrompt(selected.prompt.text, `prompt:${id}`) : [],
    calls,
    events,
    finalAgent: finalTurn ? formatAgent(finalTurn.say, `final:${id}`) : [],
  };
  cache.set(id, built);
  return built;
}

function callPinFor(script: PartScript, id: ActId) {
  return script.calls
    .filter((pin) => pin.act === id)
    .sort((a, b) => a.frame - b.frame || a.step - b.step);
}

function promptFrame(script: PartScript, pins: readonly { frame: number; step: number }[]): number {
  const firstCall = pins[0];
  const previousActCall = firstCall
    ? [...script.calls]
        .filter((pin) => pin.frame < firstCall.frame)
        .sort((a, b) => b.frame - a.frame)[0]
    : undefined;
  const marker = [...script.markers]
    .filter(
      (item) =>
        item.id === "type:prompt" &&
        (!firstCall || item.frame <= firstCall.frame) &&
        (!previousActCall || item.frame > previousActCall.frame),
    )
    .sort((a, b) => b.frame - a.frame)[0];
  return marker?.frame ?? firstCall?.frame ?? script.pins[0]?.frame ?? 0;
}

function eventFrame(event: LedgerEvent, script: PartScript): number {
  return Math.ceil(frameOf(event.t, script));
}

function addLine(lines: TimedTermLine[], line: TermLine, availableAt: number, typingStart?: number, charsPerFrame?: number): void {
  const item: TimedTermLine = { line, availableAt };
  if (typingStart !== undefined) item.typingStart = typingStart;
  if (charsPerFrame !== undefined) item.charsPerFrame = charsPerFrame;
  lines.push(item);
}

function pinnedFrame(event: LedgerEvent | undefined, script: PartScript): number | null {
  if (!event || !script.pins.some((pin) => pin.t >= event.t)) return null;
  return eventFrame(event, script);
}

function verdictFrame(label: string, script: PartScript): number | null {
  const verdict = eventsFor(label).find((event) => event.type === "forge.verified" || event.type === "forge.rejected");
  return pinnedFrame(verdict, script);
}

function addAgentLines(lines: TimedTermLine[], agentLines: readonly TermLine[], startAt: number): number {
  let nextLineAt = startAt;
  for (const line of agentLines) {
    addLine(lines, line, nextLineAt, nextLineAt, 3);
    const bodyLength = line.runs.slice(1).reduce((total, run) => total + Array.from(run.text).length, 0);
    nextLineAt += Math.max(1, Math.ceil(bodyLength / 3));
  }
  return nextLineAt;
}

export function selectTerminalLines(id: ActId, script: PartScript): SelectedTerminalLines {
  const cached = cachedActLines(id);
  const pins = callPinFor(script, id);
  const promptAt = promptFrame(script, pins);
  const lines: TimedTermLine[] = [];
  let noteShown = false;

  for (const pin of pins) {
    const call = cached.calls.find((item) => item.call.step === pin.step);
    if (!call) throw new Error(`act ${id} has no evidence for call step ${pin.step}`);

    if (call.agent.length > 0 && !noteShown) {
      for (const note of formatNote(globalCopy.scriptedAgent, `agent-note:${id}`)) addLine(lines, note, pin.frame);
      noteShown = true;
    }
    const nextLineAt = addAgentLines(lines, call.agent, pin.frame);
    addLine(lines, call.tool, nextLineAt);
    if (call.pack) addLine(lines, call.pack, nextLineAt);
    const waits = call.label !== undefined || call.finished !== undefined;
    const answeredAt = call.label
      ? verdictFrame(call.label, script)
      : call.finished
        ? pinnedFrame(call.finished, script)
        : nextLineAt + 1;
    if (answeredAt !== null) addLine(lines, call.result, waits ? Math.max(nextLineAt + 1, answeredAt + 1) : answeredAt);
  }

  const pinTimes = script.pins.map((pin) => pin.t);
  if (pinTimes.length > 0) {
    const firstTime = Math.min(...pinTimes);
    const lastTime = Math.max(...pinTimes);
    for (const event of cached.events) {
      if (event.t < firstTime || event.t > lastTime) continue;
      for (const line of formatEvent(event)) addLine(lines, line, eventFrame(event, script));
    }
  }

  const pinnedSteps = new Set(pins.map((pin) => pin.step));
  if (cached.calls.length > 0 && cached.calls.every((item) => pinnedSteps.has(item.call.step))) {
    const lastEvent = cached.events[cached.events.length - 1];
    const finalAt = lastEvent ? eventFrame(lastEvent, script) + 1 : (pins[pins.length - 1]?.frame ?? 0) + 1;
    addAgentLines(lines, cached.finalAgent, finalAt);
  }

  lines.sort((a, b) => a.availableAt - b.availableAt);
  const firstCallAt = pins[0]?.frame ?? promptAt;
  const room = firstCallAt - promptAt - PROMPT_SETTLE;
  const promptRate = firstCallAt > promptAt ? Math.max(PROMPT_RATE, promptBody(cached.prompt).length / Math.max(1, room)) : PROMPT_RATE;
  return { prompt: cached.prompt, promptAt, promptRate, lines };
}

export function typingOptions(charsPerFrame: number) {
  return { cps: FPS * charsPerFrame, jitter: 0, pausePunct: 0, pauseSpace: 0, fps: FPS };
}
