import type { EvidenceTool } from "../../data/select";

export type RegistryRow = EvidenceTool;

export interface ApprovalRow {
  id: string;
  label: string;
  status: "pending" | "approved" | "denied";
  versionStatus?: string;
  requested?: {
    network?: string[];
    secrets?: string[];
    programs?: string[];
  };
  createdAt?: string;
}

export interface ApprovalPermissionChange {
  added: string[];
  kept: string[];
  removed: string[];
}

export interface ApprovalDetailModel {
  id: string;
  label: string;
  status: string;
  versionStatus?: string;
  againstVersion?: string;
  permissions?: {
    network?: ApprovalPermissionChange;
    secrets?: ApprovalPermissionChange;
  };
  description?: string;
  descriptionFlagged?: boolean;
  brokers?: Record<string, boolean>;
  liveExamples?: number;
  skippedGates?: string[];
  gates?: Array<{ gate: string; status: string; summary: string }>;
  plan?: string[];
  limits?: string[];
}
