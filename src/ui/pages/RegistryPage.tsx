import React from "react";
import { fonts, theme } from "../../config/theme";
import { globalCopy } from "../../config/copy/global";
import type { ToolStatus } from "../../data/types";
import { StatusChip } from "../StatusChip";
import { Card, Mono, Pill, Table } from "../kit";
import type { RegistryRow } from "./rows";

export interface RegistryPageProps {
  rows: readonly RegistryRow[];
  selected?: string;
  revealed?: number;
  emptyNote?: string;
}

const FLOW: readonly { status: ToolStatus; label: string; tone: string }[] = [
  { status: "pending", label: "just submitted", tone: theme.info },
  { status: "verifying", label: "in the gates", tone: theme.info },
  { status: "verified", label: "verified", tone: theme.info },
  { status: "verified_basic", label: "verified, gates skipped", tone: theme.warn },
  { status: "active", label: "active", tone: theme.ok },
];

const SET_ASIDE: readonly ToolStatus[] = ["rejected", "quarantined"];
const STATUSES: readonly ToolStatus[] = ["pending", "verifying", "verified", "verified_basic", "active", "rejected", "quarantined"];

function countStatus(rows: readonly RegistryRow[], status: ToolStatus): number {
  return rows.reduce((total, row) => total + (row.statusCounts[status] ?? 0), 0);
}

const FlowBand: React.FC<{ rows: readonly RegistryRow[] }> = ({ rows }) => (
  <Card pad={18}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 28px" }}>
      <div style={{ flex: "3 1 420px", minWidth: 0 }}>
        <div style={{ marginBottom: 8, fontFamily: fonts.serif, fontStyle: "italic", color: theme.ink3 }}>How far each version has come</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {FLOW.map(({ status, label, tone }) => (
            <div key={status} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 10px", border: `1px solid ${theme.rule}`, borderRadius: 9, background: theme.sheet }}>
              <span style={{ fontFamily: fonts.display, fontSize: 22, fontWeight: 700, color: tone }}>{countStatus(rows, status)}</span>
              <span style={{ fontSize: 13, color: theme.ink2 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex: "1 1 190px", minWidth: 0, paddingLeft: 18, borderLeft: `1px dashed ${theme.rule2}` }}>
        <div style={{ marginBottom: 8, fontFamily: fonts.serif, fontStyle: "italic", color: theme.ink3 }}>Set aside</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {SET_ASIDE.map((status) => (
            <div key={status} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 10px", border: `1px solid ${theme.rule}`, borderRadius: 9, background: theme.sheet }}>
              <span style={{ fontFamily: fonts.display, fontSize: 22, fontWeight: 700, color: status === "rejected" ? theme.bad : theme.warn }}>{countStatus(rows, status)}</span>
              <span style={{ fontSize: 13, color: theme.ink2 }}>{status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </Card>
);

export const RegistryPage: React.FC<RegistryPageProps> = ({ rows, selected, revealed = rows.length, emptyNote = "No tools match." }) => {
  const amount = Math.max(0, Math.min(rows.length, revealed));
  const visible = rows.slice(0, Math.ceil(amount));
  const columns = [146, 78, 92, 206, 84, 242];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 36, lineHeight: 1.12 }}>Registry</h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
        <p style={{ margin: "12px 0 0", color: theme.ink3, fontStyle: "italic" }}>Every tool an agent has forged, and how far each one got.</p>
      </div>
      <FlowBand rows={rows} />
      {visible.length === 0 ? (
        <p style={{ margin: 0, color: theme.ink3 }}>{emptyNote}</p>
      ) : (
        <div style={{ overflow: "hidden", border: `1px solid ${theme.rule}`, borderRadius: 12, boxShadow: theme.panelShadow }}>
          <Table
            head={["tool", "kind", "active", "versions", "success", "description"]}
            widths={columns}
            rows={visible.map((row, i) => {
              const opacity = i === visible.length - 1 ? Math.max(0, Math.min(1, amount - i)) : 1;
              const rowAnchor = rows.length < 6 && i === rows.length - 1 ? `row:${i} row:5` : `row:${i}`;
              return [
                <span key="name" data-anchor={rowAnchor} style={{ fontWeight: 600, opacity, boxShadow: selected === row.name ? `inset 3px 0 ${theme.accent}` : undefined, paddingLeft: selected === row.name ? 6 : 0 }}>{row.name}</span>,
                <span key="kind" style={{ opacity }}>{row.kind}</span>,
                <span key="active" style={{ opacity }}>{row.activeVersion ? <Mono>{row.activeVersion}</Mono> : <span style={{ color: theme.ink3 }}>none</span>}</span>,
                <span key="versions" style={{ display: "flex", flexWrap: "wrap", gap: 4, opacity }}>
                  {STATUSES.filter((status) => (row.statusCounts[status] ?? 0) > 0).map((status) => (
                    <Pill key={status}>{status} {row.statusCounts[status]}</Pill>
                  ))}
                </span>,
                <span key="success" style={{ color: theme.ink3, opacity }}>{globalCopy.notMeasured}</span>,
                <span key="description" style={{ opacity }}>{row.description}</span>,
              ];
            })}
          />
        </div>
      )}
    </div>
  );
};
