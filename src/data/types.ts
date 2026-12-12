export type GateId = "G1" | "G2" | "G3" | "G4" | "G5" | "G6" | "G7";
export type ActId = "forge" | "reuse" | "attack" | "software";

export const GATE_IDS: readonly GateId[] = ["G1", "G2", "G3", "G4", "G5", "G6", "G7"];
export const ACT_IDS: readonly ActId[] = ["forge", "reuse", "attack", "software"];

export interface EvidenceMeta {
  schema: 1;
  sample: boolean;
  capturedAt: string;
  toolforgeVersion: string;
  recordedAt: string;
  mode: string;
  agent: string;
  sandbox: string;
  isolated: boolean;
  g5: string;
  seed: number;
  note: string;
  events: number;
  eventsDropped: number;
  ledgerFiles: number;
  ledgerFilesVerified: number;
  repo: { url: string | null; commit: string | null };
}

export interface GateInfo {
  id: GateId;
  name: string;
  status: string;
  does: string;
  catches: string;
  example: string;
}

export interface AgentCall {
  step: number;
  tool: string;
  ok: boolean;
  durationMs: number;
  argumentChars: number;
  resultChars: number;
  argumentsSha256: string;
}

export interface ScriptedTurn {
  say: string;
  action: string;
  tool: string | null;
  arguments: Record<string, string | number | boolean | null>;
}

export interface SubmissionFile {
  path: string;
  bytes: number;
  lines: number;
  head: string[];
}

export interface Submission {
  tool: string;
  act: ActId;
  name: string;
  version: string;
  description: string;
  entrypoint: string;
  kind: string;
  permissions: Record<string, unknown>;
  limits: Record<string, unknown>;
  requirements: unknown[];
  examples: number;
  codeShown: boolean;
  files: SubmissionFile[];
}

export interface ActEvidence {
  id: ActId;
  number: 1 | 2 | 3 | 4;
  title: string;
  shows: string;
  task: string;
  sibling: boolean;
  checker: string;
  answered: boolean;
  stopReason: string;
  steps: number;
  requests: number;
  wallMs: number;
  tokensEstimated: number | null;
  tokensMeasured: number | null;
  prompt: { text: string; rendered: boolean } | null;
  calls: AgentCall[];
  turns: ScriptedTurn[];
  submissions: Submission[];
}

export interface LedgerEvent {
  act: ActId;
  tool: string;
  type: string;
  t: number;
  ledger: "verify" | "box" | "session" | "operator" | string;
  facts: Record<string, unknown>;
}

export interface AttackEntry {
  id: string;
  attack: string;
  defence: string;
  needsDocker: boolean;
}

export interface Limit {
  title: string;
  text: string;
}

export interface Evidence {
  meta: EvidenceMeta;
  gates: GateInfo[];
  acts: ActEvidence[];
  events: LedgerEvent[];
  attacks: { catalogue: AttackEntry[]; results: unknown | null };
  results: { generatedAt: string | null; bench: unknown | null; challenger: unknown | null; context: unknown | null };
  limits: Limit[];
}

export type GateState = "pending" | "running" | "passed" | "failed" | "skipped" | "not-run";

export type ToolStatus = "pending" | "verifying" | "verified_basic" | "verified" | "active" | "rejected" | "quarantined";
