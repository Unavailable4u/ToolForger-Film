import type { DeckCopy } from "../deck";
import { wellknownCopy } from "./wellknown";

export const deck05Copy = {
  kicker: "Wellknown",
  headline: { plain: "Look before you build:", accent: "ask the public index." },
  sub: "When the shelf has no confident match, forge_discover searches the public Wellknown index.",
  body: {
    runLabel: "The run",
    guardLabel: "The guard",
    status: wellknownCopy.status,
    seen: wellknownCopy.seen,
    listed: wellknownCopy.listed,
    shown: wellknownCopy.shown,
    nothing: wellknownCopy.nothing,
    guards: ["A query that looks like a secret is never sent.", "Listings are third-party text and are never run."],
  },
} as const satisfies DeckCopy;
