import React from "react";
import { fonts, theme } from "../../config/theme";
import { globalCopy } from "../../config/copy/global";
import { StatusChip } from "../StatusChip";
import { Card, Mono, Table } from "../kit";
import type { RegistryRow } from "./rows";

export interface ToolPageProps {
  model: RegistryRow;
}

export const ToolPage: React.FC<ToolPageProps> = ({ model }) => {
  const lineage = model.versions.filter((version) => version.parentVersion !== null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 36, lineHeight: 1.12 }}>{model.name}</h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
        <p style={{ margin: "12px 0 0", color: theme.ink3 }}>{model.description}</p>
        <p style={{ margin: "8px 0 0" }}>active version: {model.activeVersion ? <Mono>{model.activeVersion}</Mono> : <span style={{ color: theme.ink3 }}>none</span>}</p>
      </div>
      <Card title="Versions" pad={0}>
        <Table
          head={["version", "status", "kind", "derived from", "submitted", "by", "success"]}
          widths={[82, 132, 90, 112, 124, 92, 216]}
          rows={model.versions.map((version) => [
            <Mono key="version">{version.version}</Mono>,
            <StatusChip key="status" status={version.status} />,
            version.kind,
            version.parentVersion ? <Mono>{version.parentVersion}</Mono> : globalCopy.notMeasured,
            `${version.submittedAt.toFixed(1)} s`,
            version.submittedBy ?? globalCopy.notMeasured,
            globalCopy.notMeasured,
          ])}
        />
      </Card>
      <Card title="Lineage">
        {lineage.length === 0 ? (
          <p style={{ margin: 0, color: theme.ink3 }}>{globalCopy.notMeasured}</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {lineage.map((version) => (
              <div key={version.tool} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Mono>{version.parentVersion}</Mono><span style={{ color: theme.accent }}>→</span><Mono>{version.version}</Mono>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
