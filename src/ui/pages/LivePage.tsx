import React from "react";
import { alpha, fonts, theme } from "../../config/theme";

export interface LiveRow {
  time: string;
  kind: string;
  subject: string;
}

export interface LivePageProps {
  rows: readonly LiveRow[];
}

export const LivePage: React.FC<LivePageProps> = ({ rows }) => (
  <div style={{ fontFamily: fonts.sans, color: theme.ink }}>
    <div style={{ fontFamily: fonts.display, fontSize: 30, fontWeight: 700, lineHeight: 1.12 }}>Live</div>
    <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
    <div style={{ marginTop: 12, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 16, color: theme.ink3 }}>
      New ledger events and finished calls, as they happen.
    </div>
    <div style={{ marginTop: 24, fontFamily: fonts.display, fontSize: 20, fontWeight: 700 }}>Events</div>
    <div style={{ marginTop: 10, background: theme.raised, border: `1px solid ${theme.rule}`, borderRadius: 12, boxShadow: theme.panelShadow }}>
      {rows.length === 0 ? (
        <div style={{ padding: "14px 18px", fontSize: 15, color: theme.ink3 }}>
          No event has appeared on the feed.
        </div>
      ) : (
        rows.map((row, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              minHeight: 42,
              boxSizing: "border-box",
              borderTop: `1px solid ${theme.rule}`,
              padding: "6px 16px",
              fontSize: 15,
            }}
          >
            <span style={{ flex: "none", width: 64, fontFamily: fonts.mono, fontSize: 12, color: theme.ink3 }}>{row.time}</span>
            <span
              style={{
                flex: "none",
                padding: "2px 8px",
                borderRadius: 999,
                border: `1px solid ${alpha(theme.info, 0.6)}`,
                backgroundColor: theme.infoWash,
                fontSize: 13,
                fontWeight: 600,
                color: theme.info,
                whiteSpace: "nowrap",
              }}
            >
              {row.kind}
            </span>
            <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: theme.ink }}>
              {row.subject}
            </span>
          </div>
        ))
      )}
    </div>
  </div>
);
