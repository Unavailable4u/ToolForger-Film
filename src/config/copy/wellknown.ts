export const wellknownCopy = {
  when: "Before a tool is built",
  call: "forge_discover",
  cap1: ["No tool on the shelf.", "Ask the public index first."],
  cap2: "Real listings from Wellknown.",
  cap3: ["A query that looks like a secret is never sent.", "Listings are never run."],
  status: "status",
  seen: "index last saw",
  of: "of",
  shown: "shown, in the order the index returned them",
  listed: "listed",
  nothing: "index answered: nothing listed",
} as const;
