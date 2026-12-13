import type { DeckCopy } from "../deck";
import { s8Copy } from "./s8";
import { s9Copy } from "./s9";

export const deck09Copy = {
  kicker: "The build",
  headline: { plain: "An MCP server", accent: "any agent can use." },
  sub: s8Copy.cap2.join(" "),
  body: {
    minilocker: s8Copy.cap3,
    person: s8Copy.cap4,
    ledger: "Every step in a hash-chained ledger.",
    tryIt: s9Copy.tryIt,
    thenOpen: s9Copy.thenOpen,
    track: "Track: Tools & Toolkits for AI Agents",
    area: "Human+Tech Week: Human+AI Collaboration & Trust",
  },
} as const satisfies DeckCopy;
