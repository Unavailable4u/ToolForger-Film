import { DASH_NAV } from "../config/layout";
import type { DashRoute } from "../config/layout";
import type { DashStep, PartScript } from "../config/script/types";
import { currentRoute, currentStep, currentTool } from "./derive";

const VERSION_OPERATOR_SCROLL_Y = 1350;
const VERSION_OPERATOR_SCROLL_FRAMES = 24;

export interface OperatorState {
  pressed: boolean;
  done: boolean;
  tool?: string;
}

export interface DashState {
  route: DashRoute;
  tool?: string;
  session?: string;
  hoverIndex?: number;
  hoverAmount: number;
  scrollY: number;
  selection: string | null;
  operator: OperatorState;
}

function upcomingStep(steps: readonly DashStep[], frame: number): DashStep | undefined {
  return steps
    .filter((step) => step.frame > frame)
    .sort((a, b) => a.frame - b.frame)[0];
}

function operatorAt(frame: number, script: PartScript): OperatorState {
  const marker = script.markers
    .filter((item) => item.id === "promote" && item.frame <= frame)
    .sort((a, b) => b.frame - a.frame)[0];
  if (!marker) return { pressed: false, done: false };
  return {
    pressed: frame < marker.frame + 6,
    done: true,
    tool: currentTool(marker.frame, script) ?? undefined,
  };
}

function scrollAt(frame: number, route: DashRoute, tool: string | undefined, script: PartScript, operator: OperatorState): number {
  if (route !== "version" || tool === undefined) return 0;
  if (operator.done && (operator.tool === undefined || operator.tool === tool)) return VERSION_OPERATOR_SCROLL_Y;

  const nextPromote = script.markers
    .filter((marker) => marker.id === "promote" && marker.frame > frame)
    .sort((a, b) => a.frame - b.frame)[0];
  if (
    !nextPromote ||
    nextPromote.frame - frame > VERSION_OPERATOR_SCROLL_FRAMES ||
    currentTool(nextPromote.frame, script) !== tool
  ) {
    return 0;
  }
  const start = nextPromote.frame - VERSION_OPERATOR_SCROLL_FRAMES;
  return VERSION_OPERATOR_SCROLL_Y * Math.max(0, Math.min(1, (frame - start) / (VERSION_OPERATOR_SCROLL_FRAMES - 1)));
}

export function dashAt(frame: number, script: PartScript): DashState {
  const route = currentRoute(frame, script) ?? "live";
  const step = currentStep(frame, script);
  const tool = currentTool(frame, script) ?? undefined;
  const session = step?.session;
  const next = upcomingStep(script.dash, frame);
  let hoverIndex: number | undefined;
  let hoverAmount = 0;

  if (next && next.route !== route && next.frame - frame <= 12) {
    const target = DASH_NAV.findIndex((item) => item.route === next.route);
    if (target >= 0) {
      hoverIndex = target;
      hoverAmount = Math.max(0, Math.min(1, (frame - (next.frame - 12)) / 11));
    }
  }

  const operator = operatorAt(frame, script);
  const selection = route === "sessions" ? session ?? null : route === "registry" || route === "version" ? tool ?? null : null;
  return {
    route,
    tool,
    session,
    hoverIndex,
    hoverAmount,
    scrollY: scrollAt(frame, route, tool, script, operator),
    selection,
    operator,
  };
}
