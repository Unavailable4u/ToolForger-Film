import type { DeckCopy } from "../deck";
import { s1Copy } from "./s1";
import { s9Copy } from "./s9";

export const deck01Copy = {
  kicker: "",
  headline: { plain: "Agents that build", accent: "their own tools." },
  sub: s1Copy.sub,
  body: {
    partners: s9Copy.partners,
    replay: "A replay of a scripted agent. Partner results are separate, dated runs.",
    track: "Track: Tools & Toolkits for AI Agents",
    area: "Human+Tech Week: Human+AI Collaboration & Trust",
  },
} as const satisfies DeckCopy;
