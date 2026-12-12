import React from "react";
import { fonts, theme } from "../../config/theme";
import { globalCopy } from "../../config/copy/global";
import { Card, Mono, Pill, Table } from "../kit";
import type { ApprovalDetailModel, ApprovalPermissionChange } from "./rows";

export interface ApprovalDetailPageProps {
  model: ApprovalDetailModel;
}

function changes(value: ApprovalPermissionChange | undefined): React.ReactNode {
  if (!value) return <span style={{ color: theme.ink3 }}>{globalCopy.notMeasured}</span>;
  const items = [
    ...value.added.map((item) => ({ prefix: "+", text: item, color: theme.ok })),
    ...value.kept.map((item) => ({ prefix: "=", text: item, color: theme.ink3 })),
    ...value.removed.map((item) => ({ prefix: "−", text: item, color: theme.bad })),
  ];
  return items.length === 0 ? <span style={{ color: theme.ink3 }}>none</span> : (
    <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {items.map((item, index) => <Pill key={`${item.prefix}-${item.text}-${index}`}><span style={{ color: item.color, fontFamily: fonts.mono }}>{item.prefix} {item.text}</span></Pill>)}
    </span>
  );
}

export const ApprovalDetailPage: React.FC<ApprovalDetailPageProps> = ({ model }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16, color: theme.ink }}>
    <div>
      <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 34, lineHeight: 1.12 }}>Approval request <Mono>{model.id}</Mono> · {model.label}</h2>
      <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
      <p style={{ margin: "12px 0 0", color: theme.ink3 }}>
        <Pill>{model.status}</Pill> version is <Pill>{model.versionStatus ?? globalCopy.notMeasured}</Pill>
      </p>
    </div>
    <Card title={`What it asks for${model.againstVersion ? ` (compared with ${model.againstVersion})` : " (no active version to compare with)"}`}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, borderBottom: `1px solid ${theme.rule}`, paddingBottom: 8 }}>
          <strong style={{ width: 90, color: theme.ink3 }}>network</strong>{changes(model.permissions?.network)}
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <strong style={{ width: 90, color: theme.ink3 }}>secrets</strong>{changes(model.permissions?.secrets)}
        </div>
      </div>
    </Card>
    {model.description !== undefined && (
      <Card title="Description">
        <p style={{ margin: 0 }}>
          {model.descriptionFlagged && <Pill>flagged</Pill>} {model.description}
        </p>
      </Card>
    )}
    {model.brokers && Object.keys(model.brokers).length > 0 && (
      <Card title="Secret brokers">
        <Table head={["secret", "broker"]} widths={[500, 348]} rows={Object.entries(model.brokers).map(([name, configured]) => [name, configured ? "configured" : <span style={{ color: theme.warn }}>not configured</span>])} />
      </Card>
    )}
    {model.liveExamples !== undefined && (
      <Card>
        <p style={{ margin: 0 }}>{model.liveExamples} live example(s). Approving them needs a sandbox, which a web request does not start.</p>
      </Card>
    )}
    {model.skippedGates && model.skippedGates.length > 0 && (
      <Card title="Skipped gates"><p style={{ margin: 0 }}><Pill>{model.skippedGates.join(", ")}</Pill></p></Card>
    )}
    {model.gates && model.gates.length > 0 && (
      <Card title="Gates">
        <Table head={["gate", "status", "summary"]} widths={[140, 150, 558]} rows={model.gates.map((gate) => [gate.gate, gate.status, gate.summary])} />
      </Card>
    )}
    {model.plan && model.plan.length > 0 && <Card title="Plan steps"><ol style={{ margin: 0, paddingLeft: 22 }}>{model.plan.map((step, index) => <li key={index}>{step}</li>)}</ol></Card>}
    {model.limits && model.limits.length > 0 && <Card title="What the network allowance does not stop"><ul style={{ margin: 0, paddingLeft: 22 }}>{model.limits.map((limit, index) => <li key={index}>{limit}</li>)}</ul></Card>}
    {model.status === "pending" && <p style={{ margin: 0, color: theme.warn }}>{globalCopy.scriptedOperator}: decision pending.</p>}
  </div>
);
