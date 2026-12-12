import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DESK } from "../config/layout";
import { STAGE } from "../config/timeline";
import { globalCopy } from "../config/copy/global";
import {
  GATES,
  evidence,
  evidenceEndTime,
  eventsFor,
  gateInfo,
  gateOutcome,
  gateStatesAt,
  parseLabel,
  submission,
  toolLabels,
  toolStatusAt,
} from "../data/select";
import type { GateId, LedgerEvent } from "../data/types";
import { fonts, theme } from "../config/theme";
import { FontsReady } from "../lib/fonts";
import { DashWindow } from "../ui/dash/DashWindow";
import { CallPage, type CallPageModel } from "../ui/pages/CallPage";
import { VersionPage, type VersionGateRow, type VersionPageModel } from "../ui/pages/VersionPage";

export const DEV_VERSION_FRAMES = 150;

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function metricsFor(event: LedgerEvent): readonly (readonly [string, string])[] {
  const metrics = record(event.facts.metrics);
  if (!metrics) return [];
  return Object.entries(metrics).flatMap(([key, value]) => {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return [[key, String(value)] as const];
    return [];
  });
}

function summaryFor(gate: GateId, status: string, metrics: readonly (readonly [string, string])[]): string {
  if (gate === "G5" && status === "skipped") return globalCopy.g5Skipped;
  return metrics.length > 0 ? "" : globalCopy.notMeasured;
}

function versionModel(tool: string, time: number): VersionPageModel {
  const details = submission(tool);
  const { name, version } = parseLabel(tool);
  const events = eventsFor(tool);
  const submitted = events.find((event) => event.type === "forge.submitted");
  if (!submitted) throw new Error(`DevVersion has no submission event for ${tool}`);
  const gateRows: VersionGateRow[] = GATES.filter((gate) => gate !== "G7").map((gate) => {
    const outcome = gateOutcome(tool, gate);
    const ending = events.find((event) => event.facts.gate === gate && /^forge\.gate\.(passed|failed|skipped)$/.test(event.type));
    const metrics = ending ? metricsFor(ending) : [];
    return {
      gate,
      name: gateInfo(gate).name,
      status: outcome.state,
      summary: summaryFor(gate, outcome.state, metrics),
      metrics,
      hints: outcome.hints,
    };
  });
  const gateHistory = gateRows.flatMap((row) => {
    const outcome = gateOutcome(tool, row.gate);
    return outcome.endedAt === null
      ? []
      : [{ timeSeconds: outcome.endedAt, gate: row.gate, status: outcome.state, summary: row.summary }];
  });
  const recentCalls = events
    .filter((event) => event.type === "forge.call.finished")
    .map((event) => ({
      timeSeconds: event.t,
      ok: typeof event.facts.ok === "boolean" ? event.facts.ok : null,
      durationMs: numberValue(event.facts.duration_ms),
      totalMs: numberValue(event.facts.total_ms),
    }));
  const submittedFacts = submitted.facts;
  const requirements = details.requirements.filter((item): item is string => typeof item === "string");
  return {
    name,
    version,
    label: tool,
    status: toolStatusAt(tool, time),
    kind: details.kind,
    description: details.description,
    codeSha: stringValue(submittedFacts.code_sha),
    createdAt: submitted.t,
    createdBy: stringValue(submittedFacts.submitted_by),
    success: null,
    openSessions: null,
    permissions: details.permissions,
    plan: requirements,
    gates: gateStatesAt(tool, time),
    gateNames: Object.fromEntries(GATES.map((gate) => [gate, gateInfo(gate).name])),
    gateRows,
    blast: null,
    recentCalls,
    gateHistory,
  };
}

function callModel(tool: string, event: LedgerEvent): CallPageModel {
  const facts = event.facts;
  const rawPhases = record(facts.phase_ms);
  const phases = rawPhases
    ? Object.entries(rawPhases).flatMap(([name, value]) => {
        const ms = numberValue(value);
        return ms === null ? [] : [{ name, ms }];
      })
    : undefined;
  return {
    toolLabel: tool,
    act: event.act,
    timeSeconds: event.t,
    ok: typeof facts.ok === "boolean" ? facts.ok : null,
    durationMs: numberValue(facts.duration_ms),
    totalMs: numberValue(facts.total_ms),
    phases,
  };
}

function firstForgeTool(): string {
  const tool = toolLabels().find((label) => eventsFor(label).some((event) => event.type === "forge.submitted" && event.act === "forge"));
  if (!tool) throw new Error("DevVersion needs a recorded forge submission");
  return tool;
}

function firstRecordedCall(tool: string): LedgerEvent {
  const event = eventsFor(tool).find((item) => item.type === "forge.call.finished" && item.act === "forge");
  if (!event) throw new Error(`DevVersion needs a recorded call for ${tool}`);
  return event;
}

function failedG6Tool(): string {
  const tool = toolLabels().find((label) =>
    eventsFor(label).some((event) => event.type === "forge.gate.failed" && event.facts.gate === "G6"),
  );
  if (!tool) throw new Error("DevVersion needs a recorded G6 failure");
  return tool;
}

export const DevVersion: React.FC = () => {
  const frame = useCurrentFrame();
  const activeTool = firstForgeTool();
  const failedTool = failedG6Tool();
  const currentTime = evidenceEndTime();
  const call = callModel(activeTool, firstRecordedCall(activeTool));
  const step = Math.min(2, Math.floor(frame / 50));
  const page = step === 0 ? (
    <VersionPage model={versionModel(activeTool, currentTime)} />
  ) : step === 1 ? (
    <CallPage model={call} />
  ) : (
    <VersionPage model={versionModel(failedTool, currentTime)} />
  );
  const scrollY =
    frame >= 30 && frame < 50
      ? (650 * (frame - 30)) / 19
      : frame >= 120 && frame < 150
        ? (650 * (frame - 120)) / 29
        : 0;

  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: DESK.w,
            height: DESK.h,
            transform: `scale(${STAGE.w / DESK.w})`,
            transformOrigin: "0 0",
            fontFamily: fonts.sans,
          }}
        >
          <DashWindow route="version" version={evidence.meta.toolforgeVersion} scrollY={scrollY}>{page}</DashWindow>
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};
