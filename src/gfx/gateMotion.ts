import { GATE_IDS, type GateId, type GateState } from "../data/types";
import { clamp01, signature } from "../lib/ease";
import { spr } from "../lib/spring";

export interface GateStep {
  gate: GateId;
  at: number;
  outcome: "passed" | "failed" | "skipped";
}

export interface GateTimelineOptions {
  fps?: number;
}

export interface GateTimeline {
  states: Record<GateId, GateState>;
  active: GateId | null;
  packet: number;
  pulse: number;
}

const RUN_FRAMES = 24;
const SETTLE_FRAMES = 18;
const SKIP_FLASH_FRAMES = 12;

export function skippedGatePulse(frame: number, at: number): number {
  const elapsed = frame - at;
  return elapsed < 0 || elapsed >= SKIP_FLASH_FRAMES ? 0 : 1 - signature(elapsed / SKIP_FLASH_FRAMES);
}

export function gateTimeline(frame: number, steps: readonly GateStep[], opts: GateTimelineOptions = {}): GateTimeline {
  if (!Number.isFinite(frame)) throw new RangeError("gateTimeline frame must be finite");
  const fps = opts.fps ?? 30;
  if (!Number.isFinite(fps) || fps <= 0) throw new RangeError("gateTimeline fps must be positive");

  const ordered = [...steps].sort((a, b) => a.at - b.at);
  const seen = new Set<GateId>();
  let priorIndex = -1;
  let priorAt = Number.NEGATIVE_INFINITY;
  for (const step of ordered) {
    const index = GATE_IDS.indexOf(step.gate);
    if (index < 0 || !Number.isFinite(step.at)) throw new RangeError("gateTimeline steps need a known gate and finite frame");
    if (seen.has(step.gate) || index <= priorIndex || step.at <= priorAt) {
      throw new RangeError("gateTimeline steps must be unique and ordered by gate and frame");
    }
    seen.add(step.gate);
    priorIndex = index;
    priorAt = step.at;
  }

  const states: Record<GateId, GateState> = {
    G1: "pending",
    G2: "pending",
    G3: "pending",
    G4: "pending",
    G5: "pending",
    G6: "pending",
    G7: "pending",
  };
  let packet = 0;
  let active: GateId | null = null;
  let pulse = 0;

  for (const step of ordered) {
    const index = GATE_IDS.indexOf(step.gate);
    const target = index + 1;
    const start = step.at - RUN_FRAMES;
    if (frame < start) break;

    if (frame < step.at) {
      const progress = clamp01((frame - start) / RUN_FRAMES);
      states[step.gate] = "running";
      active = step.gate;
      packet += (target - packet) * signature(progress);
      pulse = 1 - signature(progress);
      break;
    }

    states[step.gate] = step.outcome;
    packet = target;
    const elapsed = frame - step.at;
    if (step.outcome === "failed") {
      if (elapsed < SETTLE_FRAMES) {
        active = step.gate;
        pulse = 1 - clamp01(spr(frame, fps, step.at, "settle"));
      }
      for (const laterGate of GATE_IDS.slice(index + 1)) states[laterGate] = "not-run";
      break;
    }
    const skippedPulse = step.outcome === "skipped" ? skippedGatePulse(frame, step.at) : 0;
    if (skippedPulse > 0) {
      active = step.gate;
      pulse = skippedPulse;
    } else if (step.outcome !== "skipped" && elapsed < SETTLE_FRAMES) {
      active = step.gate;
      pulse = 1 - clamp01(spr(frame, fps, step.at, "settle"));
    }
  }

  return { states, active, packet, pulse };
}
