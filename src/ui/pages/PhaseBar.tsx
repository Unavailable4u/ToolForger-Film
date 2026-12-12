import React from "react";
import { fonts, theme } from "../../config/theme";

export interface CallPhase {
  name: string;
  ms: number;
}

const PHASE_COLORS: Record<string, string> = {
  open: theme.info,
  seed: theme.warn,
  restore: theme.ok,
  harness: theme.infoWash,
  audit: theme.bad,
  destroy: theme.ink3,
};

export const PhaseBar: React.FC<{ phases: readonly CallPhase[]; totalMs: number }> = ({ phases, totalMs }) => {
  const segments = phases.filter((phase) => Number.isFinite(phase.ms) && phase.ms > 0);
  if (totalMs <= 0 || segments.length === 0) return null;
  const label = segments.map((phase) => `${phase.name}: ${phase.ms} ms`).join(", ");
  return (
    <div>
      <div
        role="img"
        aria-label={`Where the time of this call went: ${label}`}
        style={{
          display: "flex",
          height: 24,
          borderRadius: 8,
          background: theme.sunken,
          border: `1px solid ${theme.rule}`,
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        {segments.map((phase, index) => (
          <div
            key={`${phase.name}-${index}`}
            title={`${phase.name}: ${phase.ms} ms`}
            style={{
              flex: `0 0 ${Math.max(0, (100 * phase.ms) / totalMs)}%`,
              minWidth: 2,
              height: "100%",
              boxSizing: "border-box",
              borderRight: `2px solid ${theme.raised}`,
              background: PHASE_COLORS[phase.name] ?? theme.ink3,
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginTop: 9, fontFamily: fonts.sans, fontSize: 12, color: theme.ink2 }}>
        {segments.map((phase, index) => (
          <span key={`${phase.name}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: 2, background: PHASE_COLORS[phase.name] ?? theme.ink3 }} />
            {phase.name}
          </span>
        ))}
      </div>
    </div>
  );
};
