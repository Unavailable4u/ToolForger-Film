import { PARTNER_NAMES } from "./partners/PartnerPipeline";

export type ArchKind = "agent" | "service" | "store" | "sandbox" | "human" | "partner";

export interface ArchNodeSpec {
  id: string;
  kind: ArchKind;
  label: string;
  sub?: string;
  note?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ArchPoint = readonly [number, number];

export interface ArchEdgeSpec {
  id: string;
  from: string;
  to: string;
  pts: readonly ArchPoint[];
  label?: string;
  labelAt?: ArchPoint;
  human?: boolean;
  optional?: boolean;
}

const ROW_A = 265;
const ROW_B = 600;

const at = (cy: number, h: number): number => cy - h / 2;

export const ARCH_NODES: readonly ArchNodeSpec[] = [
  { id: "client", kind: "agent", label: "MCP client / agent", sub: "stdio or HTTP + bearer token", x: 96, y: at(ROW_A, 150), w: 300, h: 150 },
  { id: "server", kind: "service", label: "ToolForge server", sub: "toolforge.server", x: 538, y: at(ROW_A, 120), w: 280, h: 120 },
  { id: "pipeline", kind: "service", label: "Verification pipeline", sub: "G1 to G6, then G7 approval", x: 950, y: at(ROW_A, 150), w: 330, h: 150 },
  {
    id: "sandbox",
    kind: "sandbox",
    label: "MiniLocker (pinned submodule)",
    sub: "Sandbox, Egress proxy, Watch, Ledger, report",
    x: 1442,
    y: at(ROW_A, 200),
    w: 380,
    h: 200,
  },
  { id: "registry", kind: "store", label: "Registry", sub: "SQLite + frozen blobs", x: 538, y: at(ROW_B, 120), w: 280, h: 120 },
  { id: "operator", kind: "human", label: "Operator: CLI and dashboard", note: "no route for the agent", x: 950, y: at(ROW_B, 150), w: 330, h: 150 },
  { id: "ledger", kind: "store", label: "Ledger files", sub: "hash-chained JSONL", x: 1442, y: at(ROW_B, 120), w: 380, h: 120 },
];

const PARTNER_Y = 48;
const PARTNER_H = 96;

export const PARTNER_NODES: readonly ArchNodeSpec[] = [
  { id: "wellknown", kind: "partner", label: PARTNER_NAMES.wellknown, sub: "before a new tool", x: 538, y: PARTNER_Y, w: 280, h: PARTNER_H },
  { id: "sandcovery", kind: "partner", label: PARTNER_NAMES.sandcovery, sub: "second opinion", x: 950, y: PARTNER_Y, w: 330, h: PARTNER_H },
  { id: "boxlite", kind: "partner", label: PARTNER_NAMES.boxlite, sub: "fallback", x: 1442, y: PARTNER_Y, w: 380, h: PARTNER_H },
];

const node = (id: string): ArchNodeSpec => {
  const n = [...ARCH_NODES, ...PARTNER_NODES].find((v) => v.id === id);
  if (!n) throw new Error(`unknown architecture node ${id}`);
  return n;
};

const right = (id: string): ArchPoint => [node(id).x + node(id).w, node(id).y + node(id).h / 2];
const left = (id: string): ArchPoint => [node(id).x, node(id).y + node(id).h / 2];
const top = (id: string): ArchPoint => [node(id).x + node(id).w / 2, node(id).y];
const bottom = (id: string): ArchPoint => [node(id).x + node(id).w / 2, node(id).y + node(id).h];

const mid = (a: ArchPoint, b: ArchPoint): ArchPoint => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const BEND_Y = (node("pipeline").y + node("pipeline").h + node("operator").y) / 2 - 40;

export const ARCH_EDGES: readonly ArchEdgeSpec[] = [
  {
    id: "client-server",
    from: "client",
    to: "server",
    pts: [right("client"), left("server")],
    label: "MCP",
    labelAt: [mid(right("client"), left("server"))[0], ROW_A - 16],
  },
  { id: "server-pipeline", from: "server", to: "pipeline", pts: [right("server"), left("pipeline")] },
  {
    id: "pipeline-sandbox",
    from: "pipeline",
    to: "sandbox",
    pts: [right("pipeline"), left("sandbox")],
    label: "SandboxRunner",
    labelAt: [mid(right("pipeline"), left("sandbox"))[0], ROW_A - 16],
  },
  { id: "server-registry", from: "server", to: "registry", pts: [bottom("server"), top("registry")] },
  {
    id: "pipeline-ledger",
    from: "pipeline",
    to: "ledger",
    pts: [bottom("pipeline"), [bottom("pipeline")[0], BEND_Y], [top("ledger")[0], BEND_Y], top("ledger")],
  },
  { id: "operator-registry", from: "operator", to: "registry", pts: [left("operator"), right("registry")], human: true },
  { id: "operator-ledger", from: "operator", to: "ledger", pts: [right("operator"), left("ledger")], human: true },
];

export const PARTNER_EDGES: readonly ArchEdgeSpec[] = [
  { id: "server-wellknown", from: "server", to: "wellknown", pts: [top("server"), bottom("wellknown")], optional: true },
  { id: "pipeline-sandcovery", from: "pipeline", to: "sandcovery", pts: [top("pipeline"), bottom("sandcovery")], optional: true },
  { id: "sandcovery-boxlite", from: "sandcovery", to: "boxlite", pts: [right("sandcovery"), left("boxlite")], optional: true },
];

export const ARCH_NODE_IDS: readonly string[] = ARCH_NODES.map((n) => n.id);
export const ARCH_EDGE_IDS: readonly string[] = ARCH_EDGES.map((e) => e.id);
