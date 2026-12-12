import { DASH_ROUTES } from "../config/layout";
import type { PartScript } from "../config/script/types";
import { actTimeRange, evidence } from "../data/select";
import { ACT_IDS } from "../data/types";

export interface FrameRange {
  start: number;
  end: number;
}

const T_TOLERANCE = 0.05;

export function validateScript(script: PartScript, range?: FrameRange): string[] {
  const problems: string[] = [];
  const times = ACT_IDS.map((id) => actTimeRange(id));
  const routes: readonly string[] = DASH_ROUTES;

  script.pins.forEach((pin, i) => {
    const prev = i > 0 ? script.pins[i - 1] : null;
    if (prev && !(pin.frame > prev.frame)) problems.push(`pins[${i}]: frame ${pin.frame} is not after frame ${prev.frame}`);
    if (prev && !(pin.t > prev.t)) problems.push(`pins[${i}]: t ${pin.t} is not after t ${prev.t}`);
    if (!times.some((r) => pin.t >= r.start - T_TOLERANCE && pin.t <= r.end + T_TOLERANCE)) {
      problems.push(`pins[${i}]: t ${pin.t} is outside every act in the evidence`);
    }
  });

  script.calls.forEach((pin, i) => {
    const call = evidence.acts.find((a) => a.id === pin.act)?.calls.find((c) => c.step === pin.step);
    if (!call) problems.push(`calls[${i}]: act "${pin.act}" has no step ${pin.step}`);
  });

  script.dash.forEach((step, i) => {
    if (!routes.includes(step.route)) problems.push(`dash[${i}]: unknown route "${step.route}"`);
  });

  script.markers.forEach((marker, i) => {
    const prev = i > 0 ? script.markers[i - 1] : null;
    if (prev && marker.frame < prev.frame) {
      problems.push(`markers[${i}]: "${marker.id}" at frame ${marker.frame} is before "${prev.id}" at frame ${prev.frame}`);
    }
  });

  if (range) {
    const lists = { pins: script.pins, calls: script.calls, dash: script.dash, markers: script.markers };
    for (const [name, items] of Object.entries(lists)) {
      items.forEach((item: { frame: number }, i: number) => {
        if (!(item.frame >= range.start && item.frame <= range.end)) {
          problems.push(`${name}[${i}]: frame ${item.frame} is outside ${range.start}-${range.end}`);
        }
      });
    }
  }

  return problems;
}
