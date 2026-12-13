import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderFrames, renderMedia, selectComposition } from "@remotion/renderer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const FILM = "ToolForgeFilm";
const PREVIEW = "ToolForgeFilm-Preview";
const outDir = path.join(root, "out");
const framesDir = path.join(outDir, "frames");

const USAGE = [
  "usage: node scripts/render.mjs [options]",
  "",
  "  (no options)       1920x1080, 30 fps, H.264 CRF 18, yuv420p, with audio -> out/toolforge-film.mp4",
  "  --preview          960x540, CRF 28 -> out/preview.mp4",
  "  --4k               scale 2 (3840x2160) -> out/toolforge-film-4k.mp4",
  "  --frames A-B       render only frames A to B (inclusive) -> out/<name>-fA-B.mp4",
  "  --frames           PNG sequence of every frame -> out/frames/",
  "  --allow-sample     render even when evidence.meta.sample is true",
  "  --skip-honesty     skip npm run honesty (preview and range renders only, never the final)",
  "  --concurrency N    parallel tabs (default: half the CPU cores)",
  "  --browser PATH     use this Chrome or chrome-headless-shell instead of Remotion's own",
  "  --help             this text",
  "",
  "Exit codes: 0 rendered, 1 refused or failed (each problem ends with a Fix: line), 2 usage error.",
].join("\n");

const usageError = (message) => {
  console.error(`render: ${message}`);
  console.error("Fix: run node scripts/render.mjs --help for the options");
  process.exit(2);
};

const refuse = (message, fix) => {
  console.error(`render: ${message}`);
  console.error(`Fix: ${fix}`);
  process.exit(1);
};

const args = process.argv.slice(2);
const opts = {
  preview: false,
  fourK: false,
  frames: false,
  range: null,
  allowSample: false,
  skipHonesty: false,
  concurrency: null,
  browser: process.env.REMOTION_BROWSER_EXECUTABLE || null,
};

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--help" || arg === "-h") {
    console.log(USAGE);
    process.exit(0);
  } else if (arg === "--preview") opts.preview = true;
  else if (arg === "--4k") opts.fourK = true;
  else if (arg === "--allow-sample") opts.allowSample = true;
  else if (arg === "--skip-honesty") opts.skipHonesty = true;
  else if (arg === "--frames") {
    opts.frames = true;
    const next = args[i + 1];
    if (next !== undefined && !next.startsWith("--")) {
      const match = /^(\d+)(?:-(\d+))?$/.exec(next);
      if (!match) usageError(`--frames expects A-B (for example 0-90), got ${next}`);
      const a = Number(match[1]);
      const b = match[2] === undefined ? a : Number(match[2]);
      if (a > b) usageError(`--frames ${next} runs backwards`);
      opts.range = [a, b];
      i++;
    }
  } else if (arg === "--concurrency") {
    const value = Number(args[++i]);
    if (!Number.isInteger(value) || value < 1) usageError("--concurrency expects a whole number of 1 or more");
    opts.concurrency = value;
  } else if (arg === "--browser") {
    const value = args[++i];
    if (!value || value.startsWith("--")) usageError("--browser expects the path of a Chrome executable");
    opts.browser = path.resolve(value);
  } else usageError(`unknown option ${arg}`);
}

if (opts.preview && opts.fourK) usageError("--preview and --4k cannot be combined: the preview is 960x540 by design");

const kind = opts.frames ? (opts.range ? "range" : "sequence") : "video";
const isFinal = kind === "video" && !opts.preview;
const compositionId = opts.preview ? PREVIEW : FILM;
const scale = opts.fourK ? 2 : 1;
const crf = opts.preview ? 28 : 18;
const concurrency = opts.concurrency ?? Math.max(1, Math.floor((os.availableParallelism?.() ?? os.cpus().length) / 2));

if (opts.skipHonesty && isFinal) {
  refuse("--skip-honesty is not allowed for the final render", "run npm run honesty, fix what it reports, and render again; use --preview or --frames A-B for a quick look");
}

const baseName = opts.preview ? "preview" : opts.fourK ? "toolforge-film-4k" : "toolforge-film";
const output =
  kind === "sequence"
    ? framesDir
    : kind === "range"
      ? path.join(outDir, `${baseName}-f${opts.range[0]}-${opts.range[1]}.mp4`)
      : path.join(outDir, `${baseName}.mp4`);
const rel = (file) => path.relative(root, file).split(path.sep).join("/");

const indent = (text) =>
  text
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .map((line) => `  ${line}`)
    .join("\n");

const runNode = (script) => {
  const result = spawnSync(process.execPath, [path.join(root, script)], { cwd: root, encoding: "utf8" });
  return { ok: result.status === 0, text: `${result.stdout ?? ""}${result.stderr ?? ""}${result.error ? String(result.error.message) : ""}` };
};

const evidenceCheck = runNode(path.join("scripts", "validate-evidence.mjs"));
if (!evidenceCheck.ok) {
  console.error("render: npm run evidence:check failed, so there is no recording worth filming");
  console.error(indent(evidenceCheck.text));
  console.error("Fix: record the demo again and run npm run evidence -- --repo <path to your toolforge checkout>, then npm run evidence:check");
  process.exit(1);
}

let sample = false;
try {
  const evidence = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "evidence.json"), "utf8"));
  sample = evidence?.meta?.sample === true;
} catch (error) {
  refuse(`could not read src/data/evidence.json (${error.message})`, "run npm run evidence -- --repo <path to your toolforge checkout>");
}
if (sample && !opts.allowSample) {
  refuse(
    "evidence.meta.sample is true: src/data/evidence.json is sample data, not a real recording",
    "capture a real recording with npm run evidence, or pass --allow-sample for a throwaway render",
  );
}
if (sample) console.log("render: warning: rendering sample data (--allow-sample)");

if (opts.skipHonesty) console.log("render: warning: honesty audit skipped (--skip-honesty)");
else {
  const honesty = runNode(path.join("tools", "audit-honesty.mjs"));
  if (!honesty.ok) {
    console.error("render: npm run honesty found problems");
    console.error(indent(honesty.text));
    refuse("the honesty audit refuses this render", "fix each finding above and run npm run honesty until it passes (--skip-honesty is for previews only)");
  }
  console.log("render: honesty ok");
}

const hasFfmpeg = () => {
  const names = process.platform === "win32" ? ["ffmpeg.exe"] : ["ffmpeg"];
  const scope = path.join(root, "node_modules", "@remotion");
  if (fs.existsSync(scope)) {
    for (const dir of fs.readdirSync(scope)) {
      if (!dir.startsWith("compositor-")) continue;
      for (const name of names) if (fs.existsSync(path.join(scope, dir, name))) return true;
    }
  }
  return spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
};

const chromeFix =
  "Remotion needs a headless Chrome and downloads one on first use: connect to the network once and run again, or pass --browser <path to chrome or chrome-headless-shell>";
const ffmpegFix = "run npm ci to reinstall the @remotion/compositor package for this platform, which ships ffmpeg, or put ffmpeg on your PATH";

const explain = (error) => {
  const message = error && error.message ? error.message.split("\n")[0] : String(error);
  if (/ffmpeg|ffprobe/i.test(message)) return { message, fix: ffmpegFix };
  if (/chrom|browser|puppeteer|remotion\.media|ENOTFOUND|download/i.test(message)) return { message, fix: chromeFix };
  return { message, fix: "open the frame range in the studio (npm run studio), read the error there, and run the render again" };
};

const crash = (error) => {
  const { message, fix } = explain(error);
  console.error(`render: failed: ${message}`);
  console.error(`Fix: ${fix}`);
  process.exit(1);
};
process.on("unhandledRejection", crash);
process.on("uncaughtException", crash);

if (kind !== "sequence" && !hasFfmpeg()) refuse("ffmpeg was not found", ffmpegFix);

try {
  await ensureBrowser({ browserExecutable: opts.browser ?? undefined, logLevel: "error" });
} catch (error) {
  refuse(`no headless Chrome is available (${explain(error).message})`, chromeFix);
}

fs.mkdirSync(outDir, { recursive: true });

try {
  console.log("render: bundling");
  let lastStep = -1;
  const serveUrl = await bundle({
    entryPoint: path.join(root, "src", "index.ts"),
    onProgress: (percent) => {
      const step = Math.floor(percent / 25);
      if (step > lastStep) {
        lastStep = step;
        console.log(`render: bundle ${Math.min(100, step * 25)}%`);
      }
    },
  });

  const composition = await selectComposition({
    serveUrl,
    id: compositionId,
    browserExecutable: opts.browser ?? undefined,
    logLevel: "error",
  });

  const last = composition.durationInFrames - 1;
  const [from, to] = opts.range ?? [0, last];
  if (to > last) usageError(`--frames ${from}-${to} is past the last frame (${last})`);
  const count = to - from + 1;
  const width = composition.width * scale;
  const height = composition.height * scale;

  if (kind === "sequence") {
    fs.mkdirSync(framesDir, { recursive: true });
    for (const name of fs.readdirSync(framesDir)) {
      if (/^element-\d+\.(png|jpe?g)$/.test(name)) fs.rmSync(path.join(framesDir, name));
    }
  }

  console.log(`render: ${compositionId} ${width}x${height} frames ${from}-${to} -> ${rel(output)} (concurrency ${concurrency})`);

  let lastTenth = -1;
  const started = Date.now();
  const report = (progress) => {
    const tenth = Math.floor(progress * 10);
    if (tenth > lastTenth) {
      lastTenth = tenth;
      console.log(`render: ${Math.min(100, tenth * 10)}%`);
    }
  };

  if (kind === "sequence") {
    await renderFrames({
      composition,
      serveUrl,
      outputDir: framesDir,
      imageFormat: "png",
      scale,
      concurrency,
      frameRange: [from, to],
      muted: true,
      browserExecutable: opts.browser ?? undefined,
      logLevel: "error",
      onStart: () => {},
      onFrameUpdate: (rendered) => report(rendered / count),
    });
  } else {
    await renderMedia({
      composition,
      serveUrl,
      outputLocation: output,
      codec: "h264",
      crf,
      pixelFormat: "yuv420p",
      audioCodec: "aac",
      colorSpace: "bt709",
      scale,
      concurrency,
      frameRange: [from, to],
      overwrite: true,
      browserExecutable: opts.browser ?? undefined,
      logLevel: "error",
      onProgress: ({ progress }) => report(progress),
    });
  }

  const seconds = (Date.now() - started) / 1000;
  const duration = `${(count / composition.fps).toFixed(1)} s`;
  const megabytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

  if (kind === "sequence") {
    const files = fs.readdirSync(framesDir).filter((name) => /^element-\d+\.png$/.test(name));
    if (files.length !== count) {
      throw new Error(`expected ${count} PNG files in out/frames but found ${files.length}`);
    }
    const bytes = files.reduce((sum, name) => sum + fs.statSync(path.join(framesDir, name)).size, 0);
    console.log(
      `render: ${rel(output)}/  ${duration}  ${count} frames  ${composition.fps} fps  ${width}x${height}  ${files.length} png  ${megabytes(bytes)}  sha256 n/a (image sequence)  in ${seconds.toFixed(0)} s`,
    );
  } else {
    if (!fs.existsSync(output) || fs.statSync(output).size === 0) throw new Error(`no video was written to ${rel(output)}`);
    const hash = crypto.createHash("sha256");
    await new Promise((resolve, reject) => {
      const stream = fs.createReadStream(output);
      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("error", reject);
      stream.on("end", resolve);
    });
    console.log(
      `render: ${rel(output)}  ${duration}  ${count} frames  ${composition.fps} fps  ${width}x${height}  ${megabytes(fs.statSync(output).size)}  sha256 ${hash.digest("hex")}  in ${seconds.toFixed(0)} s`,
    );
  }
  process.exit(0);
} catch (error) {
  const { message, fix } = explain(error);
  console.error(`render: failed: ${message}`);
  console.error(`Fix: ${fix}`);
  process.exit(1);
}
