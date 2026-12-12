import React from "react";
import { fonts } from "../config/theme";
import type { ToolStatus } from "../data/types";
import { TONES, type Tone } from "./kit";

const STATUS_TONE: Record<ToolStatus, Tone> = {
  pending: "mute",
  verifying: "info",
  verified_basic: "warn",
  verified: "ok",
  active: "ok",
  rejected: "bad",
  quarantined: "bad",
};

export const StatusChip: React.FC<{ status: ToolStatus }> = ({ status }) => {
  const t = TONES[STATUS_TONE[status]];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: fonts.sans,
        fontSize: 14,
        fontWeight: 600,
        fontVariantCaps: "all-small-caps",
        letterSpacing: "0.06em",
        lineHeight: 1,
        padding: "5px 10px",
        borderRadius: 999,
        border: `1px solid ${t.border}`,
        color: t.fg,
        backgroundColor: t.wash,
        backgroundImage: t.hatch ?? undefined,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.fg, flex: "none" }} />
      {status.replace(/_/g, " ")}
    </span>
  );
};
