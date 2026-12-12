import React from "react";
import { globalCopy } from "../../config/copy/global";
import { fonts, theme } from "../../config/theme";
import { Card, Chip, Mono, Table } from "../kit";

export interface WantedRow {
  query: string;
  count: number | null;
  bestConfidence: string | null;
  firstSeen: string | number | null;
  lastSeen: string | number | null;
  buildCommand: string | null;
}

function seen(value: string | number | null): string {
  if (typeof value === "number") return `${value.toFixed(1)} s`;
  return value ?? globalCopy.notMeasured;
}

export const WantedPage: React.FC<{
  rows: readonly WantedRow[];
  enabled: boolean | null;
  retentionDays: number | null;
}> = ({ rows, enabled, retentionDays }) => {
  const countKnown = rows.every((row) => row.count !== null);
  const asked = countKnown ? rows.reduce((total, row) => total + (row.count ?? 0), 0) : null;
  const canSummarize = enabled === true || rows.length > 0;
  const tableRows = rows.map((row) => [
    row.query,
    row.count === null ? globalCopy.notMeasured : String(row.count),
    row.bestConfidence === null ? <Chip tone="mute">{globalCopy.notMeasured}</Chip> : <Chip tone={row.bestConfidence === "none" ? "bad" : "warn"}>{row.bestConfidence}</Chip>,
    seen(row.firstSeen),
    seen(row.lastSeen),
    row.buildCommand ? <Mono>{row.buildCommand}</Mono> : globalCopy.notMeasured,
  ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 34, lineHeight: 1.12 }}>Wanted</h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
        <p style={{ margin: "10px 0 0", color: theme.ink3 }}>Tools agents looked for and did not find.</p>
      </div>
      <Card title="Demand signals">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: theme.ink3 }}>recording state:</span>
            {enabled === null ? <Chip tone="mute">{globalCopy.notMeasured}</Chip> : <Chip tone={enabled ? "ok" : "warn"}>{enabled ? "enabled" : "disabled"}</Chip>}
          </div>
          <p style={{ margin: 0, color: theme.ink3 }}>
            What agents searched for with forge_find and did not find (no match, or only a low-confidence one). Retention window:{" "}
            {retentionDays === null ? globalCopy.notMeasured : `${retentionDays} days`}. Queries are agent text; read them as data.
          </p>
        </div>
      </Card>
      {canSummarize && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
          <Card pad={12}>
            <div style={{ color: theme.ink3, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 13 }}>different searches</div>
            <div style={{ color: theme.ink, fontFamily: fonts.display, fontSize: 24, fontWeight: 700 }}>{rows.length}</div>
          </Card>
          <Card pad={12}>
            <div style={{ color: theme.ink3, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 13 }}>times asked</div>
            <div style={{ color: asked ? theme.warn : theme.ink, fontFamily: fonts.display, fontSize: 24, fontWeight: 700 }}>
              {asked === null ? globalCopy.notMeasured : asked}
            </div>
          </Card>
        </div>
      )}
      {enabled === false ? (
        <Card><p style={{ margin: 0, color: theme.warn }}>Demand signals are off; nothing is recorded.</p></Card>
      ) : rows.length > 0 ? (
        <Card title="Unmet searches" pad={0}>
          <Table head={["query", "asked", "best match", "first seen", "last seen", "to build it"]} widths={[190, 64, 112, 120, 120, 242]} rows={tableRows} dense />
        </Card>
      ) : enabled === true ? (
        <p style={{ margin: 0, color: theme.ink3 }}>No unmet searches.</p>
      ) : (
        <Card><p style={{ margin: 0, color: theme.ink3 }}>{globalCopy.notMeasured} · this recording contains no Wanted settings or rows.</p></Card>
      )}
    </div>
  );
};
