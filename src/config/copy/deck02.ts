import type { DeckCopy } from "../deck";

export const deck02Copy = {
  kicker: "The problem",
  headline: { plain: "An agent writes its own tool.", accent: "Who checks it?" },
  sub: "Without a capability, an agent either gets stuck or runs a tool nobody checked.",
  body: {
    wrong: "Two ways it goes wrong",
    stuck: { title: "Stuck", line: "No tool for the job, so the agent stops." },
    unchecked: { title: "Unchecked", line: "It writes a tool and runs it. Nobody looked." },
    needLabel: "What a person needs to see",
    needs: ["What the tool does", "What ran against it", "What was skipped", "Who let it through"],
    bar: "ToolForge puts all four on the record.",
  },
} as const satisfies DeckCopy;
