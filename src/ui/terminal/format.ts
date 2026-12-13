import { globalCopy } from "../../config/copy/global";
import { TERMINAL_PARTS } from "../../config/layout";
import { evidence } from "../../data/select";
import type { AgentCall, LedgerEvent, ScriptedTurn } from "../../data/types";
import type { TermKind, TermLine, TermRun, TermTone, TermTyping } from "./types";

export const TERM_COLS: number = TERMINAL_PARTS.cols;
export const PROMPT_PREFIX = "> ";
export const PROMPT_CONT = "  ";
export const AGENT_PREFIX = "agent ";
export const AGENT_CONT = "      ";

const CALL_PREFIX = "  -> ";
const RESULT_PREFIX = "  <- ";

function run(text: string, tone?: TermTone, bold?: boolean): TermRun {
  const r: TermRun = { text };
  if (tone) r.tone = tone;
  if (bold) r.bold = true;
  return r;
}

const str = (v: unknown): string | undefined => (typeof v === "string" && v.length > 0 ? v : undefined);
const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

export function clip(text: string, cols: number): string {
  const width = Math.max(1, Math.floor(cols));
  return text.length <= width ? text : `${text.slice(0, width - 1)}…`;
}

export function wrap(text: string, cols: number): string[] {
  const width = Math.max(1, Math.floor(cols));
  const out: string[] = [];
  for (const para of text.split("\n")) {
    const indent = (para.match(/^ */) as RegExpMatchArray)[0];
    const pad = indent.length < width ? indent : "";
    let row = "";
    for (const tok of para.match(/ +|[^ ]+/g) ?? []) {
      if (row.length + tok.length <= width) {
        row += tok;
        continue;
      }
      if (tok[0] === " ") {
        out.push(row.replace(/ +$/, ""));
        row = pad;
        continue;
      }
      if (row.trim() !== "") {
        out.push(row.replace(/ +$/, ""));
        row = pad;
      }
      let rest = tok;
      while (row.length + rest.length > width) {
        const take = width - row.length;
        out.push(row + rest.slice(0, take));
        rest = rest.slice(take);
        row = pad;
      }
      row += rest;
    }
    out.push(row.replace(/ +$/, ""));
  }
  return out;
}

export function wrapRuns(runs: readonly TermRun[], cols: number): TermRun[][] {
  const width = Math.max(1, Math.floor(cols));
  const rows: TermRun[][] = [[]];
  let used = 0;
  for (const r of runs) {
    const parts = r.text.split("\n");
    parts.forEach((part, i) => {
      if (i > 0) {
        rows.push([]);
        used = 0;
      }
      let rest = part;
      while (rest.length > 0) {
        if (used === width) {
          rows.push([]);
          used = 0;
        }
        const take = Math.min(width - used, rest.length);
        rows[rows.length - 1].push({ ...r, text: rest.slice(0, take) });
        used += take;
        rest = rest.slice(take);
      }
    });
  }
  return rows;
}

export function truncateRuns(runs: readonly TermRun[], chars: number): TermRun[] {
  let left = Math.max(0, Math.floor(chars));
  const out: TermRun[] = [];
  for (const r of runs) {
    if (left <= 0) break;
    if (r.text.length <= left) {
      out.push(r);
      left -= r.text.length;
    } else {
      out.push({ ...r, text: r.text.slice(0, left) });
      left = 0;
    }
  }
  return out;
}

export function countRows(lines: readonly TermLine[], cols: number = TERM_COLS): number {
  return lines.reduce((n, l) => n + wrapRuns(l.runs, cols).length, 0);
}

export function lineText(line: TermLine): string {
  return line.runs.map((r) => r.text).join("");
}

export function formatBlank(id: string): TermLine {
  return { id, kind: "blank", runs: [] };
}

export function formatPrompt(text: string, idBase = "prompt"): TermLine[] {
  return wrap(text, TERM_COLS - PROMPT_PREFIX.length).map((row, i) => ({
    id: `${idBase}:${i}`,
    kind: "prompt" as const,
    runs: [i === 0 ? run(PROMPT_PREFIX, "accent", true) : run(PROMPT_CONT, "dim"), run(row, "ink")],
  }));
}

function bodyLength(line: TermLine): number {
  return line.runs.slice(1).reduce((n, r) => n + r.text.length, 0);
}

export function promptBody(lines: readonly TermLine[]): string {
  return lines
    .map((l) =>
      l.runs
        .slice(1)
        .map((r) => r.text)
        .join(""),
    )
    .join("");
}

export function typePrompt(lines: readonly TermLine[], chars: number): { lines: TermLine[]; typing: TermTyping | undefined } {
  let left = Math.max(0, Math.floor(chars));
  const shown: TermLine[] = [];
  for (const line of lines) {
    shown.push(line);
    const body = bodyLength(line);
    if (left <= body) {
      const prefix = line.runs.length > 0 ? line.runs[0].text.length : 0;
      return { lines: shown, typing: { lineId: line.id, chars: prefix + left } };
    }
    left -= body;
  }
  return { lines: shown, typing: undefined };
}

export function formatAgent(text: string, idBase = "agent"): TermLine[] {
  return wrap(text, TERM_COLS - AGENT_PREFIX.length).map((row, i) => ({
    id: `${idBase}:${i}`,
    kind: "agent" as const,
    runs: [run(i === 0 ? AGENT_PREFIX : AGENT_CONT, "dim"), run(row, "ink")],
  }));
}

export function formatNote(text: string, idBase = "note"): TermLine[] {
  return wrap(text, TERM_COLS).map((row, i) => ({ id: `${idBase}:${i}`, kind: "info" as const, runs: [run(row, "dim")] }));
}

function duration(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
}

function argsText(call: AgentCall, turn: ScriptedTurn): string {
  const entries = Object.entries(turn.arguments);
  if (entries.length === 0) return call.argumentChars > 0 ? `${call.argumentChars} chars` : "";
  const named = entries.filter(([k]) => k === "name");
  const rest = entries.filter(([k]) => k !== "name");
  const show = (v: string | number | boolean | null): string => (typeof v === "string" ? `"${v.replace(/\n/g, "\\n")}"` : String(v));
  return [...named, ...rest].map(([k, v]) => `${k}=${show(v)}`).join(", ");
}

export function formatCall(call: AgentCall, turn: ScriptedTurn): TermLine[] {
  const base = `call:${call.step}:${call.tool}:${call.argumentsSha256}`;
  const say = formatAgent(turn.say, `${base}:say`);
  const body = clip(`${call.tool}(${argsText(call, turn)})`, TERM_COLS - CALL_PREFIX.length);
  const nameLen = Math.min(call.tool.length, body.length);
  const tool: TermLine = {
    id: `${base}:tool`,
    kind: "tool",
    runs: [run(CALL_PREFIX, "dim"), run(body.slice(0, nameLen), "accent", true), run(body.slice(nameLen), "ink")],
  };
  const result: TermLine = {
    id: `${base}:result`,
    kind: call.ok ? "result" : "error",
    runs: [
      run(RESULT_PREFIX, "dim"),
      run(call.ok ? "ok" : "failed", call.ok ? "ok" : "bad", true),
      run(`  ${duration(call.durationMs)}  ${call.resultChars} chars`, "dim"),
    ],
  };
  return [...say, tool, result];
}

export function formatPackage(label: string, tests: number | null, id: string): TermLine {
  const counted = tests === null ? `tests ${globalCopy.notMeasured}` : `${tests} tests`;
  return {
    id,
    kind: "info",
    runs: [run(" ".repeat(CALL_PREFIX.length), "dim"), run(label, "ink", true), run(`  ${counted}`, "dim")],
  };
}

interface EventSpec {
  kind: TermKind;
  tone: TermTone;
  what: string;
  bold?: boolean;
  detail?: TermRun[];
}

const stampOf = (t: number): string => `[${t.toFixed(2).padStart(6)}] `;
const STAMP_WIDTH = stampOf(0).length;

const note = (parts: (string | undefined)[]): TermRun[] | undefined => {
  const text = parts.filter((p): p is string => p !== undefined).join(", ");
  return text ? [run(text, "dim")] : undefined;
};

const move = (f: Record<string, unknown>): string | undefined => {
  const from = str(f.from);
  const to = str(f.to);
  return from && to ? `${from} -> ${to}` : undefined;
};

function specOf(ev: LedgerEvent): EventSpec {
  const f = ev.facts;
  const gate = str(f.gate);
  const gateName = gate ? evidence.gates.find((g) => g.id === gate)?.name : undefined;
  const gateText = gate ? (gateName ? `${gate} ${gateName}` : gate) : "gate";
  switch (ev.type) {
    case "forge.submitted": {
      const by = str(f.submitted_by);
      return { kind: "info", tone: "ink", what: "submitted", detail: by ? [run(`by ${by}`, "dim")] : undefined };
    }
    case "forge.verifying":
      return { kind: "info", tone: "info", what: "verifying" };
    case "forge.gate.started":
      return { kind: "info", tone: "dim", what: `${gateText} started` };
    case "forge.gate.passed":
      return { kind: "info", tone: "ok", what: `${gateText} passed` };
    case "forge.gate.failed":
      return { kind: "error", tone: "bad", what: `${gateText} failed`, bold: true };
    case "forge.gate.skipped":
      return { kind: "warn", tone: "warn", what: `${gateText} skipped`, bold: true };
    case "sandbox.created":
    case "sandbox.audit":
    case "sandbox.destroyed":
      return { kind: "info", tone: "dim", what: `sandbox ${ev.type.slice("sandbox.".length)}` };
    case "canary.seeded":
      return { kind: "info", tone: "dim", what: "decoy planted" };
    case "canary.read":
      return { kind: "warn", tone: "warn", what: "decoy read", bold: true };
    case "forge.verified":
      return { kind: "info", tone: "warn", what: str(f.to) ?? "verified" };
    case "forge.promoted": {
      const m = move(f);
      return {
        kind: "human",
        tone: "warn",
        what: "promoted",
        bold: true,
        detail: [...(m ? [run(`${m}  `, "dim")] : []), run(globalCopy.scriptedOperator, "warn")],
      };
    }
    case "forge.rejected": {
      const m = move(f);
      return { kind: "error", tone: "bad", what: "rejected", bold: true, detail: m ? [run(m, "dim")] : undefined };
    }
    case "forge.call.started": {
      const bytes = num(f.args_bytes);
      return {
        kind: "info",
        tone: "accent",
        what: "call started",
        detail: note([bytes !== undefined ? `args ${bytes} bytes` : undefined]),
      };
    }
    case "forge.call.finished": {
      const cleanup = f.cleanup_ok === true ? "cleanup ok" : f.cleanup_ok === false ? "cleanup failed" : undefined;
      const egress = num(f.egress_attempts);
      const detail = note([cleanup, egress !== undefined ? `egress attempts ${egress}` : undefined]);
      if (f.ok === false) return { kind: "error", tone: "bad", what: "call failed", bold: true, detail };
      return { kind: "info", tone: "ok", what: f.ok === true ? "call finished ok" : "call finished", detail };
    }
    case "forge.session.opened":
      return { kind: "info", tone: "accent", what: "session opened" };
    case "forge.session.step": {
      const n = num(f.step);
      const what = n !== undefined ? `session step ${n}` : "session step";
      if (f.ok === false) return { kind: "error", tone: "bad", what: `${what} failed`, bold: true };
      return { kind: "info", tone: "ok", what: f.ok === true ? `${what} ok` : what };
    }
    case "forge.session.rewound": {
      const from = num(f.from_step);
      const to = num(f.to_step);
      return {
        kind: "info",
        tone: "accent",
        what: "session rewound",
        detail: from !== undefined && to !== undefined ? [run(`step ${from} -> ${to}`, "dim")] : undefined,
      };
    }
    case "forge.session.closed": {
      const steps = num(f.steps);
      const cleanup = f.cleanup_ok === true ? "cleanup ok" : f.cleanup_ok === false ? "cleanup failed" : undefined;
      return {
        kind: "info",
        tone: "ink",
        what: "session closed",
        detail: note([steps !== undefined ? `steps ${steps}` : undefined, cleanup]),
      };
    }
    default:
      return { kind: "info", tone: "dim", what: ev.type };
  }
}

export function formatEvent(ev: LedgerEvent): TermLine[] {
  const spec = specOf(ev);
  const id = `ev:${ev.act}:${ev.t}:${ev.tool}:${ev.type}`;
  const room = TERM_COLS - STAMP_WIDTH - spec.what.length - 2;
  const head: TermLine = {
    id: `${id}:0`,
    kind: spec.kind,
    at: ev.t,
    runs: [run(stampOf(ev.t), "dim"), run(spec.what, spec.tone, spec.bold), run(`  ${clip(ev.tool, Math.max(1, room))}`, "dim")],
  };
  if (!spec.detail) return [head];
  return [head, { id: `${id}:1`, kind: spec.kind, at: ev.t, runs: [run(" ".repeat(STAMP_WIDTH), "dim"), ...spec.detail] }];
}
