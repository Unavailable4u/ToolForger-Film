import type { DeckCopy } from "../deck";
import { sandcoveryCopy } from "./sandcovery";

export const deck06Copy = {
  kicker: "Sandcovery",
  headline: { plain: "A second opinion", accent: "on the tool's own tests." },
  sub: "toolforge corroborate runs them again in a separate sandbox with the network denied.",
  body: {
    commandLabel: "The command",
    command: sandcoveryCopy.command,
    sameCode: sandcoveryCopy.sameCode,
    guardLabel: "The network line",
    scope: sandcoveryCopy.scope,
    evidence: "It is evidence for the person and never changes the tool's status.",
  },
} as const satisfies DeckCopy;
