import type { PartScript } from "../config/script/types";
import { FPS } from "../config/timeline";
import { TERMINAL_VIEW } from "../ui/terminal/TerminalWindow";
import { countRows, promptBody, truncateRuns, typePrompt } from "../ui/terminal/format";
import type { TermLine, TermTyping } from "../ui/terminal/types";
import { globalCopy } from "../config/copy/global";
import { act } from "../data/select";
import type { ActId } from "../data/types";
import { tailScrollOffset } from "../lib/stream";
import { typedCount } from "../lib/typing";
import { recordingTime } from "./clock";
import { currentAct } from "./derive";
import { selectTerminalLines, typingOptions, type TimedTermLine } from "./terminalSelect";

export interface TerminalState {
  title: string;
  badge: string;
  lines: TermLine[];
  typing?: TermTyping;
  cursor: 0 | 1;
  scroll: number;
  clock: string;
}

function cursorAt(frame: number): 0 | 1 {
  const phase = ((Math.floor(frame) % 30) + 30) % 30;
  return phase < 15 ? 1 : 0;
}

function activeCallPin(frame: number, script: PartScript) {
  return [...script.calls]
    .filter((pin) => pin.frame <= frame)
    .sort((a, b) => b.frame - a.frame || b.step - a.step)[0];
}

function actSeparator(id: ActId): TermLine {
  const selected = act(id);
  return {
    id: `act-separator:${id}`,
    kind: "info",
    runs: [{ text: `$ act ${selected.number}: ${selected.id}`, tone: "accent", bold: true }],
  };
}

function promptedAct(frame: number, script: PartScript): ActId | null {
  const started = script.markers.filter((item) => item.id === "type:prompt" && item.frame <= frame).map((item) => item.frame);
  if (started.length === 0) return null;
  const markedAt = Math.max(...started);
  if (script.calls.some((pin) => pin.frame >= markedAt && pin.frame <= frame)) return null;
  const next = script.calls.filter((pin) => pin.frame >= markedAt).sort((a, b) => a.frame - b.frame)[0];
  return next?.act ?? null;
}

function currentTyping(lines: readonly TimedTermLine[], frame: number): { id: string; chars: number } | undefined {
  let active: TimedTermLine | undefined;
  for (const item of lines) {
    if (item.typingStart === undefined || item.charsPerFrame === undefined || frame < item.availableAt) continue;
    const body = item.line.runs.slice(1).map((run) => run.text).join("");
    const typed = typedCount(body, frame, item.typingStart + 1, typingOptions(item.charsPerFrame));
    if (typed >= Array.from(body).length) continue;
    if (!active || (active.typingStart ?? Number.NEGATIVE_INFINITY) < item.typingStart) active = item;
  }
  if (!active || active.typingStart === undefined || active.charsPerFrame === undefined) return undefined;
  const body = active.line.runs.slice(1).map((run) => run.text).join("");
  const typed = typedCount(body, frame, active.typingStart + 1, typingOptions(active.charsPerFrame));
  const prefix = active.line.runs[0]?.text.length ?? 0;
  return { id: active.line.id, chars: prefix + typed };
}

function promptTyping(
  prompt: readonly TermLine[],
  frame: number,
  start: number,
  charsPerFrame: number,
): { lines: TermLine[]; typing?: TermTyping } {
  const body = promptBody(prompt);
  const chars = typedCount(body, frame, start + 1, typingOptions(charsPerFrame));
  const result = typePrompt(prompt, chars);
  return { lines: result.lines, typing: result.typing };
}

function displayRows(lines: readonly TermLine[], typing: TermTyping | undefined): number {
  const rendered = typing
    ? lines.map((line) => (line.id === typing.lineId ? { ...line, runs: truncateRuns(line.runs, typing.chars) } : line))
    : lines;
  return countRows(rendered);
}

function arrivalFrames(lines: readonly TermLine[], timeById: ReadonlyMap<string, number>): number[] {
  return lines.flatMap((line) => Array.from({ length: countRows([line]) }, () => timeById.get(line.id) ?? 0));
}

function lineClock(frame: number, script: PartScript): string {
  return `t = ${recordingTime(frame, script).toFixed(1)} s`;
}

export function terminalAt(frame: number, script: PartScript): TerminalState {
  const id = promptedAct(frame, script) ?? currentAct(frame, script);
  const clock = lineClock(frame, script);
  const cursor = cursorAt(frame);
  if (!id) return { title: globalCopy.repo, badge: globalCopy.renderedBadge, lines: [], cursor, scroll: 0, clock };

  const selected = selectTerminalLines(id, script);
  const currentPin = activeCallPin(frame, script);
  const callPins = [...script.calls].sort((a, b) => a.frame - b.frame || a.step - b.step);
  const currentPinIndex = currentPin
    ? callPins.findIndex((pin) => pin.frame === currentPin.frame && pin.act === currentPin.act && pin.step === currentPin.step)
    : -1;
  const previousPin = currentPinIndex > 0 ? callPins[currentPinIndex - 1] : undefined;
  const title = `Act ${act(id).number}: ${act(id).title}`;

  const startsUnprompted = selected.promptAt >= frame;
  if (startsUnprompted && currentPin && currentPin.act === id && currentPin.frame === frame && previousPin && previousPin.act !== id) {
    return { title, badge: globalCopy.renderedBadge, lines: [actSeparator(id)], cursor, scroll: 0, clock };
  }

  const promptIsVisible = selected.prompt.length > 0 && frame >= selected.promptAt;
  const promptState = promptIsVisible ? promptTyping(selected.prompt, frame, selected.promptAt, selected.promptRate) : { lines: [] };
  const availableItems = selected.lines.filter((item) => item.availableAt <= frame);
  const timedTyping = currentTyping(availableItems, frame);
  const typing = timedTyping ? { lineId: timedTyping.id, chars: timedTyping.chars } : promptState.typing;
  const lines = [...promptState.lines, ...availableItems.map((item) => item.line)];

  const timeById = new Map<string, number>();
  let promptCharsBefore = 0;
  for (const line of selected.prompt) {
    if (promptState.lines.some((visible) => visible.id === line.id)) {
      const arrival = promptCharsBefore === 0 ? selected.promptAt : selected.promptAt + 1 + Math.ceil(promptCharsBefore / selected.promptRate);
      timeById.set(line.id, arrival);
    }
    promptCharsBefore += line.runs.slice(1).reduce((total, run) => total + Array.from(run.text).length, 0);
  }
  for (const item of availableItems) timeById.set(item.line.id, item.availableAt);
  const targetScroll = Math.max(0, displayRows(lines, typing) - TERMINAL_VIEW.rows);
  const arrivals = arrivalFrames(lines, timeById);
  const scroll = Math.max(0, targetScroll + tailScrollOffset(frame, FPS, arrivals));

  return {
    title,
    badge: globalCopy.renderedBadge,
    lines,
    typing,
    cursor,
    scroll,
    clock,
  };
}
