import React from "react";
import { alpha, fonts, hatch, theme } from "../config/theme";
import { FPS } from "../config/timeline";
import type { ToolStatus } from "../data/types";
import { clamp01 } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";
import { spr } from "../lib/spring";

export interface PackageFile {
  path: string;
  bytes: number;
  lines?: number;
}

export interface PackageCardProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  name: string;
  version: string;
  files: readonly PackageFile[];
  sizeBytes: number | null;
  state: ToolStatus;
  codeHead?: readonly string[];
  withheld?: boolean;
  start?: number;
  codeRows?: number;
}

interface Tone {
  color: string;
  wash: string;
  border: "solid" | "dashed";
  hatched: boolean;
}

const TONES: Record<ToolStatus, Tone> = {
  pending: { color: theme.ink3, wash: theme.sunken, border: "dashed", hatched: false },
  verifying: { color: theme.info, wash: theme.infoWash, border: "solid", hatched: false },
  verified_basic: { color: theme.warn, wash: theme.warnWash, border: "solid", hatched: false },
  verified: { color: theme.ok, wash: theme.okWash, border: "solid", hatched: false },
  active: { color: theme.ok, wash: theme.okWash, border: "solid", hatched: false },
  rejected: { color: theme.bad, wash: theme.badWash, border: "solid", hatched: true },
  quarantined: { color: theme.bad, wash: theme.badWash, border: "solid", hatched: true },
};

const CODE_LINE = 28;

function formatBytes(n: number): string {
  return n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`;
}

const labelRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  fontFamily: fonts.mono,
  fontSize: 20,
  letterSpacing: "0.04em",
  color: theme.ink3,
};

export const PackageCard: React.FC<PackageCardProps> = ({
  frame,
  x,
  y,
  w,
  name,
  version,
  files,
  sizeBytes,
  state,
  codeHead,
  withheld = false,
  start = 0,
  codeRows = 8,
}) => {
  const tone = TONES[state];
  const edge = alpha(tone.color, 0.5);
  const enter = riseStyle(riseProgress(frame, start, 12), 18);
  const pop = spr(frame, FPS, start + 8, "uiPop");
  const lines = codeHead ? codeHead.slice(0, codeRows) : [];
  const hasCode = lines.length > 0;
  const showWithheld = !hasCode && withheld;
  const codeStart = start + 12 + files.length * 3;
  const boxHeight = codeRows * CODE_LINE + 20;

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, ...enter }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          height: 40,
          padding: "0 22px",
          fontFamily: fonts.mono,
          fontSize: 20,
          letterSpacing: "0.06em",
          color: theme.ink2,
          background: theme.raised,
          border: `1px solid ${edge}`,
          borderBottom: "none",
          borderRadius: "10px 10px 0 0",
        }}
      >
        package
      </div>
      <div
        style={{
          background: theme.raised,
          border: `1px solid ${edge}`,
          borderRadius: "0 14px 14px 14px",
          boxShadow: theme.panelShadow,
          padding: 28,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, minWidth: 0 }}>
            <span
              style={{
                fontFamily: fonts.mono,
                fontWeight: 700,
                fontSize: 32,
                color: theme.ink,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {name}
            </span>
            <span style={{ fontFamily: fonts.mono, fontSize: 24, color: theme.ink3, flex: "none" }}>{version}</span>
          </div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              flex: "none",
              height: 36,
              padding: "0 16px",
              borderRadius: 18,
              border: `1px ${tone.border} ${alpha(tone.color, 0.7)}`,
              backgroundColor: tone.wash,
              backgroundImage: tone.hatched ? hatch(tone.color, 0.22) : "none",
              fontFamily: fonts.mono,
              fontWeight: 700,
              fontSize: 20,
              color: theme.ink,
              whiteSpace: "nowrap",
              opacity: clamp01(pop),
              transform: `scale(${(0.9 + 0.1 * pop).toFixed(4)})`,
              transformOrigin: "right center",
            }}
          >
            {state}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ ...labelRow, paddingBottom: 8 }}>
            <span>files</span>
            <span>{files.length}</span>
          </div>
          {files.map((file, i) => (
            <div
              key={file.path}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: 16,
                padding: "8px 0",
                borderTop: `1px solid ${theme.rule}`,
                fontFamily: fonts.mono,
                fontSize: 22,
                color: theme.ink,
                ...riseStyle(riseProgress(frame, start + 10 + i * 3), 10),
              }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.path}</span>
              <span style={{ flex: "none", color: theme.ink2 }}>{formatBytes(file.bytes)}</span>
            </div>
          ))}
          <div
            style={{
              ...labelRow,
              padding: "8px 0 0",
              borderTop: `1px solid ${theme.rule}`,
              fontSize: 22,
              ...riseStyle(riseProgress(frame, start + 10 + files.length * 3), 10),
            }}
          >
            <span>size</span>
            <span style={{ color: sizeBytes === null ? theme.ink3 : theme.ink }}>
              {sizeBytes === null ? "not measured" : formatBytes(sizeBytes)}
            </span>
          </div>
        </div>

        {hasCode ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={labelRow}>
              <span>source</span>
              <span>{`first ${lines.length} lines`}</span>
            </div>
            <div
              style={{
                background: theme.sunken,
                border: `1px solid ${theme.rule}`,
                borderRadius: 10,
                padding: "10px 0",
                overflow: "hidden",
              }}
            >
              {lines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    height: CODE_LINE,
                    alignItems: "center",
                    fontFamily: fonts.mono,
                    fontSize: 20,
                    whiteSpace: "pre",
                    ...riseStyle(riseProgress(frame, codeStart + i, 8), 6),
                  }}
                >
                  <span style={{ flex: "none", width: 48, paddingRight: 14, textAlign: "right", color: theme.ink3 }}>{i + 1}</span>
                  <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", color: theme.ink2 }}>
                    {line.length ? line : " "}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {showWithheld ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={labelRow}>
              <span>source</span>
              <span>withheld</span>
            </div>
            <div
              style={{
                height: boxHeight,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                borderRadius: 10,
                border: `1px dashed ${theme.rule2}`,
                backgroundColor: theme.sunken,
                backgroundImage: hatch(theme.ink3, 0.22),
                fontFamily: fonts.mono,
                ...riseStyle(riseProgress(frame, codeStart, 10), 8),
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 26, color: theme.ink }}>source withheld</span>
              <span style={{ fontSize: 20, color: theme.ink2 }}>not shown in this film</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
