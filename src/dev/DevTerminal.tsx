import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { globalCopy } from "../config/copy/global";
import { theme } from "../config/theme";
import { FPS } from "../config/timeline";
import { act, eventsOf } from "../data/select";
import { tailScrollOffset } from "../lib/stream";
import { caretVisible, typedCount } from "../lib/typing";
import { FontsReady } from "../lib/fonts";
import { TERMINAL_VIEW, TerminalWindow } from "../ui/terminal/TerminalWindow";
import { TerminalView } from "../ui/terminal/TerminalView";
import { countRows, formatBlank, formatCall, formatEvent, formatNote, formatPrompt, promptBody, typePrompt } from "../ui/terminal/format";
import type { TermLine, TermTyping } from "../ui/terminal/types";

export const DEV_TERMINAL_FRAMES = 150;

const TYPE_START = 60;
const SHOWN_EVENTS = 12;
const SCALE = 1.2;

function buildBase(): TermLine[] {
  const forge = act("forge");
  const prompt = formatPrompt(forge.prompt?.text ?? "", "forge");
  const call = (i: number) => formatCall(forge.calls[i], forge.turns[i]);
  const submit = call(1);
  const events = eventsOf("forge").slice(0, SHOWN_EVENTS).flatMap(formatEvent);
  return [
    ...prompt,
    ...formatNote(globalCopy.scriptedAgent, "scripted"),
    ...call(0),
    ...submit.slice(0, -1),
    ...events,
    ...submit.slice(-1),
    ...call(2),
  ];
}

const BASE = buildBase();
const SPACER = formatBlank("spacer");
const NEXT = formatPrompt(act("reuse").prompt?.text ?? "", "reuse");
const NEXT_BODY = promptBody(NEXT);

interface DevState {
  lines: readonly TermLine[];
  typing: TermTyping | undefined;
}

function stateAt(frame: number): DevState {
  if (frame < TYPE_START) return { lines: BASE, typing: undefined };
  const typed = typePrompt(NEXT, typedCount(NEXT_BODY, frame, TYPE_START));
  return { lines: [...BASE, SPACER, ...typed.lines], typing: typed.typing };
}

const rowsAt = (frame: number): number => countRows(stateAt(frame).lines);

const ARRIVALS: number[] = [];
for (let f = 1; f < DEV_TERMINAL_FRAMES; f++) {
  const added = rowsAt(f) - rowsAt(f - 1);
  for (let k = 0; k < added; k++) ARRIVALS.push(f);
}

export const DevTerminal: React.FC = () => {
  const frame = useCurrentFrame();
  const { lines, typing } = stateAt(frame);
  const target = Math.max(0, countRows(lines) - TERMINAL_VIEW.rows);
  const scroll = Math.max(0, target + tailScrollOffset(frame, FPS, ARRIVALS));
  const forge = act("forge");
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper, alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `scale(${SCALE})` }}>
          <TerminalWindow title={`Act ${forge.number}: ${forge.title}`} badge={globalCopy.renderedBadge}>
            <TerminalView lines={lines} cursor={caretVisible(frame) ? 1 : 0} scroll={scroll} typing={typing} />
          </TerminalWindow>
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};
