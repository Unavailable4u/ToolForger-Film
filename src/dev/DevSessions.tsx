import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { globalCopy } from "../config/copy/global";
import { DESK } from "../config/layout";
import { sessionEvents, evidence } from "../data/select";
import { fonts, theme } from "../config/theme";
import { FontsReady } from "../lib/fonts";
import { DashWindow } from "../ui/dash/DashWindow";
import { SessionsPage, type SessionDetail, type SessionRow } from "../ui/pages/SessionsPage";
import type { SessionStep } from "../ui/pages/SessionTimeline";
import { WantedPage } from "../ui/pages/WantedPage";
import { STAGE } from "../config/timeline";

export const DEV_SESSIONS_FRAMES = 150;

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function booleanValue(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function sessionModel(frame: number): { row: SessionRow; detail: SessionDetail } {
  const allEvents = sessionEvents();
  const first = allEvents[0];
  if (!first) throw new Error("DevSessions needs recorded session events");
  const events = allEvents.filter((event) => event.tool === first.tool && event.act === first.act);
  const opened = events.find((event) => event.type === "forge.session.opened");
  const steps = events.filter((event) => event.type === "forge.session.step");
  const rewound = events.find((event) => event.type === "forge.session.rewound");
  const closed = events.find((event) => event.type === "forge.session.closed");
  if (!opened || steps.length < 3 || !rewound || !closed) throw new Error("DevSessions needs the complete recorded session");

  const stage = Math.min(5, Math.floor(frame / 20));
  const visibleStepCount = stage >= 4 ? 3 : stage >= 2 ? 2 : stage >= 1 ? 1 : 0;
  const rewindFacts = rewound.facts;
  const rewindTarget = numberValue(rewindFacts.to_step);
  const timelineSteps: SessionStep[] = steps.slice(0, visibleStepCount).map((event) => {
    const number = numberValue(event.facts.step);
    if (number === null) throw new Error("DevSessions has a session step without a recorded number");
    const discarded = stage >= 3 && event.t < rewound.t && rewindTarget !== null && number > rewindTarget;
    return {
      number,
      timeSeconds: event.t,
      snapshotBytes: numberValue(event.facts.snapshot_bytes),
      discarded,
    };
  });
  const current =
    stage === 0 ? null : stage === 1 ? 0 : stage === 2 || stage === 3 ? 1 : 2;
  const rewindTo = stage === 3 && rewindTarget !== null ? timelineSteps.findIndex((step) => step.number === rewindTarget) : undefined;
  const reveal = stage === 0 || stage === 5 || stage === 3 ? (stage === 0 ? 0 : 1) : (frame % 20) / 19;
  const stepCount =
    stage === 0
      ? 0
      : stage === 1
        ? numberValue(steps[0].facts.step) ?? 0
        : stage === 2
          ? numberValue(steps[1].facts.step) ?? 0
          : stage === 3
            ? rewindTarget ?? 0
            : stage === 4
              ? numberValue(steps[2].facts.step) ?? 0
              : numberValue(closed.facts.steps) ?? 0;
  const isClosed = stage === 5;
  const closeReason = stringValue(closed.facts.reason);
  const secretAudit = stringValue(closed.facts.real_secret_audit);
  const row: SessionRow = {
    id: null,
    tool: first.tool,
    state: isClosed ? "closed" : "open",
    steps: stepCount,
    openedAt: opened.t,
    leftSeconds: null,
    orphaned: null,
    closedReason: closeReason,
  };
  const detail: SessionDetail = {
    openedAt: opened.t,
    closedAt: isClosed ? closed.t : null,
    orphaned: null,
    closedReason: closeReason,
    steps: timelineSteps,
    current,
    rewindTo: rewindTo === undefined || rewindTo < 0 ? undefined : rewindTo,
    reveal,
    audit: isClosed
      ? {
          cleanupOk: booleanValue(closed.facts.cleanup_ok),
          quarantined: booleanValue(closed.facts.quarantined),
          realSecretAudit: secretAudit === "not_measured" ? globalCopy.notMeasured : secretAudit ?? globalCopy.notMeasured,
        }
      : undefined,
  };
  return { row, detail };
}

export const DevSessions: React.FC = () => {
  const frame = useCurrentFrame();
  const showWanted = frame >= 130;
  const { row, detail } = sessionModel(frame);
  const route = showWanted ? "wanted" : "sessions";

  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: DESK.w,
            height: DESK.h,
            transform: `scale(${STAGE.w / DESK.w})`,
            transformOrigin: "0 0",
            fontFamily: fonts.sans,
          }}
        >
          <DashWindow route={route} version={evidence.meta.toolforgeVersion}>
            {showWanted ? (
              <WantedPage rows={[]} enabled={null} retentionDays={null} />
            ) : (
              <SessionsPage rows={[row]} selected={row.tool} detail={detail} />
            )}
          </DashWindow>
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};
