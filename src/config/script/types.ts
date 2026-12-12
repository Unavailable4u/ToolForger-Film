import type { ActId } from "../../data/types";
import type { DashRoute } from "../layout";

export interface ClockPin {
  frame: number;
  t: number;
}

export interface CallPin {
  act: ActId;
  step: number;
  frame: number;
}

export interface DashStep {
  frame: number;
  route: DashRoute;
  tool?: string;
  session?: string;
}

export interface Marker {
  frame: number;
  id: string;
}

export interface PartScript {
  pins: readonly ClockPin[];
  calls: readonly CallPin[];
  dash: readonly DashStep[];
  markers: readonly Marker[];
}

export const EMPTY_SCRIPT: PartScript = { pins: [], calls: [], dash: [], markers: [] };

export function mergeScripts(parts: readonly PartScript[]): PartScript {
  const byFrame = <T extends { frame: number }>(a: T, b: T) => a.frame - b.frame;
  return {
    pins: parts.flatMap((p) => p.pins).sort(byFrame),
    calls: parts.flatMap((p) => p.calls).sort(byFrame),
    dash: parts.flatMap((p) => p.dash).sort(byFrame),
    markers: parts.flatMap((p) => p.markers).sort(byFrame),
  };
}
