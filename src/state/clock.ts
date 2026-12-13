import type { ClockPin, PartScript } from "../config/script/types";

type Axis = keyof ClockPin;

function orderedPins(script: PartScript): ClockPin[] {
  const pins = [...script.pins].sort((a, b) => a.frame - b.frame || a.t - b.t);
  let floor = Number.NEGATIVE_INFINITY;
  return pins.map((pin) => {
    floor = Math.max(floor, pin.t);
    return { frame: pin.frame, t: floor };
  });
}

function convert(value: number, script: PartScript, from: Axis, to: Axis): number {
  const pins = orderedPins(script);
  if (pins.length === 0) return 0;
  const first = pins[0];
  const last = pins[pins.length - 1];
  if (!(value > first[from])) return first[to];
  if (value >= last[from]) return last[to];
  const i = pins.findIndex((pin) => pin[from] >= value);
  const a = pins[i - 1];
  const b = pins[i];
  if (b[from] === value) return b[to];
  return a[to] + (b[to] - a[to]) * ((value - a[from]) / (b[from] - a[from]));
}

export function recordingTime(frame: number, script: PartScript): number {
  return convert(frame, script, "frame", "t");
}

export const BEFORE_LEDGER = -1;

export function ledgerTime(frame: number, script: PartScript): number {
  return script.pins.some((pin) => pin.frame <= frame) ? recordingTime(frame, script) : BEFORE_LEDGER;
}

export function frameOf(t: number, script: PartScript): number {
  return convert(t, script, "t", "frame");
}
