import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { tsImport } from "tsx/esm/api";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const outDir = path.join(root, "out", "deck");
const tmpDir = path.join(outDir, ".tmp");
const COMPOSITION = "ToolForgeDeck";
const TITLE = "ToolForge pitch deck";
const PDF_FILE = "toolforge-deck.pdf";
const INFO_FILE = "deck-info.json";
const JPEG_QUALITY = 92;
const PAGE = { w: 960, h: 540 };
const CHECK = path.join(root, "scripts", "check-deck.mjs");
const SLIDE_FILE = /^slide-\d\d\.png$/;

const USAGE = [
  "usage: node scripts/make-deck.mjs [options]",
  "",
  "  (no options)   out/deck/slide-01.png and so on, toolforge-deck.pdf, deck-info.json",
  "  --only N       render slide N as a PNG, no PDF",
  "  --skip-pdf     render the PNGs only",
  "  --force        render even if npm run deck:check fails",
  "  --browser PATH use this Chrome or chrome-headless-shell instead of Remotion's own",
  "  --help         this text",
  "",
  "Exit codes: 0 done, 1 failed (each problem ends with a Fix: line), 2 usage error.",
].join("\n");

const fail = (message, fix, code = 1) => {
  console.error(`deck: ${message}`);
  console.error(`Fix: ${fix}`);
  process.exit(code);
};

const usageFix = "run node scripts/make-deck.mjs --help";

const args = process.argv.slice(2);
const opts = { only: null, skipPdf: false, force: false, browser: process.env.REMOTION_BROWSER_EXECUTABLE || null };
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--help" || arg === "-h") {
    console.log(USAGE);
    process.exit(0);
  } else if (arg === "--skip-pdf") opts.skipPdf = true;
  else if (arg === "--force") opts.force = true;
  else if (arg === "--only") {
    const value = args[++i] ?? "";
    if (!/^[1-9]\d*$/.test(value)) fail("--only expects a slide number, starting at 1", usageFix, 2);
    opts.only = Number(value);
  } else if (arg === "--browser") {
    const value = args[++i];
    if (!value || value.startsWith("--")) fail("--browser expects the path of a Chrome executable", usageFix, 2);
    opts.browser = path.resolve(value);
  } else fail(`unknown option ${arg}`, usageFix, 2);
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
const two = (n) => String(n).padStart(2, "0");

const checked = spawnSync(process.execPath, [CHECK], { cwd: root, encoding: "utf8" });
if (checked.error) fail(`could not run the deck check: ${checked.error.message}`, "run npm run deck:check and read its output");
if (checked.status !== 0) {
  const output = `${checked.stdout ?? ""}${checked.stderr ?? ""}`.trimEnd();
  if (!opts.force) {
    console.error(output);
    fail("the deck check failed, nothing was rendered", "fix the findings above, or pass --force to render anyway");
  }
  console.error(output);
  console.error("deck: the deck check failed, rendering anyway because of --force\n");
} else {
  console.log("deck: deck check ok");
}

const { MAX_SLIDES } = await importTs("../src/config/deck.ts");
const { SLIDES } = await importTs("../src/gfx/deck/slides.ts");
const { STAGE } = await importTs("../src/config/timeline.ts");

if (SLIDES.length === 0 || SLIDES.length > MAX_SLIDES) {
  fail(`the deck has ${SLIDES.length} slides, it needs 1 to ${MAX_SLIDES}`, "add or delete entries in src/gfx/deck/slides.ts");
}
if (opts.only !== null && opts.only > SLIDES.length) {
  fail(`there is no slide ${opts.only}, the deck has ${SLIDES.length}`, usageFix, 2);
}

const wantPdf = opts.only === null && !opts.skipPdf;
const numbers = opts.only === null ? SLIDES.map((_, i) => i + 1) : [opts.only];
const pngName = (n) => `slide-${two(n)}.png`;
const jpgName = (n) => `slide-${two(n)}.jpg`;

const jpegSize = (buffer, file) => {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) throw new Error(`${file} is not a JPEG`);
  let at = 2;
  while (at + 9 < buffer.length) {
    if (buffer[at] !== 0xff) {
      at++;
      continue;
    }
    const marker = buffer[at + 1];
    if (marker === 0xff) {
      at++;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      at += 2;
      continue;
    }
    const length = buffer.readUInt16BE(at + 2);
    const frame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (frame) {
      return { precision: buffer[at + 4], h: buffer.readUInt16BE(at + 5), w: buffer.readUInt16BE(at + 7), components: buffer[at + 9] };
    }
    at += 2 + length;
  }
  throw new Error(`${file} has no frame header`);
};

const pdfString = (text) => `(${text.replace(/[\\()]/g, "\\$&")})`;

const buildPdf = (pages, title) => {
  const chunks = [];
  const offsets = [];
  let length = 0;
  const push = (data) => {
    const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data, "latin1");
    chunks.push(buffer);
    length += buffer.length;
  };
  const object = (number, head, stream) => {
    offsets[number] = length;
    push(`${number} 0 obj\n${head}\n`);
    if (stream) {
      push("stream\n");
      push(stream);
      push("\nendstream\n");
    }
    push("endobj\n");
  };

  const kids = pages.map((_, i) => `${4 + i * 3} 0 R`).join(" ");
  push("%PDF-1.4\n");
  push(Buffer.from([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  object(3, `<< /Title ${pdfString(title)} >>`);
  pages.forEach((jpeg, i) => {
    const page = 4 + i * 3;
    const contents = page + 1;
    const image = page + 2;
    const draw = `q ${PAGE.w} 0 0 ${PAGE.h} 0 0 cm /Im0 Do Q`;
    object(
      page,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.w} ${PAGE.h}] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${contents} 0 R >>`,
    );
    object(contents, `<< /Length ${Buffer.byteLength(draw)} >>`, Buffer.from(draw, "latin1"));
    object(
      image,
      `<< /Type /XObject /Subtype /Image /Width ${jpeg.w} /Height ${jpeg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.data.length} >>`,
      jpeg.data,
    );
  });

  const count = 4 + pages.length * 3;
  const tableAt = length;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let n = 1; n < count; n++) push(`${String(offsets[n]).padStart(10, "0")} 00000 n \n`);
  push(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${tableAt}\n%%EOF\n`);
  return Buffer.concat(chunks);
};

const verifyPdf = (file, pageCount) => {
  const text = fs.readFileSync(file).toString("latin1");
  const start = /startxref\n(\d+)\n%%EOF\n$/.exec(text);
  if (!start) throw new Error("the PDF has no startxref");
  const table = text.slice(Number(start[1]));
  const head = /^xref\n0 (\d+)\n/.exec(table);
  if (!head) throw new Error("startxref does not point at the cross-reference table");
  const count = Number(head[1]);
  const entries = table.slice(head[0].length).split("\n").slice(0, count);
  if (entries.length !== count || entries.some((entry) => entry.length !== 19 && entry.length !== 20)) {
    throw new Error("the cross-reference table is malformed");
  }
  for (let n = 1; n < count; n++) {
    const offset = Number(entries[n].slice(0, 10));
    if (!text.startsWith(`${n} 0 obj\n`, offset)) throw new Error(`the cross-reference entry of object ${n} points at the wrong place`);
  }
  const pages = text.match(/\/Type \/Page /g) ?? [];
  if (pages.length !== pageCount) throw new Error(`the PDF has ${pages.length} pages, the deck has ${pageCount}`);
  const sizes = text.match(new RegExp(`/MediaBox \\[0 0 ${PAGE.w} ${PAGE.h}\\]`, "g")) ?? [];
  if (sizes.length !== pageCount) throw new Error(`not every page is ${PAGE.w} by ${PAGE.h} points`);
};

fs.mkdirSync(outDir, { recursive: true });
if (opts.only === null) {
  for (const name of fs.readdirSync(outDir)) {
    if (SLIDE_FILE.test(name) && Number(name.slice(6, 8)) > SLIDES.length) fs.rmSync(path.join(outDir, name));
  }
}
if (wantPdf) {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });
}

let browser = null;
const failures = [];
const rendered = [];

try {
  console.log("deck: bundling");
  let lastStep = -1;
  const serveUrl = await bundle({
    entryPoint: path.join(root, "src", "index.ts"),
    onProgress: (percent) => {
      const step = Math.floor(percent / 25);
      if (step > lastStep) {
        lastStep = step;
        console.log(`deck: bundle ${Math.min(100, step * 25)}%`);
      }
    },
  });

  await ensureBrowser({ browserExecutable: opts.browser ?? undefined, logLevel: "error" });
  browser = await openBrowser("chrome", { browserExecutable: opts.browser ?? undefined });

  const composition = await selectComposition({ serveUrl, id: COMPOSITION, puppeteerInstance: browser, logLevel: "error" });
  if (composition.durationInFrames !== SLIDES.length) {
    throw new Error(`composition ${COMPOSITION} has ${composition.durationInFrames} frames, the deck lists ${SLIDES.length} slides`);
  }
  if (composition.width !== STAGE.w || composition.height !== STAGE.h) {
    throw new Error(`composition ${COMPOSITION} is ${composition.width} by ${composition.height}, the stage is ${STAGE.w} by ${STAGE.h}`);
  }

  const still = async (n, output, imageFormat) => {
    await renderStill({
      composition,
      serveUrl,
      output,
      frame: n - 1,
      imageFormat,
      jpegQuality: imageFormat === "jpeg" ? JPEG_QUALITY : undefined,
      puppeteerInstance: browser,
      overwrite: true,
      logLevel: "error",
    });
    if (!fs.existsSync(output) || fs.statSync(output).size === 0) throw new Error("no image was written");
  };

  for (const n of numbers) {
    try {
      await still(n, path.join(outDir, pngName(n)), "png");
      if (wantPdf) await still(n, path.join(tmpDir, jpgName(n)), "jpeg");
      rendered.push(n);
      console.log(`deck: ${pngName(n)}`);
    } catch (error) {
      const message = error && error.message ? error.message.split("\n")[0] : String(error);
      failures.push(`slide ${n}: ${message}`);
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
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.error(`\ndeck: ${failures.length} problem${failures.length === 1 ? "" : "s"}`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error(`Fix: ${chromeFix}`);
  process.exit(1);
}

let pdfBytes = null;
try {
  if (wantPdf) {
    const pages = numbers.map((n) => {
      const file = path.join(tmpDir, jpgName(n));
      const data = fs.readFileSync(file);
      const size = jpegSize(data, rel(file));
      if (size.w !== STAGE.w || size.h !== STAGE.h)
        throw new Error(`${jpgName(n)} is ${size.w} by ${size.h}, the stage is ${STAGE.w} by ${STAGE.h}`);
      if (size.precision !== 8 || size.components !== 3) throw new Error(`${jpgName(n)} is not an 8 bit RGB JPEG`);
      return { data, w: size.w, h: size.h };
    });
    const pdf = path.join(outDir, PDF_FILE);
    fs.writeFileSync(pdf, buildPdf(pages, TITLE));
    verifyPdf(pdf, pages.length);
    pdfBytes = fs.statSync(pdf).size;
    console.log(`deck: ${PDF_FILE}, ${pages.length} pages, ${pdfBytes} bytes`);
  }
} catch (error) {
  fail(`could not write the PDF: ${error.message}`, "run again, and run npm run deck:check if the slide images look wrong");
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

const evidence = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "evidence.json"), "utf8"));
const partners = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "partners.json"), "utf8"));

const info = {
  title: TITLE,
  composition: COMPOSITION,
  slides: SLIDES.length,
  width: STAGE.w,
  height: STAGE.h,
  rendered: numbers.map(pngName),
  pdf: pdfBytes === null ? null : { file: PDF_FILE, bytes: pdfBytes, pageWidth: PAGE.w, pageHeight: PAGE.h },
  partners: { capturedAt: partners.capturedAt, toolforgeCommit: partners.toolforgeCommit },
  evidence: evidence.meta,
};
fs.writeFileSync(path.join(outDir, INFO_FILE), `${JSON.stringify(info, null, 2)}\n`);
console.log(`deck: ${INFO_FILE}`);

console.log(`\ndeck: done, files are in ${rel(outDir)}`);
process.exit(0);
