import React from "react";
import type { PartScript } from "../config/script/types";
import { evidence, toolLabels } from "../data/select";
import { visibleEvents } from "../state/derive";
import { recordingTime } from "../state/clock";
import { attackModel, approvalRowsAt, benchModel, registryRowsAt, sessionRowsAt, versionModelAt } from "../state/dashSelect";
import { dashAt } from "../state/dashState";
import { DashWindow } from "./dash/DashWindow";
import { AttackLabPage } from "./pages/AttackLabPage";
import { ApprovalsPage } from "./pages/ApprovalsPage";
import { BenchmarkPage } from "./pages/BenchmarkPage";
import { LivePage } from "./pages/LivePage";
import type { LiveRow } from "./pages/LivePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RegistryPage } from "./pages/RegistryPage";
import { SessionsPage } from "./pages/SessionsPage";
import { VersionPage } from "./pages/VersionPage";
import { WantedPage } from "./pages/WantedPage";

export interface DashViewProps {
  frame: number;
  script: PartScript;
}

function liveRowsAt(frame: number, script: PartScript): LiveRow[] {
  return visibleEvents(frame, script)
    .slice(-16)
    .reverse()
    .map((event) => ({
      time: `${event.t.toFixed(1)} s`,
      kind: event.ledger,
      subject: `${event.type} · ${event.tool}`,
    }));
}

export const DashView: React.FC<DashViewProps> = ({ frame, script }) => {
  const state = dashAt(frame, script);
  const time = recordingTime(frame, script);
  let page: React.ReactNode;

  switch (state.route) {
    case "registry": {
      const rows = registryRowsAt(time);
      const selectedRow = rows.find(
        (row) => row.name === state.selection || row.versions.some((version) => version.tool === state.selection),
      );
      page = <RegistryPage rows={rows} selected={selectedRow?.name} />;
      break;
    }
    case "approvals":
      page = <ApprovalsPage rows={approvalRowsAt(time)} emptyText="No approval requests were recorded." />;
      break;
    case "sessions": {
      const model = sessionRowsAt(time);
      const selectedRow = model.rows.find((row) => row.id === state.session || row.tool === state.session);
      page = <SessionsPage rows={model.rows} selected={selectedRow?.tool ?? model.selected ?? undefined} detail={model.detail ?? undefined} />;
      break;
    }
    case "wanted":
      page = <WantedPage rows={[]} enabled={null} retentionDays={null} />;
      break;
    case "attacks": {
      const model = attackModel();
      page = <AttackLabPage catalogueSize={model.catalogueSize} results={model.results} />;
      break;
    }
    case "bench":
      page = <BenchmarkPage doc={benchModel()} />;
      break;
    case "live":
      page = <LivePage rows={liveRowsAt(frame, script)} />;
      break;
    case "version": {
      const tool = state.tool;
      if (!tool || !toolLabels().includes(tool)) {
        page = <NotFoundPage route={state.route} />;
        break;
      }
      const model = versionModelAt(tool, time);
      const operatorMatches = state.operator.tool === undefined || state.operator.tool === tool;
      const actions = model.actions?.map((action) => ({
        ...action,
        pressed: operatorMatches && state.operator.pressed,
        done: operatorMatches && state.operator.done,
      }));
      page = <VersionPage model={{ ...model, actions }} />;
      break;
    }
    default:
      page = <NotFoundPage route={state.route} />;
      break;
  }

  return (
    <DashWindow
      route={state.route}
      hoverIndex={state.hoverIndex}
      hoverAmount={state.hoverAmount}
      version={evidence.meta.toolforgeVersion}
      scrollY={state.scrollY}
    >
      {page}
    </DashWindow>
  );
};
