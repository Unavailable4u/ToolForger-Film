import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const USAGE = `usage: node scripts/capture-partners.mjs [--check] [--repo <toolforge checkout>] [--runs <folder>] [--out <file>]

Reads partner-runs/{package,wellknown,sandcovery,boxlite}.json and the lines of ToolForge code that call each partner, and writes
src/data/partners.json. With --check it validates the committed file and writes nothing.
Default repo: $TOOLFORGE_REPO, else ../toolforge.
Exit codes: 0 success, 1 failure (with a Fix: line), 2 usage error.`;

function fail(message, fix) {
  console.error(`error: ${message}`);
  if (fix) console.error(`Fix: ${fix}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const opts = {
  check: false,
  repo: process.env.TOOLFORGE_REPO || path.resolve(root, "..", "toolforge"),
  runs: path.join(root, "partner-runs"),
  out: path.join(root, "src", "data", "partners.json"),
};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--help" || a === "-h") {
    console.log(USAGE);
    process.exit(0);
  } else if (a === "--check") opts.check = true;
  else if (a === "--repo") opts.repo = path.resolve(args[++i] ?? "");
  else if (a === "--runs") opts.runs = path.resolve(args[++i] ?? "");
  else if (a === "--out") opts.out = path.resolve(args[++i] ?? "");
  else {
    console.error(`unknown flag: ${a}\n${USAGE}`);
    process.exit(2);
  }
}

const RUN_STEP = "run step 1 of docs/guide/partner-film.md on your machine, then copy the files into partner-runs/";
const CODE_SPECS = {
  wellknown: { file: "src/toolforge/partners/wellknown.py", anchor: "secretscan.scan(text)", before: 0, count: 6 },
  sandcovery: { file: "src/toolforge/partners/sandcovery.py", anchor: '!= "deny_all"', before: 1, count: 3 },
  boxlite: { file: "src/toolforge/partners/boxlite.py", anchor: '"disabled"', before: 0, count: 3 },
  takeover: { file: "src/toolforge/services/corroborate.py", anchor: "first.status != SKIPPED", before: 2, count: 6 },
};
const MAX_LINES = 6;
const MAX_LISTINGS = 3;
const CHECKED = ["agreed", "disagreed"];

const KEY_LIKE = /\b(?:sk|key|token|bearer)[-_ :="']*(?=[A-Za-z0-9]*\d)[A-Za-z0-9]{24,}\b/i;
const HOME_PATH = /(?:\/home\/[A-Za-z0-9._-]+|\/Users\/[A-Za-z0-9._-]+|[A-Za-z]:\\Users\\[A-Za-z0-9._-]+)/;

function scanText(label, text) {
  const key = text.match(KEY_LIKE);
  if (key)
    fail(
      `${label} holds something that looks like a key: "${key[0].slice(0, 12)}..."`,
      "remove the secret from the source and run step 1 again",
    );
  const home = text.match(HOME_PATH);
  if (home) fail(`${label} holds a home folder path: "${home[0]}"`, "remove the path from the run output and run step 1 again");
}

function readRun(name) {
  const file = path.join(opts.runs, `${name}.json`);
  if (!fs.existsSync(file)) fail(`${path.relative(root, file)} is missing`, RUN_STEP);
  const text = fs.readFileSync(file, "utf8");
  if (!text.trim()) fail(`${path.relative(root, file)} is empty`, `run its step 1 command again and wait for the prompt to return`);
  scanText(`${name}.json`, text);
  try {
    return JSON.parse(text);
  } catch {
    fail(`${path.relative(root, file)} is not JSON`, "run its step 1 command again; the file must hold only the command's output");
  }
}

const evidence = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "evidence.json"), "utf8"));

function recordedSha(ref) {
  const event = evidence.events.find((e) => e.type === "forge.submitted" && e.tool === ref);
  const sha = event?.facts?.code_sha;
  return typeof sha === "string" && sha ? sha : null;
}

function sameCode(ref, codeSha) {
  const recorded = recordedSha(ref);
  return Boolean(recorded) && typeof codeSha === "string" && codeSha.startsWith(recorded);
}

function codeAround(spec) {
  const file = path.join(opts.repo, ...spec.file.split("/"));
  if (!fs.existsSync(file)) {
    fail(`${spec.file} is missing in ${opts.repo}`, "set TOOLFORGE_REPO to your ToolForge checkout, or pass --repo <path>");
  }
  const all = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").split("\n");
  const hit = all.findIndex((line) => line.includes(spec.anchor));
  if (hit < 0) {
    fail(`${spec.file} does not contain ${spec.anchor}`, "use the same ToolForge version the partner runs were made with, then rerun");
  }
  let start = Math.max(0, hit - spec.before);
  let lines = all.slice(start, start + Math.min(spec.count ?? MAX_LINES, MAX_LINES)).map((line) => line.replace(/\s+$/, ""));
  while (lines.length && !lines[0].trim()) {
    lines.shift();
    start += 1;
  }
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  return { file: spec.file, startLine: start + 1, lines };
}

function toolforgeCommit() {
  const result = spawnSync("git", ["-C", opts.repo, "rev-parse", "HEAD"], { encoding: "utf8" });
  const sha = result.status === 0 ? result.stdout.trim() : "";
  if (!/^[0-9a-f]{40}$/.test(sha))
    fail(`${opts.repo} is not a git checkout`, "set TOOLFORGE_REPO to your ToolForge checkout, or pass --repo <path>");
  return sha;
}

function describeRun(run) {
  return {
    ref: run.ref,
    provider: run.provider,
    status: run.status,
    summary: run.summary,
    hints: Array.isArray(run.hints) ? run.hints : [],
    metrics: run.metrics ?? {},
    checkedAt: run.checked_at,
  };
}

function build() {
  const pkg = readRun("package");
  const wk = readRun("wellknown");
  const sc = readRun("sandcovery");
  const bl = readRun("boxlite");

  if (wk.status !== "ok") {
    fail(
      `wellknown status is "${wk.status}"`,
      "set TOOLFORGE_WELLKNOWN_BASE_URL and the key in the ToolForge .env, then repeat the wellknown block of step 1",
    );
  }
  if (sc.provider !== "sandcovery") {
    fail(`sandcovery.json says provider "${sc.provider}"`, "run the sandcovery command with TOOLFORGE_REMOTE_PROVIDER=sandcovery");
  }
  if (!CHECKED.includes(sc.status)) {
    fail(
      `sandcovery status is "${sc.status}", and a run that checked nothing proves nothing`,
      "read its summary, fix the cause and run the sandcovery command again",
    );
  }
  if (bl.provider !== "boxlite") {
    fail(`boxlite.json says provider "${bl.provider}"`, "run the boxlite command with TOOLFORGE_REMOTE_BACKUP_PROVIDER=boxlite");
  }
  if (!CHECKED.includes(bl.status)) {
    fail(
      `boxlite status is "${bl.status}", and a run that checked nothing proves nothing`,
      "read its summary, fix the cause and run the boxlite command again",
    );
  }
  const hints = Array.isArray(bl.hints) ? bl.hints : [];
  const tried = hints.find((hint) => /sandcovery was tried first/i.test(hint));
  if (!tried) {
    fail(
      "no hint in boxlite.json says that sandcovery was tried first",
      "run the boxlite command with TOOLFORGE_SANDCOVERY_BASE_URL=http://127.0.0.1:9 so the first provider cannot answer",
    );
  }
  if (!(sc.ref === bl.ref && bl.ref === pkg.ref)) {
    fail(
      `refs differ: package ${pkg.ref}, sandcovery ${sc.ref}, boxlite ${bl.ref}`,
      "export one REF and run the package, sandcovery and boxlite commands again",
    );
  }
  const candidates = Array.isArray(wk.candidates) ? wk.candidates : [];

  const data = {
    schema: 1,
    capturedAt: [wk.asked_at, sc.checked_at, bl.checked_at].filter(Boolean).sort().pop(),
    toolforgeCommit: toolforgeCommit(),
    tool: { ref: pkg.ref, codeSha: pkg.code_sha, sameCodeAsRecording: sameCode(pkg.ref, pkg.code_sha) },
    wellknown: {
      askedAt: wk.asked_at,
      query: wk.query,
      status: wk.status,
      count: candidates.length,
      listings: candidates.slice(0, MAX_LISTINGS).map((c) => ({
        name: c.name,
        kind: c.kind,
        observed: c.observed,
        publisher: c.publisher,
      })),
    },
    sandcovery: describeRun(sc),
    boxlite: {
      ...describeRun(bl),
      firstSkippedBecause: tried.replace(/^.*?did not check it:\s*/i, "").trim(),
      outageSimulated: true,
    },
    code: {
      wellknown: codeAround(CODE_SPECS.wellknown),
      sandcovery: codeAround(CODE_SPECS.sandcovery),
      boxlite: codeAround(CODE_SPECS.boxlite),
      takeover: codeAround(CODE_SPECS.takeover),
    },
  };
  return data;
}

function problems(data) {
  const found = [];
  const need = (ok, text, fix) => {
    if (!ok) found.push({ text, fix });
  };
  const str = (v) => typeof v === "string" && v.length > 0;
  need(data && data.schema === 1, "schema is not 1", "run node scripts/capture-partners.mjs");
  if (!data || data.schema !== 1) return found;
  need(
    str(data.capturedAt) && str(data.toolforgeCommit),
    "capturedAt or toolforgeCommit is missing",
    "run node scripts/capture-partners.mjs",
  );
  need(
    data.tool && str(data.tool.ref) && str(data.tool.codeSha),
    "tool.ref or tool.codeSha is missing",
    "run node scripts/capture-partners.mjs",
  );
  if (data.tool) {
    need(
      data.tool.sameCodeAsRecording === sameCode(data.tool.ref, data.tool.codeSha),
      "tool.sameCodeAsRecording does not match the recording's code hash",
      "run node scripts/capture-partners.mjs; never edit the file by hand",
    );
  }
  const wk = data.wellknown;
  need(
    wk && wk.status === "ok" && str(wk.query) && str(wk.askedAt),
    "wellknown must hold an ok run with its query and date",
    "repeat the wellknown block of step 1",
  );
  if (wk) {
    need(
      Array.isArray(wk.listings) && wk.listings.length <= MAX_LISTINGS,
      `wellknown.listings must hold at most ${MAX_LISTINGS}`,
      "run node scripts/capture-partners.mjs",
    );
    need(
      Number.isInteger(wk.count) && wk.count >= (wk.listings?.length ?? 0),
      "wellknown.count is smaller than the listings shown",
      "run node scripts/capture-partners.mjs",
    );
    for (const l of wk.listings ?? []) {
      need(
        str(l.name) && str(l.kind) && str(l.observed) && str(l.publisher),
        "a listing lacks name, kind, observed or publisher",
        "run node scripts/capture-partners.mjs",
      );
    }
  }
  const sc = data.sandcovery;
  need(
    sc && sc.provider === "sandcovery" && CHECKED.includes(sc.status),
    "sandcovery must be an agreed or disagreed run by sandcovery",
    "repeat the sandcovery command of step 1",
  );
  const bl = data.boxlite;
  need(
    bl && bl.provider === "boxlite" && CHECKED.includes(bl.status),
    "boxlite must be an agreed or disagreed run by boxlite",
    "repeat the boxlite command of step 1",
  );
  if (bl) {
    need(bl.outageSimulated === true, "boxlite.outageSimulated must be true", "run node scripts/capture-partners.mjs");
    need(str(bl.firstSkippedBecause), "boxlite.firstSkippedBecause is missing", "run node scripts/capture-partners.mjs");
    need(
      (bl.hints ?? []).some((hint) => /sandcovery was tried first/i.test(hint)),
      "no boxlite hint says that sandcovery was tried first",
      "repeat the boxlite command of step 1",
    );
  }
  if (data.tool && sc && bl) {
    need(
      sc.ref === bl.ref && bl.ref === data.tool.ref,
      "tool, sandcovery and boxlite refs differ",
      "run the three commands of step 1 with one REF",
    );
  }
  for (const [id, spec] of Object.entries(CODE_SPECS)) {
    const c = data.code?.[id];
    need(c && c.file === spec.file, `code.${id}.file is missing or wrong`, "run node scripts/capture-partners.mjs");
    if (!c) continue;
    need(
      Number.isInteger(c.startLine) && c.startLine >= 1,
      `code.${id}.startLine is not a line number`,
      "run node scripts/capture-partners.mjs",
    );
    need(
      Array.isArray(c.lines) && c.lines.length >= 1 && c.lines.length <= MAX_LINES,
      `code.${id}.lines must hold 1 to ${MAX_LINES} lines`,
      "run node scripts/capture-partners.mjs",
    );
    need(
      (c.lines ?? []).some((line) => line.includes(spec.anchor)),
      `code.${id} does not show ${spec.anchor}`,
      "run node scripts/capture-partners.mjs",
    );
  }
  const text = JSON.stringify(data);
  need(!KEY_LIKE.test(text), "a value looks like a key", "remove the secret and capture again");
  need(!HOME_PATH.test(text), "a value holds a home folder path", "remove the path and capture again");
  return found;
}

function report(found) {
  for (const f of found) console.error(`error: ${f.text}`);
  for (const fix of new Set(found.map((f) => f.fix))) console.error(`Fix: ${fix}`);
  process.exit(1);
}

if (opts.check) {
  if (!fs.existsSync(opts.out)) fail(`${path.relative(root, opts.out)} does not exist`, "run node scripts/capture-partners.mjs");
  let data;
  try {
    data = JSON.parse(fs.readFileSync(opts.out, "utf8"));
  } catch {
    fail(`${path.relative(root, opts.out)} is not JSON`, "run node scripts/capture-partners.mjs");
  }
  const found = problems(data);
  if (found.length) report(found);
  console.log(
    `partners ok: ${path.relative(root, opts.out)} (${data.tool.ref}, ${data.wellknown.count} listings, ${data.sandcovery.status}, ${data.boxlite.status})`,
  );
  process.exit(0);
}

const data = build();
const found = problems(data);
if (found.length) report(found);
fs.mkdirSync(path.dirname(opts.out), { recursive: true });
fs.writeFileSync(opts.out, `${JSON.stringify(data, null, 2)}\n`);
console.log(`wrote ${path.relative(root, opts.out)}`);
console.log(`tool ${data.tool.ref}, same code as the recording: ${data.tool.sameCodeAsRecording}`);
console.log(
  `wellknown ${data.wellknown.status}, ${data.wellknown.count} listings; sandcovery ${data.sandcovery.status}; boxlite ${data.boxlite.status}`,
);
for (const [id, c] of Object.entries(data.code)) {
  console.log(`\n${id}: ${c.file} from line ${c.startLine}`);
  c.lines.forEach((line, i) => console.log(`  ${String(c.startLine + i).padStart(4)}  ${line}`));
}
