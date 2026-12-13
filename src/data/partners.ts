import raw from "./partners.json";

export type PartnerStatus = "agreed" | "disagreed";
export type CodeId = "wellknown" | "sandcovery" | "boxlite" | "takeover";

export interface CodeExcerpt {
  file: string;
  startLine: number;
  lines: string[];
}

export type PartnerCode = CodeExcerpt;

export interface Listing {
  name: string;
  kind: string;
  observed: string;
  publisher: string;
}

export interface WellknownRun {
  askedAt: string;
  query: string;
  status: "ok";
  count: number;
  listings: Listing[];
}

export interface CheckRun {
  ref: string;
  provider: string;
  status: PartnerStatus;
  summary: string;
  hints: string[];
  metrics: Record<string, number>;
  checkedAt: string;
}

export interface SandcoveryRun extends CheckRun {
  provider: "sandcovery";
}

export interface BoxliteRun extends CheckRun {
  provider: "boxlite";
  firstSkippedBecause: string;
  outageSimulated: true;
}

export interface PartnerData {
  schema: 1;
  capturedAt: string;
  toolforgeCommit: string;
  tool: { ref: string; codeSha: string; sameCodeAsRecording: boolean };
  wellknown: WellknownRun;
  sandcovery: SandcoveryRun;
  boxlite: BoxliteRun;
  code: Record<CodeId, CodeExcerpt>;
}

export const partners = raw as unknown as PartnerData;

export function wellknownRun(): WellknownRun {
  return partners.wellknown;
}

export function sandcoveryRun(): SandcoveryRun {
  return partners.sandcovery;
}

export function boxliteRun(): BoxliteRun {
  return partners.boxlite;
}

export function partnerCode(id: CodeId): CodeExcerpt {
  return partners.code[id];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function runDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) throw new Error(`"${iso}" is not an ISO date`);
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) throw new Error(`"${iso}" has no month`);
  return `${Number(match[3])} ${month} ${match[1]}`;
}
