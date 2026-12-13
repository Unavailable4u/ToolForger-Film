import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { tsImport } from "tsx/esm/api";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const COMPOSITION = "ToolForgeCut";
const outDir = path.join(root, "out", "check");

const unwrap = (ns) => {
  const d = ns && typeof ns === "object" ? ns.default : undefined;
  return d && typeof d === "object" ? { ...d, ...ns } : ns;
};

const escapeHtml = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const timeline = unwrap(await tsImport("../src/config/timeline.ts", import.meta.url));
const { CUT_FRAMES, SCENES, SCENE_ORDER, sceneAt, partAt } = timeline;
const edit = unwrap(await tsImport("../src/config/edit.ts", import.meta.url));
const { CUT, CUT_JOINS, CUT_TOTAL, outStarts, segmentAt, segmentLength, toOutput, toSource } = edit;

const describe = (frame) => {
  const { segment, offset } = segmentAt(frame);
  if (segment.kind === "insert") return `${segment.id} insert +${offset}`;
  const source = toSource(frame);
  const scene = sceneAt(source);
  const part = partAt(source);
  return `film source f${source} ${scene.id}${part ? ` / ${part.id}` : ""} ${scene.name}`;
};

const wanted = new Map();
const want = (frame, why) => {
  if (!Number.isInteger(frame) || frame < 0 || frame >= CUT_TOTAL) throw new Error(`check: frame ${frame} (${why}) is outside 0-${CUT_TOTAL - 1}`);
  if (!wanted.has(frame)) wanted.set(frame, []);
  wanted.get(frame).push(why);
};
const wantSource = (source, why) => {
  const frame = toOutput(source);
  if (frame !== null) want(frame, why);
};
CUT.forEach((segment, i) => {
  want(outStarts[i], "segment first");
  want(outStarts[i] + segmentLength(segment) - 1, "segment last");
});
for (const join of CUT_JOINS) {
  want(join - 1, "before join");
  want(join, "after join");
}
for (const source of CUT_FRAMES) wantSource(source, "scene cut");
for (const id of SCENE_ORDER) {
  wantSource(SCENES[id].start, `${id} first`);
  wantSource(SCENES[id].end, `${id} last`);
}
const frames = [...wanted.keys()].sort((a, b) => a - b);

fs.mkdirSync(outDir, { recursive: true });
for (const name of fs.readdirSync(outDir)) {
  if (/^f\d+\.png$/.test(name) || name === "index.html") fs.rmSync(path.join(outDir, name));
}

const fileOf = (frame) => `f${String(frame).padStart(5, "0")}.png`;
const failures = [];
let browser = null;

try {
  console.log("check: bundling");
  let lastStep = -1;
  const serveUrl = await bundle({
    entryPoint: path.join(root, "src", "index.ts"),
    onProgress: (percent) => {
      const step = Math.floor(percent / 25);
      if (step > lastStep) {
        lastStep = step;
        console.log(`check: bundle ${Math.min(100, step * 25)}%`);
      }
    },
  });

  await ensureBrowser();
  browser = await openBrowser("chrome");
  const composition = await selectComposition({ serveUrl, id: COMPOSITION, puppeteerInstance: browser, logLevel: "error" });
  if (composition.durationInFrames !== CUT_TOTAL) {
    failures.push(`composition ${COMPOSITION} has ${composition.durationInFrames} frames, the cut says ${CUT_TOTAL}`);
  }

  for (const frame of frames) {
    const output = path.join(outDir, fileOf(frame));
    try {
      await renderStill({
        composition,
        serveUrl,
        output,
        frame,
        imageFormat: "png",
        puppeteerInstance: browser,
        overwrite: true,
        logLevel: "error",
      });
      if (!fs.existsSync(output) || fs.statSync(output).size === 0) throw new Error("no image was written");
      console.log(`check: f${frame}  ${wanted.get(frame).join(", ")}`);
    } catch (error) {
      const message = error && error.message ? error.message.split("\n")[0] : String(error);
      failures.push(`f${frame} (${wanted.get(frame).join(", ")}): ${message}`);
      console.error(`check: f${frame} failed: ${message}`);
    }
  }
} catch (error) {
  failures.push(error && error.message ? error.message.split("\n")[0] : String(error));
} finally {
  if (browser) {
    try {
      await browser.close({ silent: true });
    } catch {
      browser = null;
    }
  }
}

const done = frames.filter((frame) => fs.existsSync(path.join(outDir, fileOf(frame))));
const figures = done
  .map((frame) => {
    const label = describe(frame);
    return [
      `<figure style="margin:0;background:#11141b;border:1px solid #232834;border-radius:6px;overflow:hidden">`,
      `<img src="${fileOf(frame)}" alt="frame ${frame}" loading="lazy" style="display:block;width:100%;height:auto">`,
      `<figcaption style="padding:8px 12px;font:13px ui-monospace,Menlo,Consolas,monospace;color:#b9c0cf">`,
      `<strong style="color:#f1f4fa">f${frame}</strong> &middot; ${escapeHtml(label)} &middot; ${escapeHtml(wanted.get(frame).join(", "))}`,
      `</figcaption>`,
      `</figure>`,
    ].join("");
  })
  .join("\n");

const html = [
  "<!doctype html>",
  `<html lang="en"><head><meta charset="utf-8"><title>ToolForge film check stills</title></head>`,
  `<body style="margin:0;padding:24px;background:#0a0c11;color:#dfe4ef;font:14px system-ui,sans-serif">`,
  `<h1 style="margin:0 0 4px;font-size:18px">Check stills</h1>`,
  `<p style="margin:0 0 20px;color:#8b93a5">${done.length} of ${frames.length} stills, in frame order</p>`,
  `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">`,
  figures,
  `</div></body></html>`,
  "",
].join("\n");
fs.writeFileSync(path.join(outDir, "index.html"), html);

if (failures.length > 0) {
  console.error(`\ncheck: ${failures.length} problem${failures.length === 1 ? "" : "s"}`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error("Fix: open the failing frame in the studio (npm run studio) and read the error, then run npm run check again");
  process.exit(1);
}

console.log(`\ncheck: ${done.length} stills rendered to out/check, open out/check/index.html`);
process.exit(0);
