import type { DeckCopy } from "../deck";
import { boxliteCopy } from "./boxlite";
import { openCopy } from "./open";

export const deck07Copy = {
  kicker: "BoxLite",
  headline: { plain: "The backup", accent: "is not a retry." },
  sub: "BoxLite takes over only when the first check could not run.",
  body: {
    happenedLabel: "What happened",
    simulated: openCopy.simulatedOutage,
    outage: boxliteCopy.outage,
    skipped: boxliteCopy.skipped,
    link: "only if nothing was checked",
    tookOverLabel: openCopy.tookOver,
    codeLabel: "The takeover rule",
    tookOver: boxliteCopy.cap2,
    final: boxliteCopy.cap3,
  },
} as const satisfies DeckCopy;
