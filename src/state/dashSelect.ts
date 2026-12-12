import { globalCopy } from "../config/copy/global";
import {
  GATES,
  evidence,
  gateInfo,
  gateOutcome,
  gateStatesAt,
  parseLabel,
  promotedAt,
  rejectedAt,
  registryAt,
  sessionEvents,
  submission,
  toolStatusAt,
} from "../data/select";
import type { GateId, GateState, LedgerEvent } from "../data/types";
import { clamp01 } from "../lib/ease";
import type { ApprovalRow, RegistryRow } from "../ui/pages/rows";
import type { VersionGateRow, VersionHistoryRow, VersionPageModel } from "../ui/pages/VersionPage";
import type { SessionDetail, SessionRow } from "../ui/pages/SessionsPage";
import type { SessionStep } from "../ui/pages/SessionTimeline";

export interface SessionRowsModel {
  rows: SessionRow[];
  selected: string | null;
  detail: SessionDetail | null;
}

export interface AttackModel {
  catalogueSize: number;
  results: unknown | null;
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function booleanValue(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function metricsFor(event: LedgerEvent): readonly (readonly [string, string])[] {
  const metrics = record(event.facts.metrics);
  if (!metrics) return [];
  return Object.entries(metrics).flatMap(([key, value]) => {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return [[key, String(value)] as const];
    return [];
  });
}

function summaryFor(gate: GateId, status: GateState, metrics: readonly (readonly [string, string])[]): string {
  if (gate === "G5" && status === "skipped") return globalCopy.g5Skipped;
  return metrics.length > 0 ? "" : globalCopy.notMeasured;
}

function gateEnding(events: readonly LedgerEvent[], gate: GateId, t: number): LedgerEvent | undefined {
  return events.find(
    (event) =>
      event.facts.gate === gate &&
      event.t <= t &&
      /^forge\.gate\.(passed|failed|skipped)$/.test(event.type),
  );
}

export function registryRowsAt(t: number): RegistryRow[] {
  return registryAt(t);
}

export function approvalRowsAt(_t: number): ApprovalRow[] {
  return [];
}

export function versionModelAt(tool: string, t: number): VersionPageModel {
  const details = submission(tool);
  const { name, version } = parseLabel(tool);
  const events = evidence.events.filter((event) => event.tool === tool);
  const submitted = events.find((event) => event.type === "forge.submitted");
  if (!submitted) throw new Error(`version model has no submission event for ${tool}`);

  const status = toolStatusAt(tool, t);
  const gates = gateStatesAt(tool, t);
  const gateRows: VersionGateRow[] = GATES.filter((gate) => gate !== "G7").map((gate) => {
    const outcome = gateOutcome(tool, gate);
    const ending = gateEnding(events, gate, t);
    const metrics = ending ? metricsFor(ending) : [];
    return {
      gate,
      name: gateInfo(gate).name,
      status: gates[gate],
      summary: summaryFor(gate, gates[gate], metrics),
      metrics,
      hints: ending ? outcome.hints : undefined,
    };
  });

  const gateHistory: VersionHistoryRow[] = gateRows.flatMap((row) => {
    const ending = gateEnding(events, row.gate, t);
    return ending
      ? [{
          timeSeconds: ending.t,
          gate: row.gate,
          status: row.status,
          summary:
            row.status !== "skipped" && row.metrics?.length
              ? row.metrics.map(([key, value]) => `${key}: ${value}`).join(" · ")
              : row.summary,
        }]
      : [];
  });
  const recentCalls = events
    .filter((event) => event.type === "forge.call.finished" && event.t <= t)
    .map((event) => ({
      timeSeconds: event.t,
      ok: booleanValue(event.facts.ok),
      durationMs: numberValue(event.facts.duration_ms),
      totalMs: numberValue(event.facts.total_ms),
    }));
  const activeGate = GATES.find((gate) => gate !== "G7" && gates[gate] === "running");
  const activeOutcome = activeGate ? gateOutcome(tool, activeGate) : null;
  const gateProgress =
    activeOutcome?.startedAt !== null && activeOutcome?.startedAt !== undefined && activeOutcome.endedAt !== null
      ? clamp01((t - activeOutcome.startedAt) / Math.max(1e-9, activeOutcome.endedAt - activeOutcome.startedAt))
      : undefined;
  const promoted = promotedAt(tool);
  const rejected = rejectedAt(tool);
  const hasPromotionAction =
    rejected === null || rejected > t
      ? status === "verified" || status === "verified_basic" || status === "active" || (promoted !== null && promoted <= t)
      : false;
  const requirements = details.requirements.filter((item): item is string => typeof item === "string");
  const gateNames: Partial<Record<GateId, string>> = {};
  for (const gate of GATES) gateNames[gate] = gateInfo(gate).name;

  return {
    name,
    version,
    label: tool,
    status,
    kind: details.kind,
    description: details.description,
    codeSha: submitted.t <= t ? stringValue(submitted.facts.code_sha) : null,
    createdAt: submitted.t <= t ? submitted.t : null,
    createdBy: submitted.t <= t ? stringValue(submitted.facts.submitted_by) : null,
    success: null,
    openSessions: null,
    permissions: details.permissions,
    plan: requirements,
    gates,
    gateNames,
    gateRows,
    gateProgress,
    blast: null,
    ledger: { measured: false },
    recentCalls,
    gateHistory,
    actions: hasPromotionAction ? [{ title: "Promote this version", label: "Promote", pressed: false, done: false }] : undefined,
  };
}

function sessionModelAt(t: number): SessionRowsModel {
  const allEvents = sessionEvents();
  const first = allEvents[0];
  if (!first) return { rows: [], selected: null, detail: null };
  const stream = allEvents.filter((event) => event.tool === first.tool && event.act === first.act);
  const events = stream.filter((event) => event.t <= t);
  const opened = events.find((event) => event.type === "forge.session.opened");
  if (!opened) return { rows: [], selected: null, detail: null };

  const stepEvents = events.filter((event) => event.type === "forge.session.step");
  const rewound = events.find((event) => event.type === "forge.session.rewound");
  const closed = events.find((event) => event.type === "forge.session.closed");
  const rewindTarget = rewound ? numberValue(rewound.facts.to_step) : null;
  const lastStep = stepEvents[stepEvents.length - 1];
  const stepAfterRewind = rewound !== undefined && lastStep !== undefined && lastStep.t > rewound.t;
  const timelineSteps: SessionStep[] = stepEvents.flatMap((event) => {
    const number = numberValue(event.facts.step);
    if (number === null) return [];
    return [
      {
        number,
        timeSeconds: event.t,
        snapshotBytes: numberValue(event.facts.snapshot_bytes),
        discarded: rewound !== undefined && rewindTarget !== null && event.t < rewound.t && number > rewindTarget,
      },
    ];
  });
  let rewindToIndex = -1;
  if (rewound && !stepAfterRewind && rewindTarget !== null) {
    for (let index = 0; index < timelineSteps.length; index += 1) {
      if (timelineSteps[index].number === rewindTarget && stepEvents[index].t < rewound.t) rewindToIndex = index;
    }
  }
  const current = timelineSteps.length > 0 ? timelineSteps.length - 1 : null;
  const closedNow = closed !== undefined;
  const stepCount = closedNow
    ? numberValue(closed.facts.steps) ?? 0
    : rewound && !stepAfterRewind
      ? rewindTarget ?? 0
      : numberValue(lastStep?.facts.step) ?? 0;
  const closedReason = null;
  const realSecretAudit = stringValue(closed?.facts.real_secret_audit);

  const row: SessionRow = {
    id: null,
    tool: first.tool,
    state: closedNow ? "closed" : "open",
    steps: stepCount,
    openedAt: opened.t,
    leftSeconds: null,
    orphaned: null,
    closedReason,
  };
  const detail: SessionDetail = {
    openedAt: opened.t,
    closedAt: closedNow ? closed.t : null,
    orphaned: null,
    closedReason,
    steps: timelineSteps,
    current,
    rewindTo: rewindToIndex >= 0 ? rewindToIndex : undefined,
    reveal: 1,
    audit: closedNow
      ? {
          cleanupOk: booleanValue(closed.facts.cleanup_ok),
          quarantined: booleanValue(closed.facts.quarantined),
          realSecretAudit: realSecretAudit === "not_measured" ? globalCopy.notMeasured : realSecretAudit,
        }
      : undefined,
  };
  return { rows: [row], selected: first.tool, detail };
}

export function sessionRowsAt(t: number): SessionRowsModel {
  return sessionModelAt(t);
}

export function attackModel(): AttackModel {
  return { catalogueSize: evidence.attacks.catalogue.length, results: evidence.attacks.results };
}

export function benchModel(): unknown | null {
  return evidence.results.bench;
}
