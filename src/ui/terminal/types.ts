export type TermKind = "prompt" | "agent" | "tool" | "result" | "info" | "warn" | "error" | "human" | "blank";

export type TermTone = "ink" | "dim" | "accent" | "ok" | "bad" | "warn" | "info";

export interface TermRun {
  text: string;
  tone?: TermTone;
  bold?: boolean;
}

export interface TermLine {
  id: string;
  kind: TermKind;
  runs: TermRun[];
  at?: number;
}

export interface TermTyping {
  lineId: string;
  chars: number;
}
