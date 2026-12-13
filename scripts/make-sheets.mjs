import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { tsImport } from "tsx/esm/api";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const COMPOSITION = "ToolForgeCut";
const outDir = path.join(root, "out", "sheets");

const USAGE = `usage: npm run sheets -- [flags]
  --from A         first frame (default 0)
  --to B           last frame (default last frame of the cut)
  --every N        step between frames (default 30)
  --cols N         thumbnails per row (default 6)
  --rows N         rows per sheet (default 4)
  --width PX       thumbnail width (default 320)
  --jobs N         stills rendered at once (default 2)
  --help           show this text
Sheets are written to out/sheets as sheet-<first>-<last>-e<N>.png`;

const unwrap = (ns) => {
  const d = ns && typeof ns === "object" ? ns.default : undefined;
  return d && typeof d === "object" ? { ...d, ...ns } : ns;
};

const timeline = unwrap(await tsImport("../src/config/timeline.ts", import.meta.url));
const { STAGE, partAt, sceneAt } = timeline;
const edit = unwrap(await tsImport("../src/config/edit.ts", import.meta.url));
const { CUT_JOINS, CUT_TOTAL, segmentAt, toSource } = edit;

const fail = (message) => {
  console.error(`sheets: ${message}\n${USAGE}`);
  process.exit(2);
};

const FLAGS = {
  from: { def: 0, min: 0, max: CUT_TOTAL - 1 },
  to: { def: CUT_TOTAL - 1, min: 0, max: CUT_TOTAL - 1 },
  every: { def: 30, min: 1, max: CUT_TOTAL },
  cols: { def: 6, min: 1, max: 12 },
  rows: { def: 4, min: 1, max: 12 },
  width: { def: 320, min: 64, max: STAGE.w },
  jobs: { def: 2, min: 1, max: 8 },
};

const opts = Object.fromEntries(Object.entries(FLAGS).map(([k, v]) => [k, v.def]));
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === "--help" || arg === "-h") {
    console.log(USAGE);
    process.exit(0);
  }
  const m = /^--([a-z]+)(?:=(.*))?$/.exec(arg);
  if (!m || !(m[1] in FLAGS)) fail(`unknown argument "${arg}"`);
  const name = m[1];
  const raw = m[2] !== undefined ? m[2] : argv[++i];
  if (raw === undefined || !/^\d+$/.test(raw)) fail(`--${name} needs a whole number, got "${raw ?? ""}"`);
  const value = Number(raw);
  const { min, max } = FLAGS[name];
  if (value < min || value > max) fail(`--${name} must be between ${min} and ${max}, got ${value}`);
  opts[name] = value;
}
if (opts.from > opts.to) fail(`--from ${opts.from} is after --to ${opts.to}`);

const wanted = new Set();
for (let n = opts.from; n <= opts.to; n += opts.every) wanted.add(n);
for (const join of CUT_JOINS) {
  for (const n of [join - 1, join]) if (n >= opts.from && n <= opts.to) wanted.add(n);
}
const frames = [...wanted].sort((a, b) => a - b);
const perSheet = opts.cols * opts.rows;
const chunks = [];
for (let i = 0; i < frames.length; i += perSheet) chunks.push(frames.slice(i, i + perSheet));

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (name, data) => {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(name, 4, "latin1");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, tail]);
};

const encodePng = (width, height, rgba) => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([SIGNATURE, chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 6 })), chunk("IEND", Buffer.alloc(0))]);
};

const paeth = (a, b, c) => {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

const decodePng = (buf) => {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG file");
  let pos = 8;
  let width = 0;
  let height = 0;
  let depth = 0;
  let type = 0;
  let interlace = 0;
  const parts = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const name = buf.toString("latin1", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (name === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      type = data[9];
      interlace = data[12];
    } else if (name === "IDAT") parts.push(data);
    else if (name === "IEND") break;
    pos += 12 + len;
  }
  if (depth !== 8 || interlace !== 0 || (type !== 2 && type !== 6)) {
    throw new Error(`unsupported PNG (bit depth ${depth}, colour type ${type}, interlace ${interlace})`);
  }
  const channels = type === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = zlib.inflateSync(Buffer.concat(parts));
  if (raw.length < (stride + 1) * height) throw new Error("PNG data is truncated");
  const out = Buffer.alloc(width * height * 4, 255);
  const prev = Buffer.alloc(stride);
  const cur = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const base = y * (stride + 1);
    const filter = raw[base];
    for (let i = 0; i < stride; i++) {
      const x = raw[base + 1 + i];
      const a = i >= channels ? cur[i - channels] : 0;
      const b = prev[i];
      const c = i >= channels ? prev[i - channels] : 0;
      let v;
      if (filter === 0) v = x;
      else if (filter === 1) v = x + a;
      else if (filter === 2) v = x + b;
      else if (filter === 3) v = x + ((a + b) >> 1);
      else if (filter === 4) v = x + paeth(a, b, c);
      else throw new Error(`unknown PNG filter ${filter}`);
      cur[i] = v & 255;
    }
    for (let px = 0; px < width; px++) {
      const o = (y * width + px) * 4;
      out[o] = cur[px * channels];
      out[o + 1] = cur[px * channels + 1];
      out[o + 2] = cur[px * channels + 2];
      if (channels === 4) out[o + 3] = cur[px * channels + 3];
    }
    cur.copy(prev);
  }
  return { width, height, data: out };
};

const GLYPHS = {
  0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  3: [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  9: [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".####"],
  b: ["#....", "#....", "#.##.", "##..#", "#...#", "##..#", "#.##."],
  c: [".....", ".....", ".###.", "#....", "#....", "#...#", ".###."],
  d: ["....#", "....#", ".##.#", "#..##", "#...#", "#..##", ".##.#"],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
  i: ["..#..", ".....", ".##..", "..#..", "..#..", "..#..", ".###."],
  k: ["#....", "#....", "#..#.", "#.#..", "##...", "#.#..", "#..#."],
  l: [".##..", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  n: [".....", ".....", "#.##.", "##..#", "#...#", "#...#", "#...#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  p: [".....", ".....", "####.", "#...#", "####.", "#....", "#...."],
  r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#...."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  t: [".#...", ".#...", "###..", ".#...", ".#...", ".#..#", "..##."],
  v: [".....", ".....", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: [".....", ".....", "#...#", "#...#", "#.#.#", "#.#.#", ".#.#."],
  x: [".....", ".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  y: [".....", ".....", "#...#", "#...#", ".####", "....#", ".###."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
};

const BG = [11, 14, 20];
const STRIP = [24, 29, 40];
const INK = [225, 230, 240];
const TEXT_SCALE = 2;
const LABEL_H = 22;
const GAP = 8;
const MARGIN = 12;

const fillRect = (canvas, cw, x, y, w, h, color) => {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      const o = (yy * cw + xx) * 4;
      canvas[o] = color[0];
      canvas[o + 1] = color[1];
      canvas[o + 2] = color[2];
      canvas[o + 3] = 255;
    }
  }
};

const drawText = (canvas, cw, x, y, text, color) => {
  let cx = x;
  for (const ch of text) {
    const glyph = GLYPHS[ch];
    if (glyph) {
      for (let gy = 0; gy < 7; gy++) {
        for (let gx = 0; gx < 5; gx++) {
          if (glyph[gy][gx] === "#") fillRect(canvas, cw, cx + gx * TEXT_SCALE, y + gy * TEXT_SCALE, TEXT_SCALE, TEXT_SCALE, color);
        }
      }
    }
    cx += 6 * TEXT_SCALE;
  }
};

const blit = (canvas, cw, thumb, x, y) => {
  for (let ty = 0; ty < thumb.height; ty++) {
    const src = ty * thumb.width * 4;
    thumb.data.copy(canvas, ((y + ty) * cw + x) * 4, src, src + thumb.width * 4);
  }
};

const pad = (n) => String(n).padStart(4, "0");
const labelOf = (frame) => {
  const { segment, offset } = segmentAt(frame);
  if (segment.kind === "insert") return `${frame} ${segment.id} +${offset}`;
  const source = toSource(frame);
  return `${frame} ${(partAt(source) ?? sceneAt(source)).id} ${source}`;
};

const compose = (items) => {
  const tw = items[0].thumb.width;
  const th = items[0].thumb.height;
  const cellH = th + LABEL_H;
  const rows = Math.ceil(items.length / opts.cols);
  const width = MARGIN * 2 + opts.cols * tw + (opts.cols - 1) * GAP;
  const height = MARGIN * 2 + rows * cellH + (rows - 1) * GAP;
  const canvas = Buffer.alloc(width * height * 4);
  fillRect(canvas, width, 0, 0, width, height, BG);
  items.forEach((item, i) => {
    const x = MARGIN + (i % opts.cols) * (tw + GAP);
    const y = MARGIN + Math.floor(i / opts.cols) * (cellH + GAP);
    blit(canvas, width, item.thumb, x, y);
    fillRect(canvas, width, x, y + th, tw, LABEL_H, STRIP);
    drawText(canvas, width, x + 6, y + th + Math.floor((LABEL_H - 7 * TEXT_SCALE) / 2), labelOf(item.frame), INK);
  });
  return { width, height, canvas };
};

const pool = async (items, jobs, task) => {
  let next = 0;
  const workers = Array.from({ length: Math.min(jobs, items.length) }, async () => {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      await task(items[i], i);
    }
  });
  await Promise.all(workers);
};

fs.mkdirSync(outDir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "toolforge-sheets-"));
const problems = [];
const written = [];
let browser = null;

try {
  console.log(`sheets: ${frames.length} frames, ${chunks.length} sheet${chunks.length === 1 ? "" : "s"}`);
  console.log("sheets: bundling");
  const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });
  await ensureBrowser();
  browser = await openBrowser("chrome");
  const composition = await selectComposition({ serveUrl, id: COMPOSITION, puppeteerInstance: browser, logLevel: "error" });
  const scale = opts.width / STAGE.w;

  for (const [index, list] of chunks.entries()) {
    const items = list.map((frame) => ({ frame, file: path.join(tmp, `t${pad(frame)}.png`), thumb: null }));
    await pool(items, opts.jobs, async (item) => {
      try {
        await renderStill({
          composition,
          serveUrl,
          output: item.file,
          frame: item.frame,
          imageFormat: "png",
          scale,
          puppeteerInstance: browser,
          overwrite: true,
          logLevel: "error",
        });
        item.thumb = decodePng(fs.readFileSync(item.file));
        fs.rmSync(item.file, { force: true });
      } catch (error) {
        problems.push(`f${item.frame}: ${error && error.message ? error.message.split("\n")[0] : String(error)}`);
      }
    });
    const ready = items.filter((item) => item.thumb);
    if (ready.length === 0) continue;
    const { width, height, canvas } = compose(ready);
    const name = `sheet-${pad(ready[0].frame)}-${pad(ready[ready.length - 1].frame)}-e${opts.every}.png`;
    fs.writeFileSync(path.join(outDir, name), encodePng(width, height, canvas));
    written.push(name);
    console.log(`sheets: ${index + 1}/${chunks.length} ${name} (${ready.length} frames)`);
  }
} catch (error) {
  problems.push(error && error.message ? error.message.split("\n")[0] : String(error));
} finally {
  if (browser) {
    try {
      await browser.close({ silent: true });
    } catch {
      browser = null;
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

if (problems.length > 0) {
  console.error(`\nsheets: ${problems.length} problem${problems.length === 1 ? "" : "s"}`);
  for (const problem of problems) console.error(`  ${problem}`);
  console.error("Fix: open the failing frame in the studio (npm run studio) and read the error, then run npm run sheets again");
  process.exit(1);
}

console.log(`\nsheets: ${written.length} written to out/sheets`);
process.exit(0);
