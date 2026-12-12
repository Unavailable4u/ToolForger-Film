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
    <div style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.25 }}>Live</div>
    <div style={{ marginTop: 6, fontSize: 14, color: theme.ink3 }}>New ledger events and finished calls, as they happen.</div>
    <div style={{ marginTop: 20, fontSize: 16, fontWeight: 600 }}>Events</div>
    <div style={{ marginTop: 8 }}>
      {rows.length === 0 ? (
        <div style={{ padding: "10px 0", fontSize: 14, color: theme.ink3, borderTop: `1px solid ${theme.rule}` }}>
          No event has appeared on the feed.
        </div>
      ) : (
        rows.map((row, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              height: 34,
              boxSizing: "border-box",
              borderTop: `1px solid ${theme.rule}`,
              fontSize: 14,
            }}
          >
            <span style={{ flex: "none", width: 64, fontFamily: fonts.mono, fontSize: 13, color: theme.ink3 }}>{row.time}</span>
            <span
              style={{
                flex: "none",
                padding: "2px 8px",
                borderRadius: 4,
                border: `1px solid ${alpha(theme.info, 0.6)}`,
                backgroundColor: theme.infoWash,
                fontSize: 12,
                fontWeight: 500,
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
