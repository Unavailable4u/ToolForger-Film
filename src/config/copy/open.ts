export const openCopy = {
  headlineA: "An agent writes its own tool.",
  headlineB: "Who checks it?",
  roles: {
    wellknown: "looks before a tool is built",
    sandcovery: "runs the tests again",
    boxlite: "takes over if that cannot run",
  },
  captions: {
    wellknown: "Wellknown looks first, before a tool is built.",
    sandcovery: "Sandcovery runs its tests again.",
    boxlite: "BoxLite takes over if that cannot run.",
    person: ["ToolForge, an MCP server.", "A person decides what gets used."],
  },
  simulatedOutage: "Simulated outage",
  tookOver: "took over",
} as const;
