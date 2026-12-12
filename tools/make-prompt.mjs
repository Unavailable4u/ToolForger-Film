import fs from "node:fs";
import { at, byId, loadPlan, loadStatus, patchDoc, stateOf, waves } from "./plan.mjs";

const id = process.argv[2];
const patches = loadPlan();
const status = loadStatus();
const p = byId(patches).get(id);

if (!p || id === "00") {
  console.error("usage: npm run --silent prompt -- <patch id>");
  const ready = patches.filter((x) => stateOf(x, status) === "ready").map((x) => x.id);
  console.error(`ready now: ${ready.join(", ") || "none"}`);
  process.exit(2);
}

const waiting = p.needs.filter((n) => status[n]?.state !== "done");
if (waiting.length) console.error(`warning: patch ${id} waits for ${waiting.join(", ")}`);

const notes = p.needs.map((n) => `docs/notes/${n}.md`).filter((f) => fs.existsSync(at(f)));

console.log(`You are building patch ${p.id} of the ToolForge film, a Remotion project. This repository is your working directory.

Read, in this order:
1. AGENTS.md
2. docs/CONTRACTS.md${p.bible.map((b, i) => `\n${i + 3}. docs/bible/${b}.md`).join("")}
${notes.length ? `\nNotes left by the patches you build on: ${notes.join(", ")}\n` : ""}${p.refs.length ? "\nThe ToolForge repository is expected next to this folder (../toolforge). Read it for reference; never change it.\n" : ""}
Edit only the files listed under Owns. If something outside them is wrong, say so in docs/notes/${p.id}.md and leave it.
Claim the patch first: npm run ledger -- claim ${p.id} <your name>

${patchDoc(p, waves(patches).get(p.id))}`);
