import type React from "react";
import { DEV_BRAND_FRAMES, DevBrand } from "./DevBrand";
import { DEV_KIT_FRAMES, DevKit } from "./DevKit";
import { DEV_TERMINAL_FRAMES, DevTerminal } from "./DevTerminal";
import { DEV_DASH_FRAMES, DevDash } from "./DevDash";
import { DEV_REGISTRY_FRAMES, DevRegistry } from "./DevRegistry";
import { DEV_VERSION_FRAMES, DevVersion } from "./DevVersion";
import { DEV_SESSIONS_FRAMES, DevSessions } from "./DevSessions";
import { DEV_ATTACK_LAB_FRAMES, DevAttackLab } from "./DevAttackLab";
import { DEV_GATE_RAIL_FRAMES, DevGateRail } from "./DevGateRail";
import { DEV_GATE_RAIL_MOTION_FRAMES, DevGateRailMotion } from "./DevGateRailMotion";
import { DEV_SANDBOX_FRAMES, DevSandbox } from "./DevSandbox";
import { DEV_DECOY_RACK_FRAMES, DevDecoyRack } from "./DevDecoyRack";
import { DEV_LEDGER_CHAIN_FRAMES, DevLedgerChain } from "./DevLedgerChain";
import { DEV_SNAPSHOTS_FRAMES, DevSnapshots } from "./DevSnapshots";
import { DEV_SHELF_COMPARE_FRAMES, DevShelfCompare } from "./DevShelfCompare";
import { DEV_ARCHITECTURE_FRAMES, DevArchitecture } from "./DevArchitecture";
import { DEV_MEASURED_FRAMES, DevMeasured } from "./DevMeasured";
import { DEV_PACKAGE_FRAMES, DevPackage } from "./DevPackage";
import { DEV_CLOCK_FRAMES, DevClock } from "./DevClock";
import { DEV_COVER_FRAMES, DevCover } from "./DevCover";
import { DEV_DESK_FRAMES, DevDesk } from "./DevDesk";
import { DEV_PARTNERS_FRAMES, DevPartners } from "./DevPartners";
import { DEV_DECK_FRAMES, DevDeck } from "./DevDeck";

export interface DevEntry {
  id: string;
  component: React.FC;
  frames: number;
}

export const DEV_CATALOG: readonly DevEntry[] = [
  { id: "DevBrand", component: DevBrand, frames: DEV_BRAND_FRAMES },
  { id: "DevKit", component: DevKit, frames: DEV_KIT_FRAMES },
  { id: "DevTerminal", component: DevTerminal, frames: DEV_TERMINAL_FRAMES },
  { id: "DevDash", component: DevDash, frames: DEV_DASH_FRAMES },
  { id: "DevRegistry", component: DevRegistry, frames: DEV_REGISTRY_FRAMES },
  { id: "DevVersion", component: DevVersion, frames: DEV_VERSION_FRAMES },
  { id: "DevSessions", component: DevSessions, frames: DEV_SESSIONS_FRAMES },
  { id: "DevAttackLab", component: DevAttackLab, frames: DEV_ATTACK_LAB_FRAMES },
  { id: "DevGateRail", component: DevGateRail, frames: DEV_GATE_RAIL_FRAMES },
  { id: "DevGateRailMotion", component: DevGateRailMotion, frames: DEV_GATE_RAIL_MOTION_FRAMES },
  { id: "DevSandbox", component: DevSandbox, frames: DEV_SANDBOX_FRAMES },
  { id: "DevDecoyRack", component: DevDecoyRack, frames: DEV_DECOY_RACK_FRAMES },
  { id: "DevLedgerChain", component: DevLedgerChain, frames: DEV_LEDGER_CHAIN_FRAMES },
  { id: "DevSnapshots", component: DevSnapshots, frames: DEV_SNAPSHOTS_FRAMES },
  { id: "DevShelfCompare", component: DevShelfCompare, frames: DEV_SHELF_COMPARE_FRAMES },
  { id: "DevArchitecture", component: DevArchitecture, frames: DEV_ARCHITECTURE_FRAMES },
  { id: "DevMeasured", component: DevMeasured, frames: DEV_MEASURED_FRAMES },
  { id: "DevPackage", component: DevPackage, frames: DEV_PACKAGE_FRAMES },
  { id: "DevClock", component: DevClock, frames: DEV_CLOCK_FRAMES },
  { id: "DevDesk", component: DevDesk, frames: DEV_DESK_FRAMES },
  { id: "DevCover", component: DevCover, frames: DEV_COVER_FRAMES },
  { id: "DevPartners", component: DevPartners, frames: DEV_PARTNERS_FRAMES },
  { id: "DevDeck", component: DevDeck, frames: DEV_DECK_FRAMES },
];
