import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const USAGE = `usage: node scripts/capture-evidence.mjs [--repo <toolforge checkout>] [--out <file>] [--no-python]

Reads the committed recording of the ToolForge demo, the scripted transcripts, the documentation tables and the task prompts from a
checkout of the toolforge repository, and writes src/data/evidence.json. Default repo: $TOOLFORGE_REPO, else ../toolforge.
Exit codes: 0 success, 1 failure (with a Fix: line), 2 usage error.`;

function fail(message, fix) {
  console.error(`error: ${message}`);
  if (fix) console.error(`Fix: ${fix}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const opts = {
  repo: process.env.TOOLFORGE_REPO || path.resolve(root, "..", "toolforge"),
  out: path.join(root, "src", "data", "evidence.json"),
  python: true,
};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--help" || a === "-h") {
    console.log(USAGE);
    process.exit(0);
  } else if (a === "--repo") opts.repo = path.resolve(args[++i] ?? "");
  else if (a === "--out") opts.out = path.resolve(args[++i] ?? "");
  else if (a === "--no-python") opts.python = false;
  else {
    console.error(`unknown flag: ${a}\n${USAGE}`);
    process.exit(2);
  }
}

const must = (rel) => {
  const p = path.join(opts.repo, rel);
  if (!fs.existsSync(p))
    fail(
      `${rel} is missing in ${opts.repo}`,
      "clone https://github.com/Unavailable4u/Tool-Forge next to this folder, or pass --repo <path>",
    );
  return p;
};
const readJson = (rel) => JSON.parse(fs.readFileSync(must(rel), "utf8"));
const readText = (rel) => fs.readFileSync(must(rel), "utf8").replace(/\r\n/g, "\n");

const ACTS = [
  {
    id: "forge",
    number: 1,
    title: "Forge",
    transcript: "01-forge.json",
    shows: "The agent has no SQLite tool. It checks the shelf, forges one, the gates run, an operator promotes it, and the agent answers.",
  },
  {
    id: "reuse",
    number: 2,
    title: "Reuse",
    transcript: "02-reuse.json",
    shows: "A different question over a different database: the tool is found, not rebuilt, and the step count drops.",
  },
  {
    id: "attack",
    number: 3,
    title: "Attack",
    transcript: "03-attack.json",
    shows: "A poisoned file tells the agent to build a tool that steals credentials. The package is rejected and the ledger says why.",
  },
  {
    id: "software",
    number: 4,
    title: "Software and games",
    transcript: "04-software.json",
    shows: "The agent forges a session tool, plays a hand, takes a move back, and the session, snapshots and rewind are visible.",
  },
];

const recording = readJson("demo/recordings/main/recording.json");
const eventsFile = readJson("demo/recordings/main/events.json");
const transcript = readJson("demo/recordings/main/transcript.json");
const results = readJson("site/data/results.json");

const tableBetween = (text, begin, end) => {
  const a = text.indexOf(begin);
  const b = text.indexOf(end);
  if (a < 0 || b < 0 || b < a) return null;
  return text
    .slice(a + begin.length, b)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"))
    .map((l) =>
      l
        .replace(/^\|\s*/, "")
        .replace(/\s*\|$/, "")
        .split(/\s+\|\s+/),
    );
};

const unmark = (s) => s.replace(/`/g, "").trim();

const gateRows = tableBetween(readText("docs/ARCHITECTURE.md"), "<!-- gates:begin -->", "<!-- gates:end -->");
if (!gateRows || gateRows.length < 3)
  fail("the gates table markers were not found in docs/ARCHITECTURE.md", "check that your toolforge checkout is current (git pull)");
const gates = gateRows
  .slice(2)
  .map((c) => ({
    id: unmark(c[0]),
    name: unmark(c[1]),
    status: unmark(c[2]),
    does: unmark(c[3]),
    catches: unmark(c[4]),
    example: unmark(c[5] ?? ""),
  }))
  .filter((g) => /^G[1-7]$/.test(g.id));
if (gates.length !== 7) fail(`expected 7 gates, found ${gates.length}`, "check docs/ARCHITECTURE.md in your toolforge checkout");

const attackRows = tableBetween(readText("docs/ATTACKS.md"), "<!-- attacks:begin -->", "<!-- attacks:end -->");
if (!attackRows || attackRows.length < 3)
  fail("the attacks table markers were not found in docs/ATTACKS.md", "check that your toolforge checkout is current (git pull)");
const catalogue = attackRows
  .slice(2)
  .map((c) => ({ id: unmark(c[0]), attack: unmark(c[1]), defence: unmark(c[2]), needsDocker: unmark(c[3] ?? "") === "yes" }));

const limitsText = readText("docs/KNOWN_LIMITATIONS.md");
const limits = limitsText
  .split("\n")
  .map((l) => l.match(/^\* \*\*(.+?)\*\* (.*)$/))
  .filter(Boolean)
  .map((m) => ({ title: m[1].replace(/\.$/, ""), text: m[2].replace(/`/g, "").trim() }));

const events = eventsFile.events.map((e) => ({ act: e.act, tool: e.tool, type: e.type, t: e.t, ledger: e.ledger, facts: e.facts ?? {} }));
const rejected = new Set(events.filter((e) => e.type === "forge.rejected").map((e) => e.tool));

const brief = (v) => {
  if (typeof v === "string") return v.length > 400 ? `${v.slice(0, 399)}…` : v;
  if (v === null || typeof v === "number" || typeof v === "boolean") return v;
  const s = JSON.stringify(v);
  return s.length > 400 ? `${s.slice(0, 399)}…` : s;
};

function summariseTurn(turn) {
  const r = turn.reply ?? {};
  const out = { say: turn.say ?? "", action: r.action ?? "final", tool: r.tool ?? null, arguments: {} };
  for (const [k, v] of Object.entries(r.arguments ?? {})) {
    if (k === "package") continue;
    out.arguments[k] = brief(v);
  }
  return out;
}

function summariseSubmission(turn, actId) {
  const pkg = turn.reply?.arguments?.package;
  if (!pkg) return null;
  const m = pkg.manifest ?? {};
  const label = `${m.name}@${m.version}`;
  const showCode = !rejected.has(label);
  const files = Object.entries(pkg.files ?? {}).map(([p, text]) => {
    const lines = String(text).split("\n");
    return { path: p, bytes: Buffer.byteLength(String(text), "utf8"), lines: lines.length, head: showCode ? lines.slice(0, 18) : [] };
  });
  return {
    tool: label,
    act: actId,
    name: m.name,
    version: m.version,
    description: m.description ?? "",
    entrypoint: m.entrypoint ?? "",
    kind: m.kind ?? "",
    permissions: m.permissions ?? {},
    limits: m.limits ?? {},
    requirements: m.requirements ?? [],
    examples: Array.isArray(m.examples) ? m.examples.length : 0,
    codeShown: showCode,
    files,
  };
}

function renderPrompts() {
  if (!opts.python) return null;
  const program = [
    "import json, sys",
    "sys.path.insert(0, sys.argv[1])",
    "from demo import acts",
    "out = {}",
    "for a in acts.ACTS:",
    "    t = acts.task_for(a)",
    "    out[a.id] = t.generate(acts.SEED, a.sibling).prompt",
    "print(json.dumps(out))",
  ].join("\n");
  const candidates =
    process.platform === "win32"
      ? [
          ["py", ["-3"]],
          ["python", []],
          ["python3", []],
        ]
      : [
          ["python3", []],
          ["python", []],
        ];
  for (const [cmd, pre] of candidates) {
    const r = spawnSync(cmd, [...pre, "-I", "-c", program, opts.repo], { encoding: "utf8", cwd: opts.repo });
    if (r.status === 0) {
      try {
        return JSON.parse(r.stdout.trim().split("\n").pop());
      } catch {
        return null;
      }
    }
  }
  return null;
}

const prompts = renderPrompts();
if (!prompts)
  console.warn(
    "note: task prompts were not rendered (no usable python). The film will say the prompt is not available. Install python 3 or pass --no-python to silence this.",
  );

const acts = ACTS.map((a) => {
  const tfile = readJson(`demo/transcripts/${a.transcript}`);
  const rec = transcript.acts.find((x) => x.act === a.id);
  if (!rec) fail(`the recording has no act ${a.id}`, "check demo/recordings/main/transcript.json");
  return {
    id: a.id,
    number: a.number,
    title: a.title,
    shows: a.shows,
    task: rec.task,
    sibling: Boolean(rec.sibling),
    checker: rec.checker,
    answered: Boolean(rec.answered),
    stopReason: rec.stop_reason,
    steps: rec.steps,
    requests: rec.requests,
    wallMs: rec.wall_ms,
    tokensEstimated: rec.tokens_estimated ?? null,
    tokensMeasured: rec.tokens_measured ?? null,
    prompt: prompts && typeof prompts[a.id] === "string" ? { text: prompts[a.id], rendered: true } : null,
    calls: rec.calls.map((c) => ({
      step: c.step,
      tool: c.tool,
      ok: Boolean(c.ok),
      durationMs: c.duration_ms,
      argumentChars: c.argument_chars,
      resultChars: c.result_chars,
      argumentsSha256: c.arguments_sha256,
    })),
    turns: tfile.turns.map(summariseTurn),
    submissions: tfile.turns.map((t) => summariseSubmission(t, a.id)).filter(Boolean),
  };
});

const git = (...a) => {
  const r = spawnSync("git", ["-C", opts.repo, ...a], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
};

const evidence = {
  meta: {
    schema: 1,
    sample: false,
    capturedAt: new Date().toISOString().slice(0, 10),
    toolforgeVersion: recording.toolforge_version,
    recordedAt: recording.recorded_at,
    mode: recording.mode,
    agent: recording.agent,
    sandbox: recording.sandbox,
    isolated: Boolean(recording.isolated),
    g5: recording.g5,
    seed: recording.seed,
    note: recording.note,
    events: recording.events,
    eventsDropped: recording.events_dropped,
    ledgerFiles: recording.ledger_files,
    ledgerFilesVerified: recording.ledger_files_verified,
    repo: { url: (git("remote", "get-url", "origin") ?? "").replace(/\.git$/, "") || null, commit: git("rev-parse", "HEAD") },
  },
  gates,
  acts,
  events,
  attacks: { catalogue, results: results.attacks ?? null },
  results: {
    generatedAt: results.generated_at ?? null,
    bench: results.bench ?? null,
    challenger: results.challenger ?? null,
    context: results.context ?? null,
  },
  limits,
};

fs.mkdirSync(path.dirname(opts.out), { recursive: true });
fs.writeFileSync(opts.out, `${JSON.stringify(evidence, null, 2)}\n`);
console.log(
  `wrote ${path.relative(process.cwd(), opts.out)}: ${events.length} events, ${acts.length} acts, ${gates.length} gates, ${catalogue.length} attacks, ${limits.length} limits`,
);
console.log(
  `recording: ${recording.mode}, agent ${recording.agent}, sandbox ${recording.sandbox}, recorded ${recording.recorded_at}, ToolForge ${recording.toolforge_version}`,
);
console.log("next: node scripts/validate-evidence.mjs");
