import type { DeckCopy } from "../deck";
import { globalCopy } from "./global";

export const deck08Copy = {
  kicker: "A person decides",
  headline: { plain: "A person decides,", accent: "and the record shows it." },
  sub: "Four things the recording shows, and what it does not measure.",
  body: {
    dot1: "Decoys read in a sandbox with no network.",
    dot2: "Rejected at G6.",
    principles: [
      ["Transparency", "Skipped is shown as skipped."],
      ["Consent", "Only a person promotes."],
      ["Accountability", "Every step on a hash-chained ledger."],
      ["Oversight", "The second opinion is for the person."],
    ],
    limits: {
      g5: globalCopy.g5Skipped,
      measured: "Attack, benchmark and challenger results are not measured.",
    },
    badge: globalCopy.renderedBadge,
  },
} as const satisfies DeckCopy;
