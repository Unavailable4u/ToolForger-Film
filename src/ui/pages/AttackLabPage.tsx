import React from "react";
import { globalCopy } from "../../config/copy/global";
import { fonts, theme } from "../../config/theme";
import { Card, Chip, Mono, Table } from "../kit";
import { Intervals, wilsonInterval } from "./Intervals";

type Verdict = "contained" | "breached" | "inconclusive" | "skipped";

interface AttackResultRow {
  id: string;
  title: string;
  verdict: Verdict;
  evidence: unknown;
  checks: readonly unknown[];
  seconds: number | null;
}

interface AttackReport {
  generatedAt: string | null;
  toolforge: string | null;
  docker: string | null;
  footer: string | null;
  summary: Partial<Record<Verdict, number>>;
  results: readonly AttackResultRow[];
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

function verdictValue(value: unknown): Verdict | null {
  return value === "contained" || value === "breached" || value === "inconclusive" || value === "skipped" ? value : null;
}

function valueText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value === null || value === undefined) return globalCopy.notMeasured;
  return JSON.stringify(value) ?? globalCopy.notMeasured;
}

function parseReport(value: unknown): AttackReport | null {
  const doc = record(value);
  if (!doc || !Array.isArray(doc.results)) return null;
  const results: AttackResultRow[] = [];
  for (const raw of doc.results) {
    const row = record(raw);
    if (!row) return null;
    const verdict = verdictValue(row.verdict);
    const id = stringValue(row.id);
    if (!verdict || !id) return null;
    results.push({
      id,
      title: stringValue(row.title) ?? id,
      verdict,
      evidence: row.evidence,
      checks: Array.isArray(row.checks) ? row.checks : [],
      seconds: numberValue(row.seconds),
    });
  }
  const rawSummary = record(doc.summary);
  const summary: Partial<Record<Verdict, number>> = {};
  for (const verdict of ["contained", "breached", "inconclusive", "skipped"] as const) {
    const count = numberValue(rawSummary?.[verdict]);
    if (count !== null) summary[verdict] = count;
  }
  return {
    generatedAt: stringValue(doc.generated_at),
    toolforge: stringValue(doc.toolforge),
    docker: stringValue(doc.docker),
    footer: stringValue(doc.footer),
    summary,
    results,
  };
}

function verdictTone(verdict: Verdict): "ok" | "bad" | "warn" {
  if (verdict === "contained") return "ok";
  if (verdict === "breached") return "bad";
  return "warn";
}

function reportCounts(report: AttackReport): { contained: number; attempted: number } | null {
  if (report.results.some((result) => !verdictValue(result.verdict))) return null;
  const contained = report.results.filter((result) => result.verdict === "contained").length;
  const attempted = report.results.filter((result) => result.verdict !== "skipped").length;
  return { contained, attempted };
}

function checkCell(checks: readonly unknown[]): React.ReactNode {
  if (checks.length === 0) return globalCopy.notMeasured;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {checks.map((raw, index) => {
        const check = record(raw);
        if (!check) return <span key={index}>{valueText(raw)}</span>;
        const status = stringValue(check.status) ?? globalCopy.notMeasured;
        const tone = status === "pass" ? "ok" : status === "fail" ? "bad" : "warn";
        const label = stringValue(check.label) ?? globalCopy.notMeasured;
        const detail = stringValue(check.detail);
        return (
          <div key={index} style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
            <Chip tone={tone}>{status}</Chip>
            <span>{label}{detail ? `: ${detail}` : ""}</span>
          </div>
        );
      })}
    </div>
  );
}

export const AttackLabPage: React.FC<{
  catalogueSize: number;
  results?: unknown | null;
}> = ({ catalogueSize, results = null }) => {
  const report = parseReport(results);
  const counts = report ? reportCounts(report) : null;
  const interval = counts && counts.attempted > 0 ? wilsonInterval(counts.contained, counts.attempted) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 34, lineHeight: 1.12 }}>Attack Lab</h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
        <p style={{ margin: "8px 0 0", color: theme.ink3 }}>The catalogue is finite; only stored run evidence can establish what happened.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
        <Card pad={10}>
          <div style={{ color: theme.ink3, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 13 }}>catalogue size</div>
          <div style={{ color: theme.ink, fontFamily: fonts.display, fontSize: 30, fontWeight: 700 }}>{catalogueSize}</div>
        </Card>
        <Card pad={10}>
          <div style={{ color: theme.ink3, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 13 }}>attack results</div>
          <div style={{ color: theme.ink3, fontFamily: fonts.display, fontSize: 24, fontWeight: 700 }}>
            {report ? report.results.length : globalCopy.notMeasured}
          </div>
        </Card>
      </div>
      {report ? (
        <Card title="Recorded run" pad={10}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            {(["contained", "breached", "inconclusive", "skipped"] as const).map((verdict) => (
              <Chip key={verdict} tone={verdictTone(verdict)}>
                {`${verdict} ${report.summary[verdict] === undefined ? globalCopy.notMeasured : report.summary[verdict]}`}
              </Chip>
            ))}
          </div>
          <div style={{ color: theme.ink3, fontSize: 12, marginBottom: 8 }}>
            {[
              report.generatedAt,
              report.toolforge ? `ToolForge ${report.toolforge}` : null,
              report.docker ? `Docker ${report.docker}` : null,
            ]
              .filter((part): part is string => part !== null)
              .join(" · ") || globalCopy.notMeasured}
          </div>
          <Intervals
            title="Containment rate"
            rows={[
              {
                label: "contained, of attempted",
                n: counts?.attempted ?? null,
                rate: counts && counts.attempted > 0 ? counts.contained / counts.attempted : null,
                interval,
              },
            ]}
          />
          <div style={{ overflowX: "auto", marginTop: 8 }}>
            <Table
              head={["attack", "verdict", "evidence and checks", "seconds"]}
              widths={[180, 110, 470, 88]}
              rows={report.results.map((result) => [
                <div key="attack"><Mono>{result.id}</Mono><div>{result.title}</div></div>,
                <Chip key="verdict" tone={verdictTone(result.verdict)}>{result.verdict}</Chip>,
                <div key="evidence">
                  <div>{valueText(result.evidence)}</div>
                  {checkCell(result.checks)}
                </div>,
                result.seconds === null ? globalCopy.notMeasured : String(result.seconds),
              ])}
              dense
            />
          </div>
          {report.footer && <p style={{ margin: "8px 0 0", color: theme.ink3 }}>{report.footer}</p>}
        </Card>
      ) : (
        <>
          <Intervals
            title="Containment rate"
            rows={[{ label: "contained, of attempted", n: null, rate: null, interval: null }]}
          />
        </>
      )}
    </div>
  );
};
