import React from "react";
import { DESK, TERMINAL } from "../config/layout";
import { FILM_SCRIPT } from "../config/script";
import type { PartScript } from "../config/script/types";
import { fonts } from "../config/theme";
import { useFilmState } from "../state/useFilmState";
import { DashView } from "./DashView";
import { TerminalView } from "./terminal/TerminalView";
import { TerminalWindow } from "./terminal/TerminalWindow";

export interface ForgeDeskProps {
  frame: number;
  script?: PartScript;
}

export const ForgeDesk: React.FC<ForgeDeskProps> = ({ frame, script = FILM_SCRIPT }) => {
  const { terminal } = useFilmState(frame, script);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: DESK.w, height: DESK.h, fontFamily: fonts.sans }}>
      <div style={{ position: "absolute", left: TERMINAL.x, top: TERMINAL.y }}>
        <TerminalWindow title={`${terminal.title} · ${terminal.clock}`} badge={terminal.badge}>
          <TerminalView lines={terminal.lines} cursor={terminal.cursor} scroll={terminal.scroll} typing={terminal.typing} />
        </TerminalWindow>
      </div>
      <DashView frame={frame} script={script} />
    </div>
  );
};
