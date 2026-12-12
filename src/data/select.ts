import raw from "./evidence.json";
import { ACT_IDS, GATE_IDS } from "./types";
import type { ActEvidence, ActId, Evidence, GateId, GateInfo, GateState, LedgerEvent, Submission, ToolStatus } from "./types";

export const evidence = raw as unknown as Evidence;

export function act(id: ActId): ActEvidence {
  const a = evidence.acts.find((x) => x.id === id);
  if (!a) throw new Error(`act ${id} is not in the evidence`);
  return a;
}

export function gateInfo(id: GateId): GateInfo {
  const g = evidence.gates.find((x) => x.id === id);
  if (!g) throw new Error(`gate ${id} is not in the evidence`);
  return g;
}

export function eventsOf(id: ActId): LedgerEvent[] {
  return evidence.events.filter((e) => e.act === id);
}

export function eventsFor(tool: string): LedgerEvent[] {
  return evidence.events.filter((e) => e.tool === tool);
}

export function actTimeRange(id: ActId): { start: number; end: number } {
  const es = eventsOf(id);
  if (!es.length) throw new Error(`act ${id} has no events`);
  return { start: es[0].t, end: es[es.length - 1].t };
}

export function parseLabel(label: string): { name: string; version: string } {
  const i = label.lastIndexOf("@");
  if (i < 0) throw new Error(`"${label}" is not name@version`);
  return { name: label.slice(0, i), version: label.slice(i + 1) };
}

export function toolLabels(): string[] {
  return [...new Set(evidence.events.filter((e) => e.type === "forge.submitted").map((e) => e.tool))];
}

export function submission(tool: string): Submission {
  for (const a of evidence.acts) {
    const s = a.submissions.find((x) => x.tool === tool);
    if (s) return s;
  }
  throw new Error(`no submission for ${tool}`);
}

export interface GateOutcome {
  gate: GateId;
  state: GateState;
  startedAt: number | null;
  endedAt: number | null;
  durationMs: number | null;
  hints: number;
  facts: Record<string, unknown>;
}

export function gateOutcome(tool: string, gate: GateId): GateOutcome {
  const es = eventsFor(tool).filter((e) => e.facts.gate === gate);
  const start = es.find((e) => e.type === "forge.gate.started");
  const end = es.find((e) => /^forge\.gate\.(passed|failed|skipped)$/.test(e.type));
  const state: GateState = !end
    ? start
      ? "running"
      : "not-run"
    : end.type.endsWith("passed")
      ? "passed"
      : end.type.endsWith("failed")
        ? "failed"
        : "skipped";
  return {
    gate,
    state,
    startedAt: start ? start.t : null,
    endedAt: end ? end.t : null,
    durationMs: end && typeof end.facts.duration_ms === "number" ? (end.facts.duration_ms as number) : null,
    hints: end && typeof end.facts.hints === "number" ? (end.facts.hints as number) : 0,
    facts: end ? end.facts : {},
  };
}

export function promotedAt(tool: string): number | null {
  const e = eventsFor(tool).find((x) => x.type === "forge.promoted");
  return e ? e.t : null;
}

export function rejectedAt(tool: string): number | null {
  const e = eventsFor(tool).find((x) => x.type === "forge.rejected");
  return e ? e.t : null;
}

export function gateStatesAt(tool: string, t: number): Record<GateId, GateState> {
  const out = {} as Record<GateId, GateState>;
  for (const g of GATE_IDS) {
    if (g === "G7") {
      out[g] = "not-run";
      continue;
    }
    const o = gateOutcome(tool, g);
    if (o.startedAt === null || o.startedAt > t)
      out[g] = rejectedAt(tool) !== null && (rejectedAt(tool) as number) <= t ? "not-run" : "pending";
    else if (o.endedAt === null || o.endedAt > t) out[g] = "running";
    else out[g] = o.state;
  }
  return out;
}

export function toolStatusAt(tool: string, t: number): ToolStatus {
  const es = eventsFor(tool).filter((e) => e.t <= t);
  if (es.some((e) => e.type === "forge.promoted")) return "active";
  if (es.some((e) => e.type === "forge.rejected")) return "rejected";
  if (es.some((e) => e.type === "forge.verified")) return "verified_basic";
  if (es.some((e) => e.type === "forge.verifying")) return "verifying";
  return "pending";
}

export function sessionEvents(): LedgerEvent[] {
  return evidence.events.filter((e) => e.ledger === "session");
}

export function g5WasSkipped(): boolean {
  return evidence.meta.g5 === "skipped";
}

export function notMeasured(): { attacks: boolean; bench: boolean; challenger: boolean } {
  return {
    attacks: evidence.attacks.results == null,
    bench: evidence.results.bench == null,
    challenger: evidence.results.challenger == null,
  };
}

export const ACTS = ACT_IDS;
export const GATES = GATE_IDS;
