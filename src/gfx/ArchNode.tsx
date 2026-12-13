import React from "react";
import { fonts, theme } from "../config/theme";
import type { ArchNodeSpec } from "./archLayout";

export interface ArchNodeProps {
  spec: ArchNodeSpec;
  reveal: number;
  dim: number;
  focused: boolean;
}

export const ArchNode: React.FC<ArchNodeProps> = ({ spec, reveal, dim, focused }) => {
  const human = spec.kind === "human";
  const wall = spec.kind === "sandbox";
  const optional = spec.kind === "partner";
  const border = focused ? theme.accent : human ? theme.warn : wall ? theme.ink2 : optional ? theme.ink : theme.rule2;
  return (
    <div
      style={{
        position: "absolute",
        left: spec.x,
        top: spec.y + (1 - reveal) * 14,
        width: spec.w,
        height: spec.h,
        boxSizing: "border-box",
        padding: "0 20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 8,
        borderRadius: 10,
        borderWidth: wall || human || optional || focused ? 3 : 1.5,
        borderStyle: human || optional ? "dashed" : "solid",
        borderColor: border,
        background: human ? theme.warnWash : theme.raised,
        backgroundImage: human ? theme.hatchWarn : undefined,
        opacity: reveal * dim,
      }}
    >
      <div
        style={{
          fontFamily: fonts.sans,
          fontSize: 26,
          fontWeight: 600,
          lineHeight: 1.2,
          color: human ? theme.warn : theme.ink,
        }}
      >
        {spec.label}
      </div>
      {spec.sub !== undefined && (
        <div style={{ fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.25, color: theme.ink3 }}>{spec.sub}</div>
      )}
      {spec.note !== undefined && (
        <div style={{ fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.25, color: theme.ink2 }}>{spec.note}</div>
      )}
    </div>
  );
};
