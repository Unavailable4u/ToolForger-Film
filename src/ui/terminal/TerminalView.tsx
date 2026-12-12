import React from "react";
import { TERMINAL_PARTS } from "../../config/layout";
import { alpha, fonts, theme } from "../../config/theme";
import { TERM_COLS, truncateRuns, wrapRuns } from "./format";
import type { TermKind, TermLine, TermRun, TermTone, TermTyping } from "./types";

export interface TerminalViewProps {
  lines: readonly TermLine[];
  cursor: 0 | 1;
  scroll: number;
  typing?: TermTyping;
}

const TONES: Record<TermTone, string> = {
  ink: theme.termFg,
  dim: theme.termDim,
  accent: theme.accentInk,
  ok: theme.okInk,
  bad: theme.bad,
  warn: theme.warn,
  info: theme.info,
};

interface Mark {
  color: string;
  dashed: boolean;
}

const MARKS: Partial<Record<TermKind, Mark>> = {
  human: { color: theme.warn, dashed: false },
  warn: { color: theme.warn, dashed: true },
  error: { color: theme.bad, dashed: false },
};

const FADE_H = 24;

const Chunk: React.FC<{ run: TermRun }> = ({ run }) => (
  <span style={{ color: TONES[run.tone ?? "ink"], fontWeight: run.bold ? 700 : 500 }}>{run.text}</span>
);

const Caret: React.FC<{ on: boolean }> = ({ on }) => (
  <span
    style={{
      display: "inline-block",
      width: "1ch",
      height: 16,
      verticalAlign: "text-bottom",
      background: on ? theme.termFg : "transparent",
    }}
  />
);

const Row: React.FC<{ kind: TermKind; runs: readonly TermRun[]; caret?: boolean; on: boolean; anchor?: string }> = ({ kind, runs, caret, on, anchor }) => {
  const mark = MARKS[kind];
  return (
    <div
      data-anchor={anchor}
      style={{
        boxSizing: "border-box",
        height: TERMINAL_PARTS.lineH,
        lineHeight: `${TERMINAL_PARTS.lineH}px`,
        paddingLeft: 6,
        borderLeft: `2px ${mark?.dashed ? "dashed" : "solid"} ${mark ? mark.color : "transparent"}`,
        background: kind === "error" ? theme.hatchBad : undefined,
        whiteSpace: "pre",
        overflow: "hidden",
      }}
    >
      {runs.map((r, i) => (
        <Chunk key={i} run={r} />
      ))}
      {caret ? <Caret on={on} /> : null}
    </div>
  );
};

export const TerminalView: React.FC<TerminalViewProps> = ({ lines, cursor, scroll, typing }) => {
  const rows: React.ReactNode[] = [];
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    const isTyping = typing !== undefined && typing.lineId === line.id;
    const runs = isTyping ? truncateRuns(line.runs, typing.chars) : line.runs;
    const wrapped = wrapRuns(runs, TERM_COLS);
    wrapped.forEach((row, i) => {
      const isTail = lineIndex === lines.length - 1 && i === wrapped.length - 1;
      rows.push(<Row key={`${line.id}:${i}`} kind={line.kind} runs={row} caret={isTyping && i === wrapped.length - 1} on={cursor === 1} anchor={isTail ? "terminal:tail" : undefined} />);
    });
  }
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        fontFamily: fonts.mono,
        fontSize: TERMINAL_PARTS.fontPx,
        fontVariantLigatures: "none",
        color: theme.termFg,
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateY(${-scroll * TERMINAL_PARTS.lineH}px)` }}>
        {rows}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: FADE_H,
          background: `linear-gradient(180deg, ${alpha(theme.termBg, 0)}, ${theme.termBg})`,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
