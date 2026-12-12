import React from "react";
import { fonts, theme } from "../../config/theme";
import { globalCopy } from "../../config/copy/global";
import { Card, Table } from "../kit";

function permissionText(value: unknown): string {
  if (value === undefined || value === null) return globalCopy.notMeasured;
  if (typeof value === "string") return value || "none";
  if (Array.isArray(value)) {
    const items = value.filter((item): item is string => typeof item === "string");
    return items.length > 0 ? items.join(", ") : value.length === 0 ? "none" : globalCopy.notMeasured;
  }
  return globalCopy.notMeasured;
}

export const PermList: React.FC<{ perms: Record<string, unknown> }> = ({ perms }) => {
  const browser = typeof perms.browser === "boolean" ? (perms.browser ? "drives a headless browser through the egress proxy" : "no") : globalCopy.notMeasured;
  const programs = Array.isArray(perms.programs) ? perms.programs.filter((item): item is string => typeof item === "string") : [];
  const rows: readonly (readonly React.ReactNode[])[] = [
    ["network", permissionText(perms.network)],
    ["secrets", permissionText(perms.secrets)],
    ["browser", browser],
    ...(programs.length > 0 ? [["programs", `drives ${programs.join(", ")} in a desktop sandbox with no network`] as const] : []),
  ];
  return (
    <Card title="Permissions">
      <div style={{ fontFamily: fonts.sans, color: theme.ink }}>
        <Table head={["permission", "asked for"]} widths={[180, 628]} rows={rows} dense />
      </div>
    </Card>
  );
};
