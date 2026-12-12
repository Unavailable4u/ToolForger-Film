import React from "react";
import { globalCopy } from "../../config/copy/global";
import { fonts, theme } from "../../config/theme";
import { Card, Chip, Mono, Table } from "../kit";
import { SessionTimeline, type SessionStep } from "./SessionTimeline";

export interface SessionRow {
  id: string | null;
  tool: string;
  state: "open" | "closed";
  steps: number;
  openedAt?: number | null;
  leftSeconds?: number | null;
  orphaned?: boolean | null;
  closedReason?: string | null;
}

export interface SessionDetail {
  openedAt: number | null;
  closedAt: number | null;
  orphaned: boolean | null;
  closedReason: string | null;
  steps: readonly SessionStep[];
  current: number | null;
  rewindTo?: number;
  reveal: number;
  audit?: {
    cleanupOk: boolean | null;
    quarantined: boolean | null;
    realSecretAudit: string | null;
  };
}

function time(value: number | null | undefined): string {
  return value === null || value === undefined ? globalCopy.notMeasured : `${value.toFixed(1)} s`;
}

function orphanedText(value: boolean | null | undefined): string {
  if (value === true) return "yes";
  if (value === false) return "no";
  return globalCopy.notMeasured;
}

export const SessionsPage: React.FC<{
  rows: readonly SessionRow[];
  selected?: string;
  detail?: SessionDetail;
}> = ({ rows, selected, detail }) => {
  const openCount = rows.filter((row) => row.state === "open").length;
  const closedCount = rows.filter((row) => row.state === "closed").length;
  const stepsCount = rows.reduce((total, row) => total + row.steps, 0);
  const toolsCount = new Set(rows.map((row) => row.tool)).size;
  const selectedRow = rows.find((row) => row.tool === selected || row.id === selected);
  const detailTitle = selectedRow?.tool ?? selected ?? globalCopy.notMeasured;
  const sessionRows = rows.map((row) => {
    const stateTone = row.state === "open" ? "info" : "mute";
    const detailText =
      row.state === "open"
        ? `${row.leftSeconds === undefined || row.leftSeconds === null ? `${globalCopy.notMeasured} remaining` : `${row.leftSeconds} s left`} · orphaned: ${orphanedText(row.orphaned)}`
        : row.closedReason ?? globalCopy.notMeasured;
    return [
      <Mono key="id">{row.id ?? globalCopy.notMeasured}</Mono>,
      row.tool,
      <Chip key="state" tone={stateTone}>{row.state}</Chip>,
      String(row.steps),
      detailText,
    ];
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 34, lineHeight: 1.12 }}>Sessions</h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
        <p style={{ margin: "10px 0 0", color: theme.ink3 }}>
          Long-running tool sessions. Each holds a sandbox until it is closed or its time runs out.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
        {[
          ["open now", openCount],
          ["closed", closedCount],
          ["steps taken", stepsCount],
          ["tools used", toolsCount],
        ].map(([label, count]) => (
          <Card key={String(label)} pad={12}>
            <div style={{ color: theme.ink3, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 13 }}>{label}</div>
            <div style={{ color: theme.ink, fontFamily: fonts.display, fontSize: 24, fontWeight: 700 }}>{count}</div>
          </Card>
        ))}
      </div>
      {rows.length > 0 ? (
        <div style={{ overflow: "hidden", border: `1px solid ${theme.rule}`, borderRadius: 12, boxShadow: theme.panelShadow }}>
          <Table head={["id", "tool", "state", "steps", "detail"]} widths={[112, 220, 100, 72, 344]} rows={sessionRows} dense />
        </div>
      ) : (
        <p style={{ margin: 0, color: theme.ink3 }}>No sessions.</p>
      )}
      {detail && (
        <Card title={`Session detail · ${detailTitle}`} pad={10}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px 20px", marginBottom: 8 }}>
            <div>session id: <span style={{ color: theme.ink3 }}>{selectedRow?.id ?? globalCopy.notMeasured}</span></div>
            <div>state: <span style={{ color: theme.ink3 }}>{selectedRow?.state ?? globalCopy.notMeasured}</span></div>
            <div>opened: <span style={{ color: theme.ink3 }}>{time(detail.openedAt)}</span></div>
            <div>closed: <span style={{ color: theme.ink3 }}>{time(detail.closedAt)}</span></div>
            <div>orphaned: <span style={{ color: theme.ink3 }}>{orphanedText(detail.orphaned)}</span></div>
            <div>close reason: <span style={{ color: theme.ink3 }}>{detail.closedReason ?? globalCopy.notMeasured}</span></div>
          </div>
          {detail.steps.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ marginBottom: 8, fontFamily: fonts.display, fontWeight: 700 }}>Steps and snapshots</div>
              <SessionTimeline steps={detail.steps} current={detail.current} rewindTo={detail.rewindTo} reveal={detail.reveal} />
            </div>
          )}
          {detail.audit && (
            <div>
              <div style={{ marginBottom: 6, fontFamily: fonts.display, fontWeight: 700 }}>Close audit</div>
              <Table
                head={["check", "recorded result"]}
                widths={[220, 588]}
                rows={[
                  ["cleanup", detail.audit.cleanupOk === null ? globalCopy.notMeasured : detail.audit.cleanupOk ? "complete" : "incomplete"],
                  ["quarantined", detail.audit.quarantined === null ? globalCopy.notMeasured : detail.audit.quarantined ? "yes" : "no"],
                  ["real secret audit", detail.audit.realSecretAudit ?? globalCopy.notMeasured],
                ]}
                dense
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
