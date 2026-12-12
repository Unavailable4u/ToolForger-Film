import type { DashRoute } from "../config/layout";
import type { DashStep, PartScript } from "../config/script/types";
import { evidence } from "../data/select";
import type { ActId, AgentCall, LedgerEvent } from "../data/types";
import { clamp01 } from "../lib/ease";
import { recordingTime } from "./clock";

export const MARKER_FRAMES = 30;

const EPSILON = 1e-9;

export interface VisibleCall extends AgentCall {
  act: ActId;
  frame: number;
}

function latest<T extends { frame: number }>(items: readonly T[], frame: number): T | null {
  let found: T | null = null;
  for (const item of items) {
    if (item.frame <= frame && (found === null || item.frame >= found.frame)) found = item;
  }
  return found;
}

export function visibleEvents(frame: number, script: PartScript): LedgerEvent[] {
  if (script.pins.length === 0 || frame < Math.min(...script.pins.map((pin) => pin.frame))) return [];
  const now = recordingTime(frame, script) + EPSILON;
  return evidence.events.filter((event) => event.t <= now);
}

export function visibleCalls(frame: number, script: PartScript): VisibleCall[] {
  return script.calls
    .filter((pin) => pin.frame <= frame)
    .sort((a, b) => a.frame - b.frame)
    .flatMap((pin) => {
      const call = evidence.acts.find((a) => a.id === pin.act)?.calls.find((c) => c.step === pin.step);
      return call ? [{ ...call, act: pin.act, frame: pin.frame }] : [];
    });
}

export function currentAct(frame: number, script: PartScript): ActId | null {
  const pin = latest(script.calls, frame);
  if (pin) return pin.act;
  const events = visibleEvents(frame, script);
  return events.length ? events[events.length - 1].act : null;
}

export function currentStep(frame: number, script: PartScript): DashStep | null {
  return latest(script.dash, frame);
}

export function currentRoute(frame: number, script: PartScript): DashRoute | null {
  return currentStep(frame, script)?.route ?? null;
}

export function currentTool(frame: number, script: PartScript): string | null {
  const named = script.dash.filter((step) => step.tool !== undefined);
  return latest(named, frame)?.tool ?? null;
}

export function markerProgress(frame: number, script: PartScript, id: string): number {
  const marker = latest(
    script.markers.filter((m) => m.id === id),
    frame,
  );
  return marker ? clamp01((frame - marker.frame) / MARKER_FRAMES) : 0;
}
