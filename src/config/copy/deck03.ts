import { globalCopy } from "./global";
import type { DeckCopy } from "../deck";

export const deck03Copy = {
  kicker: "The idea",
  headline: { plain: "Forged, verified, reused.", accent: "A person decides." },
  sub: "An MCP server that lets an agent build, verify and reuse its own tools.",
  body: {
    steps: [
      ["Find", "Look on the shelf first."],
      ["Forge", "An agent writes the tool."],
      ["Verify", "Six gates, each on the record."],
      ["Promote", "Only a person does this."],
      ["Reuse", "Found next time, not rebuilt."],
    ],
    dot1: "The gates, in order",
    dot2: "G5 shown as skipped",
    badge: globalCopy.renderedBadge,
    scripted: globalCopy.scriptedAgent,
  },
} as const satisfies DeckCopy;
