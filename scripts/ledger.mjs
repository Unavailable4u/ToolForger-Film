import fs from "node:fs";
import { at, byId, generated, loadPlan, loadStatus, problems, saveStatus, stateOf, waves } from "../tools/plan.mjs";

const USAGE = `usage: npm run ledger -- [command]
  (none)              progress and what is ready to start
  claim <id> <name>   mark a ready patch as yours (--force to claim a blocked one)
  release <id>        give a claim back
  done <id>           mark a patch finished (--force if its needs are not done)
  write               regenerate LEDGER.md and docs/patches/*.md from patches.json and status.json
  check               validate the plan and confirm the generated files are current`;

const args = process.argv.slice(2);
const force = args.includes("--force");
const [command, id, ...rest] = args.filter((a) => a !== "--force");

function fail(message, code = 1) {
  console.error(message);
  process.exit(code);
}

const patches = loadPlan();
const status = loadStatus();
const found = problems(patches, status);
if (found.length) fail(found.map((p) => `error: ${p}`).join("\n"));

const write = () => {
  fs.mkdirSync(at("docs", "patches"), { recursive: true });
  for (const [file, text] of generated(patches, status)) fs.writeFileSync(at(file), text);
};

const patch = () => {
  const p = byId(patches).get(id);
  if (!p) fail(`unknown patch "${id ?? ""}"\n${USAGE}`, 2);
  return p;
};

if (!command) {
  const w = waves(patches);
  const pick = (s) => patches.filter((p) => stateOf(p, status) === s);
  console.log(`${pick("done").length} of ${patches.length} done`);
  for (const p of pick("claimed")) console.log(`claimed  ${p.id.padEnd(4)} ${p.title} (${status[p.id].by})`);
  for (const p of pick("ready")) console.log(`ready    ${p.id.padEnd(4)} ${p.size}  wave ${w.get(p.id)}  ${p.title}`);
} else if (command === "claim") {
  const p = patch();
  const name = rest.join(" ").trim();
  if (!name) fail(`claim needs a name\n${USAGE}`, 2);
  const s = stateOf(p, status);
  if (s === "done" || s === "claimed") fail(`patch ${id} is already ${s}`);
  if (s === "blocked" && !force) fail(`patch ${id} waits for ${p.needs.filter((n) => status[n]?.state !== "done").join(", ")}`);
  status[id] = { state: "claimed", by: name };
  saveStatus(status);
  write();
  console.log(`claimed ${id}`);
} else if (command === "release") {
  patch();
  if (status[id]?.state !== "claimed") fail(`patch ${id} is not claimed`);
  delete status[id];
  saveStatus(status);
  write();
  console.log(`released ${id}`);
} else if (command === "done") {
  const p = patch();
  const waiting = p.needs.filter((n) => status[n]?.state !== "done");
  if (waiting.length && !force) fail(`patch ${id} waits for ${waiting.join(", ")}`);
  status[id] = { state: "done", by: status[id]?.by ?? "" };
  saveStatus(status);
  write();
  console.log(`done ${id}`);
} else if (command === "write") {
  write();
  console.log("wrote LEDGER.md and docs/patches");
} else if (command === "check") {
  const stale = [...generated(patches, status)]
    .filter(([file, text]) => !fs.existsSync(at(file)) || fs.readFileSync(at(file), "utf8").replace(/\r\n/g, "\n") !== text)
    .map(([file]) => file);
  if (stale.length) fail(`out of date: ${stale.join(", ")}\nFix: npm run ledger -- write`);
  console.log(`plan ok: ${patches.length} patches`);
} else {
  fail(USAGE, 2);
}
