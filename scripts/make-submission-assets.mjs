import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { tsImport } from "tsx/esm/api";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const outDir = path.join(root, "out", "submission");
const tmpDir = path.join(outDir, ".tmp");
const FILM = "ToolForgeCut";
const COVER = "DevCover";
const INSERT_FIRST_CAPTION = 15;
const MIN_CUE_FRAMES = 10;

const USAGE = [
  "usage: node scripts/make-submission-assets.mjs [options]",
  "",
  "  (no options)   out/submission/cover.png, four thumbnails, captions.srt, film-info.json",
  "  --skip-stills  write captions.srt and film-info.json only (no browser needed)",
  "  --browser PATH use this Chrome or chrome-headless-shell instead of Remotion's own",
  "  --help         this text",
  "",
  "Exit codes: 0 done, 1 failed (each problem ends with a Fix: line), 2 usage error.",
].join("\n");

const fail = (message, fix, code = 1) => {
  console.error(`submission: ${message}`);
  console.error(`Fix: ${fix}`);
  process.exit(code);
};

const args = process.argv.slice(2);
const opts = { skipStills: false, browser: process.env.REMOTION_BROWSER_EXECUTABLE || null };
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--help" || arg === "-h") {
    console.log(USAGE);
    process.exit(0);
  } else if (arg === "--skip-stills") opts.skipStills = true;
  else if (arg === "--browser") {
    const value = args[++i];
    if (!value || value.startsWith("--")) fail("--browser expects the path of a Chrome executable", "run node scripts/make-submission-assets.mjs --help", 2);
    opts.browser = path.resolve(value);
  } else fail(`unknown option ${arg}`, "run node scripts/make-submission-assets.mjs --help", 2);
}

const chromeFix =
  "Remotion needs a headless Chrome and downloads one on first use: connect to the network once and run again, or pass --browser <path to chrome or chrome-headless-shell>";

const explain = (error) => {
  const message = error && error.message ? error.message.split("\n")[0] : String(error);
  if (/chrom|browser|puppeteer|remotion\.media|ENOTFOUND|download/i.test(message)) return { message, fix: chromeFix };
  return { message, fix: "run npm run typecheck, then npm run studio and open the composition named in the message" };
};

const crash = (error) => {
  const { message, fix } = explain(error);
  fail(`failed: ${message}`, fix);
};
process.on("unhandledRejection", crash);
process.on("uncaughtException", crash);

const unwrap = (ns) => {
  const d = ns && typeof ns === "object" ? ns.default : undefined;
  return d && typeof d === "object" ? { ...d, ...ns } : ns;
};

const toPosix = (file) => file.split(path.sep).join("/");
const rel = (file) => toPosix(path.relative(root, file));

const importTs = async (file) => unwrap(await tsImport(file, import.meta.url));

const absolutise = (text, dir) => text.replace(/from\s+"(\.{1,2}\/[^"]+)"/g, (_, spec) => `from "${toPosix(path.resolve(dir, spec))}"`);

const probe = async (file, expression) => {
  const source = path.join(root, ...file.split("/"));
  fs.mkdirSync(tmpDir, { recursive: true });
  const copy = path.join(tmpDir, path.basename(source));
  fs.writeFileSync(copy, `${absolutise(fs.readFileSync(source, "utf8"), path.dirname(source))}\nexport const __probe = ${expression};\n`);
  const mod = await importTs(copy);
  if (mod.__probe === undefined) throw new Error(`${file} did not give a value for ${expression}`);
  return mod.__probe;
};

const lines = (text) => (Array.isArray(text) ? text.join("\n") : String(text)).trim();

const edit = await importTs("../src/config/edit.ts");
const timeline = await importTs("../src/config/timeline.ts");
const { CUT, CUT_TOTAL, outStarts, segmentLength, toOutput } = edit;
const { FPS, STAGE } = timeline;

const cues = [];
const addSource = (start, end, text) => {
  CUT.forEach((segment, i) => {
    if (segment.kind !== "film") return;
    const a = Math.max(start, segment.from);
    const b = Math.min(end - 1, segment.to);
    if (a > b) return;
    cues.push({ from: outStarts[i] + a - segment.from, to: outStarts[i] + b - segment.from + 1, text: lines(text) });
  });
};
const insertStart = (id) => {
  const index = CUT.findIndex((segment) => segment.kind === "insert" && segment.id === id);
  if (index < 0) throw new Error(`the cut has no ${id} insert`);
  return outStarts[index];
};
const addInsert = (id, start, end, text) => {
  const base = insertStart(id);
  cues.push({ from: base + start, to: base + end, text: lines(text) });
};

const SCENE_FILES = [
  "src/scenes/s2/S2a.tsx",
  "src/scenes/s2/S2b.tsx",
  "src/scenes/s2/S2c.tsx",
  "src/scenes/S3Reuse.tsx",
  "src/scenes/s4/S4a.tsx",
  "src/scenes/s4/S4b.tsx",
  "src/scenes/s4/S4c.tsx",
  "src/scenes/s4/S4d.tsx",
  "src/scenes/S5Session.tsx",
  "src/scenes/S7Measured.tsx",
  "src/scenes/S8Architecture.tsx",
];

const openCopy = (await importTs("../src/config/copy/open.ts")).openCopy;
const wellknownCopy = (await importTs("../src/config/copy/wellknown.ts")).wellknownCopy;
const sandcoveryCopy = (await importTs("../src/config/copy/sandcovery.ts")).sandcoveryCopy;
const boxliteCopy = (await importTs("../src/config/copy/boxlite.ts")).boxliteCopy;
const s9Copy = (await importTs("../src/config/copy/s9.ts")).s9Copy;

let stillPlan = [];

try {
  for (const file of SCENE_FILES) {
    for (const caption of await probe(file, "CAPTIONS")) addSource(caption.start, caption.end, caption.text);
  }

  const ledger = await probe("src/scenes/S6Ledger.tsx", "({ CAPTIONS, VERIFIED, FILES, s6Copy })");
  for (const caption of ledger.CAPTIONS) {
    const text = caption.text === ledger.s6Copy.cap2 ? `${ledger.VERIFIED} ${ledger.s6Copy.of} ${ledger.FILES} ${caption.text}` : caption.text;
    addSource(caption.start, caption.end, text);
  }

  const outro = await probe("src/scenes/S9Outro.tsx", "({ TAGLINE_AT, PARTNERS_AT, END })");
  addSource(outro.TAGLINE_AT, outro.PARTNERS_AT, [s9Copy.tagline, s9Copy.sub]);
  addSource(outro.PARTNERS_AT, outro.END + 1, [s9Copy.partners, s9Copy.human]);

  const open = await probe("src/inserts/Open.tsx", "({ BEATS, INTRO_OUT_START, INTRO_OUT_FRAMES })");
  addInsert("open", 0, open.INTRO_OUT_START + open.INTRO_OUT_FRAMES, [openCopy.headlineA, openCopy.headlineB]);
  addInsert("open", open.BEATS.wellknown.from, open.BEATS.wellknown.to, openCopy.captions.wellknown);
  addInsert("open", open.BEATS.sandcovery.from, open.BEATS.sandcovery.to, openCopy.captions.sandcovery);
  addInsert("open", open.BEATS.boxlite.from, open.BEATS.boxlite.to, openCopy.captions.boxlite);
  addInsert("open", open.BEATS.person.from, open.BEATS.person.to, openCopy.captions.person);

  const wellknown = await probe("src/inserts/Wellknown.tsx", "({ LISTINGS_AT, CODE_AT, CAPTION_END })");
  addInsert("wellknown", INSERT_FIRST_CAPTION, wellknown.LISTINGS_AT, wellknownCopy.cap1);
  addInsert("wellknown", wellknown.LISTINGS_AT, wellknown.CODE_AT, wellknownCopy.cap2);
  addInsert("wellknown", wellknown.CODE_AT, wellknown.CAPTION_END, wellknownCopy.cap3);

  const sandcovery = await probe("src/inserts/Sandcovery.tsx", "({ CODE_AT, STAMP_AT, SCOPE_AT, CAPTION_END })");
  addInsert("sandcovery", INSERT_FIRST_CAPTION, sandcovery.CODE_AT, sandcoveryCopy.cap1);
  addInsert("sandcovery", sandcovery.CODE_AT, sandcovery.STAMP_AT, sandcoveryCopy.cap2);
  addInsert("sandcovery", sandcovery.STAMP_AT, sandcovery.CAPTION_END, sandcoveryCopy.cap3);

  const boxlite = await probe("src/inserts/BoxLite.tsx", "({ FALLBACK_AT, CODE_AT, CAPTION_END })");
  addInsert("boxlite", INSERT_FIRST_CAPTION, boxlite.FALLBACK_AT, boxliteCopy.cap1);
  addInsert("boxlite", boxlite.FALLBACK_AT, boxlite.CODE_AT, boxliteCopy.cap2);
  addInsert("boxlite", boxlite.CODE_AT, boxlite.CAPTION_END, boxliteCopy.cap3);

  const decoys = await probe("src/scenes/s4/S4c.tsx", "({ FIRST_READ_AT, G6_FAILED_AT })");
  const decoySource = Math.round((decoys.FIRST_READ_AT + decoys.G6_FAILED_AT) / 2);
  const decoyFrame = toOutput(decoySource);
  if (decoyFrame === null) throw new Error(`source frame ${decoySource} (the decoy moment) is not in the cut`);

  stillPlan = [
    { file: "thumb-1-opener.png", frame: insertStart("open") + open.BEATS.person.from + 24, what: "opener, all three partners" },
    { file: "thumb-2-wellknown-result.png", frame: insertStart("wellknown") + wellknown.CODE_AT - 10, what: "Wellknown listings" },
    { file: "thumb-3-sandcovery-result.png", frame: insertStart("sandcovery") + sandcovery.SCOPE_AT + 20, what: "Sandcovery result" },
    { file: "thumb-4-decoy-moment.png", frame: decoyFrame, what: "decoys read at G6" },
  ];
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

for (const still of stillPlan) {
  if (!Number.isInteger(still.frame) || still.frame < 0 || still.frame >= CUT_TOTAL) {
    fail(`thumbnail ${still.file} points at frame ${still.frame}, outside 0-${CUT_TOTAL - 1}`, "check src/config/edit.ts and the insert timings it reads");
  }
}

cues.sort((a, b) => a.from - b.from || a.to - b.to);
for (let i = 0; i < cues.length - 1; i++) cues[i].to = Math.min(cues[i].to, cues[i + 1].from);
const kept = cues.filter((cue) => cue.to - cue.from >= MIN_CUE_FRAMES);

const stamp = (frame) => {
  const ms = Math.round((frame / FPS) * 1000);
  const pad = (n, size) => String(n).padStart(size, "0");
  return `${pad(Math.floor(ms / 3600000), 2)}:${pad(Math.floor(ms / 60000) % 60, 2)}:${pad(Math.floor(ms / 1000) % 60, 2)},${pad(ms % 1000, 3)}`;
};

fs.mkdirSync(outDir, { recursive: true });

const srt = kept.map((cue, i) => `${i + 1}\n${stamp(cue.from)} --> ${stamp(cue.to)}\n${cue.text}\n`).join("\n");
fs.writeFileSync(path.join(outDir, "captions.srt"), srt);
console.log(`submission: captions.srt, ${kept.length} cues (${cues.length - kept.length} under ${MIN_CUE_FRAMES} frames dropped)`);

const evidence = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "evidence.json"), "utf8"));
const partners = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "partners.json"), "utf8"));

const info = {
  title: "ToolForge",
  composition: FILM,
  width: STAGE.w,
  height: STAGE.h,
  fps: FPS,
  frames: CUT_TOTAL,
  seconds: CUT_TOTAL / FPS,
  segments: CUT.map((segment, i) => ({
    kind: segment.kind,
    id: segment.kind === "insert" ? segment.id : null,
    sourceFrom: segment.kind === "film" ? segment.from : null,
    sourceTo: segment.kind === "film" ? segment.to : null,
    outputFrom: outStarts[i],
    outputTo: outStarts[i] + segmentLength(segment) - 1,
  })),
  captions: kept.length,
  evidence: evidence.meta,
  partnerRuns: {
    capturedAt: partners.capturedAt,
    toolforgeCommit: partners.toolforgeCommit,
    tool: partners.tool,
    wellknown: { askedAt: partners.wellknown.askedAt, query: partners.wellknown.query, status: partners.wellknown.status, listings: partners.wellknown.count },
    sandcovery: { checkedAt: partners.sandcovery.checkedAt, status: partners.sandcovery.status },
    boxlite: { checkedAt: partners.boxlite.checkedAt, status: partners.boxlite.status, outageSimulated: partners.boxlite.outageSimulated },
  },
  stills: [{ file: "cover.png", composition: COVER, frame: 0 }, ...stillPlan.map((still) => ({ file: still.file, composition: FILM, frame: still.frame }))],
};
fs.writeFileSync(path.join(outDir, "film-info.json"), `${JSON.stringify(info, null, 2)}\n`);
console.log("submission: film-info.json");

if (opts.skipStills) {
  console.log("submission: stills skipped");
  process.exit(0);
}

let browser = null;
const failures = [];

try {
  console.log("submission: bundling");
  let lastStep = -1;
  const serveUrl = await bundle({
    entryPoint: path.join(root, "src", "index.ts"),
    onProgress: (percent) => {
      const step = Math.floor(percent / 25);
      if (step > lastStep) {
        lastStep = step;
        console.log(`submission: bundle ${Math.min(100, step * 25)}%`);
      }
    },
  });

  await ensureBrowser({ browserExecutable: opts.browser ?? undefined, logLevel: "error" });
  browser = await openBrowser("chrome", { browserExecutable: opts.browser ?? undefined });

  const still = async (id, frame, file) => {
    const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, logLevel: "error" });
    if (id === FILM && composition.durationInFrames !== CUT_TOTAL) {
      throw new Error(`composition ${id} has ${composition.durationInFrames} frames, the cut says ${CUT_TOTAL}`);
    }
    const output = path.join(outDir, file);
    await renderStill({ composition, serveUrl, output, frame, imageFormat: "png", puppeteerInstance: browser, overwrite: true, logLevel: "error" });
    if (!fs.existsSync(output) || fs.statSync(output).size === 0) throw new Error("no image was written");
    console.log(`submission: ${file}`);
  };

  const jobs = [{ id: COVER, frame: 0, file: "cover.png" }, ...stillPlan.map((s) => ({ id: FILM, frame: s.frame, file: s.file }))];
  for (const job of jobs) {
    try {
      await still(job.id, job.frame, job.file);
    } catch (error) {
      const message = error && error.message ? error.message.split("\n")[0] : String(error);
      failures.push(`${job.file}: ${message}`);
    }
  }
} catch (error) {
  failures.push(explain(error).message);
} finally {
  if (browser) {
    try {
      await browser.close({ silent: true });
    } catch {
      browser = null;
    }
  }
}

if (failures.length > 0) {
  console.error(`\nsubmission: ${failures.length} problem${failures.length === 1 ? "" : "s"}`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error(`Fix: ${chromeFix}`);
  process.exit(1);
}

console.log(`\nsubmission: done, files are in ${rel(outDir)}`);
process.exit(0);
