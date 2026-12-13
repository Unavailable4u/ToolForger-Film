import React from "react";
import { useVideoConfig } from "remotion";
import { fonts, theme } from "../../config/theme";
import { riseProgress, riseStyle } from "../../lib/rise";
import { spr } from "../../lib/spring";

export type ResultStatus = "agreed" | "disagreed" | "skipped";

export type StateTone = "ok" | "bad" | "skipped" | "info";

export const STATE_STYLES: Record<StateTone, { fg: string; wash: string; line: "solid" | "dashed"; hatch: string | undefined }> = {
  ok: { fg: theme.ok, wash: theme.okWash, line: "solid", hatch: undefined },
  bad: { fg: theme.bad, wash: theme.badWash, line: "solid", hatch: theme.hatchBad },
  skipped: { fg: theme.warn, wash: theme.warnWash, line: "dashed", hatch: undefined },
  info: { fg: theme.info, wash: theme.infoWash, line: "solid", hatch: undefined },
};

const TONE_OF: Record<ResultStatus, StateTone> = { agreed: "ok", disagreed: "bad", skipped: "skipped" };

export interface ResultStampProps {
  frame: number;
  status: ResultStatus;
  summary?: string;
  x: number;
  y: number;
  w?: number;
  from?: number;
}

export const ResultStamp: React.FC<ResultStampProps> = ({ frame, status, summary, x, y, w = 520, from = 0 }) => {
  const { fps } = useVideoConfig();
  if (frame < from) return null;
  const style = STATE_STYLES[TONE_OF[status]];
  const land = spr(frame, fps, from, "settle");
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 140,
          boxSizing: "border-box",
          borderRadius: 16,
          border: `6px ${style.line} ${style.fg}`,
          backgroundColor: style.wash,
          backgroundImage: style.hatch,
          color: style.fg,
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: 76,
          opacity: Math.min(1, land * 1.6),
          transform: `scale(${(1.18 - 0.18 * land).toFixed(4)}) rotate(-2deg)`,
        }}
      >
        {status}
      </div>
      {summary ? (
        <div
          style={{
            marginTop: 28,
            textAlign: "center",
            fontFamily: fonts.sans,
            fontSize: 30,
            lineHeight: 1.35,
            color: theme.ink2,
            ...riseStyle(riseProgress(frame, from + 10)),
          }}
        >
          {summary}
        </div>
      ) : null}
    </div>
  );
};
