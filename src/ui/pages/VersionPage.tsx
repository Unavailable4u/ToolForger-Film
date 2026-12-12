import React from "react";
import { globalCopy } from "../../config/copy/global";
import { fonts, theme } from "../../config/theme";
import { GATE_IDS, type GateId, type GateState, type ToolStatus } from "../../data/types";
import { GateStrip } from "../GateStrip";
import { StatusChip } from "../StatusChip";
import { Card, Chip, Mono, Pill, Table } from "../kit";
import { BlastPanel, type BlastReportModel } from "./BlastPanel";
import { PermList } from "./PermList";

export interface VersionGateRow {
  gate: GateId;
  name: string;
  status: GateState;
  summary: string;
  metrics?: readonly (readonly [string, string])[];
  hints?: number;
}

export interface VersionCallSummary {
  timeSeconds: number;
  ok: boolean | null;
  errorClass?: string;
  durationMs?: number | null;
  totalMs?: number | null;
  session?: string | null;
}

export interface VersionHistoryRow {
  timeSeconds: number;
  gate: GateId;
  status: GateState;
  summary: string;
}

export interface VersionAction {
  title: string;
  label: string;
  pressed: boolean;
  done: boolean;
  danger?: boolean;
}

export interface VersionPageModel {
  name: string;
  version: string;
  label: string;
  status: ToolStatus;
  kind: string;
  description?: string;
  whenToUse?: string;
  nextAction?: string;
  codeSha?: string | null;
  createdAt?: number | null;
  createdBy?: string | null;
  success?: string | null;
  openSessions?: number | null;
  permissions?: Record<string, unknown>;
  plan?: readonly string[];
  approval?: { id: string; status: string } | null;
  gates: Record<GateId, GateState>;
  gateNames?: Partial<Record<GateId, string>>;
  gateRows?: readonly VersionGateRow[];
  gateProgress?: number;
  blast?: BlastReportModel | null;
  ledger?: { measured: boolean; filesTotal?: number; filesShown?: number; filesVerified?: boolean };
  recentCalls?: readonly VersionCallSummary[];
  gateHistory?: readonly VersionHistoryRow[];
  actions?: readonly VersionAction[];
}

const columnWidths = [120, 132, 596] as const;

function metricValue(value: string | number | null | undefined): React.ReactNode {
  return value === null || value === undefined ? globalCopy.notMeasured : value;
}

export const VersionPage: React.FC<{ model: VersionPageModel }> = ({ model }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14, color: theme.ink }}>
    <div>
      <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 32, lineHeight: 1.12 }}>{model.label}</h2>
      <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
    </div>
    <Card pad={0}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
        {[
          ["tool", model.name],
          ["status", <StatusChip key="status" status={model.status} />],
          ["kind", model.kind || globalCopy.notMeasured],
          ["code", model.codeSha ? <Mono key="code">{model.codeSha.slice(0, 12)}</Mono> : globalCopy.notMeasured],
          ["created", model.createdAt === undefined || model.createdAt === null ? globalCopy.notMeasured : `${model.createdAt.toFixed(1)} s`],
          ["by", model.createdBy ?? globalCopy.notMeasured],
          ["success", model.success ?? globalCopy.notMeasured],
          ["open sessions", model.openSessions === undefined || model.openSessions === null ? globalCopy.notMeasured : String(model.openSessions)],
        ].map(([label, value], index) => (
          <div key={`${label}-${index}`} style={{ minWidth: 0, padding: "10px 12px", borderRight: `1px solid ${theme.rule}`, borderBottom: `1px solid ${theme.rule}` }}>
            <div style={{ marginBottom: 3, color: theme.ink3, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 13 }}>{label}</div>
            <div style={{ overflowWrap: "anywhere", fontFamily: fonts.sans, fontWeight: 600, fontSize: 14 }}>{value}</div>
          </div>
        ))}
      </div>
    </Card>
    {model.description !== undefined && <p style={{ margin: 0, maxWidth: "66ch", fontSize: 16, lineHeight: 1.45 }}>{model.description}</p>}
    {model.whenToUse !== undefined && <p style={{ margin: 0, color: theme.ink3 }}>when to use: {model.whenToUse}</p>}
    {model.nextAction !== undefined && <Card><p style={{ margin: 0 }}>{model.nextAction}</p></Card>}
    {model.permissions !== undefined && <PermList perms={model.permissions} />}
    {model.plan && model.plan.length > 0 && (
      <Card title="Plan steps">
        <ol style={{ margin: 0, paddingLeft: 22, fontFamily: fonts.mono, color: theme.ink2 }}>
          {model.plan.map((line, index) => <li key={`${line}-${index}`}>{line.replace(/^\d+\.\s*/, "")}</li>)}
        </ol>
      </Card>
    )}
    {model.approval && (
      <p style={{ margin: 0 }}>
        approval request <Pill>#{model.approval.id}</Pill> <Pill>{model.approval.status}</Pill>
      </p>
    )}
    <Card title="Gates" pad={14}>
      <GateStrip states={model.gates} active={model.gateProgress} labels={model.gateNames} />
    </Card>
    {model.gateRows && model.gateRows.length > 0 && (
      <Card pad={0}>
        <Table
          head={["gate", "status", "what it found"]}
          widths={columnWidths}
          rows={model.gateRows.map((row) => [
            `${row.gate} ${row.name}`,
            <Pill key={`${row.gate}-status`}>{row.status}</Pill>,
            <div key={`${row.gate}-detail`} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span>{row.summary}</span>
              {row.metrics && row.metrics.length > 0 && (
                <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {row.metrics.map(([key, value]) => <Pill key={`${row.gate}-${key}`}>{key}: {value}</Pill>)}
                </span>
              )}
              {row.hints !== undefined && row.hints > 0 && <span style={{ color: theme.warn }}>{row.hints} hint(s)</span>}
            </div>,
          ])}
          dense
        />
      </Card>
    )}
    <BlastPanel report={model.blast ?? null} reveal={1} />
    <Card title="Ledger">
      {model.ledger?.measured ? (
        <p style={{ margin: 0 }}>
          {metricValue(model.ledger.filesTotal)} ledger file(s); showing {metricValue(model.ledger.filesShown)} · chain{" "}
          {model.ledger.filesVerified === true ? <Chip tone="ok">intact</Chip> : model.ledger.filesVerified === false ? <Chip tone="bad">broken</Chip> : <Chip tone="mute">{globalCopy.notMeasured}</Chip>}
        </p>
      ) : (
        <p style={{ margin: 0, color: theme.ink3 }}>{globalCopy.notMeasured} · no version-ledger verification is stored in this recording.</p>
      )}
    </Card>
    {model.recentCalls !== undefined && (
      <Card title="Recent calls" pad={0}>
        {model.recentCalls.length > 0 ? (
          <Table
            head={["time", "result", "harness ms", "total ms", "session"]}
            widths={[148, 112, 140, 140, 308]}
            rows={model.recentCalls.map((call, index) => [
              `${call.timeSeconds.toFixed(1)} s`,
              call.ok === null ? globalCopy.notMeasured : call.ok ? <Chip key={`ok-${index}`} tone="ok">ok</Chip> : <Chip key={`fail-${index}`} tone="bad">{call.errorClass ?? "failed"}</Chip>,
              metricValue(call.durationMs),
              metricValue(call.totalMs),
              call.session ?? "",
            ])}
            dense
          />
        ) : <p style={{ margin: 12, color: theme.ink3 }}>No calls recorded.</p>}
      </Card>
    )}
    {model.gateHistory !== undefined && model.gateHistory.length > 0 && (
      <Card title="Gate history" pad={0}>
        <Table
          head={["time", "gate", "status", "summary"]}
          widths={[148, 108, 132, 460]}
          rows={model.gateHistory.map((row, index) => [
            `${row.timeSeconds.toFixed(1)} s`,
            row.gate,
            <Pill key={`${row.gate}-${index}`}>{row.status}</Pill>,
            row.summary,
          ])}
          dense
        />
      </Card>
    )}
    {model.actions !== undefined && (
      <Card title="Operator actions">
        {model.actions.length === 0 ? (
          <p style={{ margin: 0, color: theme.ink3 }}>Nothing to do from this status.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {model.actions.map((action, index) => (
              <div key={`${action.label}-${index}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, border: `1px solid ${theme.warn}`, borderRadius: 9, padding: 12, background: theme.warnWash }}>
                <div>
                  <strong>{action.title}</strong>
                  <div style={{ color: theme.warn, fontSize: 13 }}>{globalCopy.scriptedOperator}{action.done ? " · done" : " · human step"}</div>
                </div>
                <span data-anchor={action.label === "Promote" ? "btn:promote" : undefined} style={{ color: action.danger ? theme.bad : theme.accent, fontWeight: 600 }}>{action.pressed ? `${action.label} · pressed` : action.label}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    )}
  </div>
);
