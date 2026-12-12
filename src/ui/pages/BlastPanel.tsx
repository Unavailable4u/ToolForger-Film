import React from "react";
import { globalCopy } from "../../config/copy/global";
import { fonts, theme } from "../../config/theme";
import { BlastRadius, type BlastModel } from "../../gfx/BlastRadius";
import { Card, Chip, Pill } from "../kit";

export interface BlastReportModel {
  stored: boolean;
  status?: string;
  summary?: string;
  violations?: readonly string[];
  notMeasured?: readonly string[];
  ledgerVerified?: boolean | null;
  model?: BlastModel | null;
}

function reportTone(status: string | undefined): "mute" | "ok" | "bad" | "warn" {
  if (status === "contained") return "ok";
  if (status === "violation_seen") return "bad";
  if (status === "incomplete") return "warn";
  return "mute";
}

export const BlastPanel: React.FC<{ report: BlastReportModel | null; reveal: number }> = ({ report, reveal }) => {
  const model = report?.stored ? report.model ?? null : null;
  const amount = Math.max(0, Math.min(1, reveal));
  const visibleModel =
    model && model.rows.length > 0
      ? { ...model, rows: model.rows.slice(0, Math.ceil(amount * model.rows.length)) }
      : null;

  return (
    <Card title="Blast Radius">
      {!report?.stored ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: theme.ink3, fontFamily: fonts.sans }}>
          <Chip tone="warn">{globalCopy.notMeasured}</Chip>
          <span>No report stored.</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, fontFamily: fonts.sans, color: theme.ink }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <Chip tone={reportTone(report.status)}>{report.status ?? globalCopy.notMeasured}</Chip>
            <span>{report.summary ?? globalCopy.notMeasured}</span>
          </div>
          {report.violations && report.violations.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: 22, color: theme.bad }}>
              {report.violations.map((violation, index) => <li key={`${violation}-${index}`}>{violation}</li>)}
            </ul>
          )}
          {report.notMeasured && report.notMeasured.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
              <span style={{ color: theme.ink3, fontStyle: "italic" }}>not measured:</span>
              {report.notMeasured.map((item, index) => <Pill key={`${item}-${index}`}>{item}</Pill>)}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: theme.ink3 }}>ledger verified:</span>
            {report.ledgerVerified === true ? <Chip tone="ok">yes</Chip> : <Chip tone="warn">{report.ledgerVerified === false ? "not verified in this report" : globalCopy.notMeasured}</Chip>}
          </div>
          {visibleModel ? (
            <BlastRadius model={visibleModel} />
          ) : (
            <p style={{ margin: 0, color: theme.ink3, fontStyle: "italic" }}>
              {model ? globalCopy.notMeasured : "No dimension data in this report."}
            </p>
          )}
        </div>
      )}
    </Card>
  );
};
