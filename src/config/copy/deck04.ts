import type { DeckCopy } from "../deck";
import { openCopy } from "./open";

export const deck04Copy = {
  kicker: "Where the partners fit",
  headline: { plain: "Three partners,", accent: "three points in a tool's life." },
  sub: "All three are optional and off by default.",
  body: {
    roles: {
      wellknown: openCopy.roles.wellknown,
      sandcovery: openCopy.roles.sandcovery,
      boxlite: openCopy.roles.boxlite,
    },
    when: {
      wellknown: "Before building, when the shelf has no match.",
      sandcovery: "On a registered tool, when the operator asks.",
      boxlite: "Only when the first check could not run.",
    },
    note: "The recorded run called no partner. Their results come from separate, dated runs.",
  },
} as const satisfies DeckCopy;
