import React from "react";
import { fonts, theme } from "../../config/theme";

export interface SessionStep {
  number: number;
  timeSeconds: number;
  snapshotBytes: number | null;
  discarded?: boolean;
}

export interface SessionTimelineProps {
  steps: readonly SessionStep[];
  current: number | null;
  rewindTo?: number;
  reveal: number;
}

export const SessionTimeline: React.FC<SessionTimelineProps> = ({ steps, current, rewindTo, reveal }) => {
  const amount = Math.max(0, Math.min(1, reveal));
  const visible = steps.slice(0, Math.ceil(amount * steps.length));
  const width = 808;
  const left = 54;
  const right = width - 54;
  const gap = visible.length > 1 ? (right - left) / (visible.length - 1) : 0;
  const xAt = (index: number): number => (visible.length > 1 ? left + index * gap : width / 2);
  const canDrawRewind = rewindTo !== undefined && current !== null && current < visible.length && rewindTo < visible.length;
  return (
    <div style={{ border: `1px solid ${theme.rule}`, borderRadius: 10, padding: 12, background: theme.sheet }}>
      {visible.length === 0 ? (
        <p style={{ margin: 0, color: theme.ink3, fontStyle: "italic" }}>No steps recorded yet.</p>
      ) : (
        <svg
          role="img"
          aria-label={`Session steps: ${visible.map((step) => `step ${step.number}`).join(", ")}`}
          viewBox={`0 0 ${width} 148`}
          style={{ display: "block", width: "100%", height: "auto" }}
        >
          <title>Session steps and snapshots</title>
          <line x1={left} y1={66} x2={right} y2={66} stroke={theme.rule2} strokeWidth={2} />
          {visible.map((step, index) => {
            const x = xAt(index);
            const discarded = step.discarded === true || (rewindTo !== undefined && current !== null && index > rewindTo && index <= current);
            const isCurrent = current === index;
            const color = isCurrent ? theme.info : discarded ? theme.ink3 : theme.ink2;
            return (
              <g key={`${step.number}-${step.timeSeconds}-${index}`} opacity={discarded ? 0.48 : 1}>
                <line x1={x} y1={61} x2={x} y2={72} stroke={color} strokeWidth={2} />
                <circle cx={x} cy={66} r={20} fill={isCurrent ? theme.info : theme.raised} stroke={color} strokeWidth={2} strokeDasharray={discarded ? "4 3" : undefined} />
                <text x={x} y={71} textAnchor="middle" fill={isCurrent ? theme.onAccent : color} fontFamily={fonts.mono} fontSize={14} fontWeight={700}>
                  {step.number}
                </text>
                <text x={x} y={25} textAnchor="middle" fill={theme.ink3} fontFamily={fonts.sans} fontSize={12}>
                  {`${step.timeSeconds.toFixed(1)} s`}
                </text>
                <line x1={x} y1={88} x2={x} y2={102} stroke={theme.rule2} strokeWidth={2} />
                <text x={x} y={121} textAnchor="middle" fill={theme.ink2} fontFamily={fonts.mono} fontSize={12}>
                  {step.snapshotBytes === null ? "snapshot not measured" : `${step.snapshotBytes} B`}
                </text>
                {discarded && (
                  <text x={x} y={142} textAnchor="middle" fill={theme.ink3} fontFamily={fonts.sans} fontSize={11}>
                    discarded
                  </text>
                )}
              </g>
            );
          })}
          {canDrawRewind && current !== null && rewindTo !== undefined && (
            <g fill="none" stroke={theme.warn} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d={`M${xAt(current)} 44 Q${(xAt(current) + xAt(rewindTo)) / 2} 7 ${xAt(rewindTo)} 44`} />
              <path d={`M${xAt(rewindTo) + 7} 39 L${xAt(rewindTo)} 44 L${xAt(rewindTo) + 8} 49`} />
              <text x={(xAt(current) + xAt(rewindTo)) / 2} y={15} textAnchor="middle" fill={theme.warn} stroke="none" fontFamily={fonts.sans} fontSize={12}>
                rewind
              </text>
            </g>
          )}
        </svg>
      )}
    </div>
  );
};
