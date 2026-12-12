import { FILM_SCRIPT } from "../config/script";
import type { PartScript } from "../config/script/types";
import { dashAt, type DashState } from "./dashState";
import { terminalAt, type TerminalState } from "./terminalState";

export interface FilmState {
  terminal: TerminalState;
  dash: DashState;
}

export function useFilmState(frame: number, script: PartScript = FILM_SCRIPT): FilmState {
  return {
    terminal: terminalAt(frame, script),
    dash: dashAt(frame, script),
  };
}
