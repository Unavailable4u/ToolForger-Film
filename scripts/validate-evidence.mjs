import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const args = process.argv.slice(2);
let file = path.join(root, "src", "data", "evidence.json");
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--file") file = path.resolve(args[++i] ?? "");
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log(
      "usage: node scripts/validate-evidence.mjs [--file <evidence.json>]\nExit codes: 0 valid, 1 invalid (each problem ends with a Fix: hint), 2 usage error.",
    );
    process.exit(0);
  } else {
    console.error(`unknown flag: ${args[i]}`);
    process.exit(2);
  }
}

if (!fs.existsSync(file)) {
  console.error(`error: ${file} does not exist\nFix: run npm run evidence -- --repo <path to your toolforge checkout>`);
  process.exit(1);
}

let ev;
try {
  ev = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (e) {
  console.error(`error: ${file} is not valid JSON (${e.message})\nFix: run npm run evidence again`);
  process.exit(1);
}

const problems = [];
const warnings = [];
const bad = (msg, fix) => problems.push(`${msg}\n  Fix: ${fix}`);
const GATES = ["G1", "G2", "G3", "G4", "G5", "G6", "G7"];
const ACTS = ["forge", "reuse", "attack", "software"];
const recapture = "run npm run evidence again from a current toolforge checkout";

if (ev.meta?.schema !== 1) bad("meta.schema is not 1", recapture);
if (ev.meta?.sample) warnings.push("meta.sample is true: this is sample data, not a real recording");
if (!Array.isArray(ev.gates) || ev.gates.map((g) => g.id).join() !== GATES.join()) bad("gates must be G1..G7 in order", recapture);
if (!Array.isArray(ev.acts) || ev.acts.map((a) => a.id).join() !== ACTS.join())
  bad("acts must be forge, reuse, attack, software in order", recapture);
if (!Array.isArray(ev.events) || ev.events.length === 0) bad("events is empty", recapture);

if (problems.length === 0) {
  if (ev.events.length !== ev.meta.events) bad(`events has ${ev.events.length} entries but meta.events says ${ev.meta.events}`, recapture);
  if (ev.meta.eventsDropped !== 0) warnings.push(`the recording dropped ${ev.meta.eventsDropped} events`);
  if (ev.meta.ledgerFilesVerified !== ev.meta.ledgerFiles)
    bad(
      `ledger files verified ${ev.meta.ledgerFilesVerified} of ${ev.meta.ledgerFiles}`,
      "do not film a recording whose ledgers did not verify; record the demo again",
    );

  let prev = -1;
  for (const [i, e] of ev.events.entries()) {
    if (!ACTS.includes(e.act)) bad(`event ${i} has unknown act ${e.act}`, recapture);
    if (typeof e.t !== "number" || e.t < prev) bad(`event ${i} (${e.type}) breaks time order`, recapture);
    prev = typeof e.t === "number" ? e.t : prev;
  }

  const key = (e) => `${e.tool}|${e.facts?.gate}`;
  const started = new Set(ev.events.filter((e) => e.type === "forge.gate.started").map(key));
  const finished = new Set(ev.events.filter((e) => /^forge\.gate\.(passed|failed|skipped)$/.test(e.type)).map(key));
  for (const k of started) if (!finished.has(k)) bad(`gate ${k} started and never finished`, recapture);

  const verified = new Set(ev.events.filter((e) => e.type === "forge.verified").map((e) => e.tool));
  for (const e of ev.events.filter((x) => x.type === "forge.promoted")) {
    if (!verified.has(e.tool)) bad(`${e.tool} was promoted without a verified event`, recapture);
  }

  const tools = new Set(ev.events.map((e) => e.tool));
  for (const a of ev.acts) {
    if (!a.calls?.length) bad(`act ${a.id} has no calls`, recapture);
    if (a.steps !== a.calls.length) warnings.push(`act ${a.id}: steps ${a.steps} differs from calls ${a.calls.length}`);
    for (const s of a.submissions) if (!tools.has(s.tool)) bad(`submission ${s.tool} has no ledger events`, recapture);
    if (!a.prompt) warnings.push(`act ${a.id} has no rendered task prompt; the film must say the prompt is not available`);
    if (a.tokensMeasured === null && a.tokensEstimated !== null)
      warnings.push(`act ${a.id}: tokens are estimates only (tokensMeasured is null)`);
  }

  if (!Array.isArray(ev.attacks?.catalogue) || ev.attacks.catalogue.length === 0) bad("the attack catalogue is empty", recapture);
  if (!Array.isArray(ev.limits) || ev.limits.length === 0) bad("limits is empty", recapture);
  if (ev.meta.g5 === "skipped") warnings.push("G5 was skipped in this recording: never say all gates passed");
  if (ev.meta.agent === "scripted") warnings.push("the agent was scripted: never imply a language model chose the actions");
  for (const part of ["bench", "challenger"])
    if (ev.results?.[part] == null) warnings.push(`${part} results are not measured: show them as not measured`);
  if (ev.attacks?.results == null) warnings.push("attack results are not measured: show only the catalogue size");
}

if (problems.length) {
  console.error(`${problems.length} problem${problems.length === 1 ? "" : "s"} in ${path.relative(process.cwd(), file)}:`);
  for (const p of problems) console.error(`- ${p}`);
  process.exit(1);
}

console.log(
  `evidence ok: ${ev.events.length} events, ${ev.acts.length} acts, ${ev.attacks.catalogue.length} attacks catalogued, ledgers ${ev.meta.ledgerFilesVerified}/${ev.meta.ledgerFiles} verified`,
);
for (const w of warnings) console.log(`note: ${w}`);
