import React from "react";
import { fonts, theme } from "../../config/theme";
import { globalCopy } from "../../config/copy/global";
import type { ApprovalRow } from "./rows";
import { Mono, Table } from "../kit";

export interface ApprovalsPageProps {
  rows: readonly ApprovalRow[];
  emptyText: string;
}

const TONES: Record<ApprovalRow["status"], string> = {
  pending: theme.warn,
  approved: theme.ok,
  denied: theme.bad,
};

function askedFor(row: ApprovalRow): string {
  const permissions = row.requested;
  if (!permissions) return globalCopy.notMeasured;
  const requested = [
    `network: ${permissions.network?.join(", ") || "none"}`,
    `secrets: ${permissions.secrets?.join(", ") || "none"}`,
  ];
  if (permissions.programs) requested.push(`programs: ${permissions.programs.join(", ") || "none"}`);
  return requested.join(" · ");
}

const Figure: React.FC<{ label: string; value: number; tone: string }> = ({ label, value, tone }) => (
  <div style={{ flex: "1 1 0", minWidth: 140, padding: "12px 18px", background: theme.raised, border: `1px solid ${theme.rule}` }}>
    <div style={{ fontSize: 14, color: theme.ink3 }}>{label}</div>
    <div style={{ fontFamily: fonts.display, fontSize: 38, fontWeight: 700, lineHeight: 1.1, color: value ? tone : theme.ink }}>{value}</div>
  </div>
);

export const ApprovalsPage: React.FC<ApprovalsPageProps> = ({ rows, emptyText }) => {
  const count = (status: ApprovalRow["status"]): number => rows.filter((row) => row.status === status).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 36, lineHeight: 1.12 }}>Approvals</h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
        <p style={{ margin: "12px 0 0", color: theme.ink3, fontStyle: "italic" }}>A tool that asks for network, secrets or a program waits here for a person.</p>
      </div>
      <div style={{ display: "flex", overflow: "hidden", border: `1px solid ${theme.rule}`, borderRadius: 12, boxShadow: theme.panelShadow }}>
        <Figure label="waiting for you" value={count("pending")} tone={theme.warn} />
        <Figure label="approved" value={count("approved")} tone={theme.ok} />
        <Figure label="denied" value={count("denied")} tone={theme.bad} />
      </div>
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: theme.ink3 }}>{emptyText}</p>
      ) : (
        <div style={{ overflow: "hidden", border: `1px solid ${theme.rule}`, borderRadius: 12, boxShadow: theme.panelShadow }}>
          <Table
            head={["#", "tool", "state", "asked for", "created"]}
            widths={[46, 150, 104, 418, 130]}
            rows={rows.map((row) => [
              <Mono key="id">{row.id}</Mono>,
              row.label,
              <span key="status" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: TONES[row.status], fontWeight: 600 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: TONES[row.status] }} />
                {row.status}
              </span>,
              askedFor(row),
              row.createdAt ?? globalCopy.notMeasured,
            ])}
          />
        </div>
      )}
    </div>
  );
};
