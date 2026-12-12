import React from "react";
import { fonts, theme } from "../../config/theme";
import { globalCopy } from "../../config/copy/global";
import { Card, Chip, Mono, Table } from "../kit";
import { PhaseBar, type CallPhase } from "./PhaseBar";

const PHASE_NOTES: Record<string, string> = {
  open: "the sandbox is created",
  seed: "decoy credentials are planted",
  restore: "the package and files are copied in",
  harness: "the tool runs (this is the call's duration_ms)",
  audit: "the sandbox is read for what it did",
  destroy: "the container is removed",
};

const PHASE_ORDER = ["open", "seed", "restore", "harness", "audit", "destroy"];

export interface CallPageModel {
  id?: string | number;
  toolLabel: string;
  act: string;
  timeSeconds: number;
  ok: boolean | null;
  errorClass?: string;
  session?: string | null;
  durationMs?: number | null;
  totalMs?: number | null;
  phases?: readonly CallPhase[];
  unattributedMs?: number | null;
}

export const CallPage: React.FC<{ model: CallPageModel }> = ({ model }) => {
  const hasPhases = model.phases !== undefined && model.phases.length > 0;
  const total = model.totalMs ?? null;
  const phases = (model.phases ?? []).slice().sort((a, b) => {
    const aIndex = PHASE_ORDER.indexOf(a.name);
    const bIndex = PHASE_ORDER.indexOf(b.name);
    if (aIndex < 0 && bIndex < 0) return a.name.localeCompare(b.name);
    if (aIndex < 0) return 1;
    if (bIndex < 0) return -1;
    return aIndex - bIndex;
  });
  const phaseRows = hasPhases
    ? phases.map((phase) => [
        phase.name,
        String(phase.ms),
        total !== null && total > 0 ? `${Math.round((1000 * phase.ms) / total) / 10}%` : "",
        PHASE_NOTES[phase.name] ?? "recorded phase",
      ])
    : [];
  if (model.unattributedMs !== undefined && model.unattributedMs !== null && model.unattributedMs > 0) {
    phaseRows.push([
      "not in a phase",
      String(model.unattributedMs),
      total !== null && total > 0 ? `${Math.round((1000 * model.unattributedMs) / total) / 10}%` : "",
      "the sandbox could not split its close, or the runner's own bookkeeping",
    ]);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 34, lineHeight: 1.12 }}>
          {model.id === undefined ? "Call detail" : `Call ${model.id}`}
        </h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
      </div>
      <Card title={model.toolLabel}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Mono>{model.act}</Mono>
          <span style={{ color: theme.ink3 }}>· {model.timeSeconds.toFixed(1)} s</span>
          {model.ok === null ? <Chip tone="mute">{globalCopy.notMeasured}</Chip> : model.ok ? <Chip tone="ok">ok</Chip> : <Chip tone="bad">{model.errorClass ?? "failed"}</Chip>}
          {model.session ? <span style={{ color: theme.ink3 }}>· session <Mono>{model.session}</Mono></span> : null}
        </div>
        <p style={{ margin: 0 }}>
          harness run (duration_ms): <strong>{model.durationMs === undefined || model.durationMs === null ? globalCopy.notMeasured : `${model.durationMs} ms`}</strong>
        </p>
      </Card>
      {!hasPhases ? (
        <p style={{ margin: 0, color: theme.ink3 }}>
          <Chip tone="mute">{globalCopy.notMeasured}</Chip> This call was recorded without phase timings. Nothing is drawn rather than a guess.
        </p>
      ) : (
        <>
          <Card title="Sandbox open to closed">
            <p style={{ margin: "0 0 12px" }}>
              total_ms: <strong>{total === null ? globalCopy.notMeasured : `${total} ms`}</strong>
              <span style={{ color: theme.ink3 }}> · host work before it (checking the arguments, unpacking the package) and after it (reading the result) is not counted</span>
            </p>
            {total !== null && total > 0 ? <PhaseBar phases={phases} totalMs={total} /> : <p style={{ margin: 0, color: theme.ink3 }}>{globalCopy.notMeasured}</p>}
          </Card>
          <Card title="Phase timings" pad={0}>
            <Table head={["phase", "ms", "share", "what happens"]} widths={[142, 100, 100, 506]} rows={phaseRows} dense />
          </Card>
        </>
      )}
    </div>
  );
};
