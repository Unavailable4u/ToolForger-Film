import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tsImport } from "tsx/esm/api";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const USAGE = "usage: npm run deck:check -- [--slide N] [--list] [--help]";
const REGISTRY = "src/gfx/deck/slides.ts";
const STUB_MARK = "built by patch";

const RULES = {
  "slide-count": {
    what: "the deck has at least one slide and at most MAX_SLIDES",
    fix: `add or delete entries in ${REGISTRY}`,
  },
  registry: {
    what: "every slide has its own id and its own SlideNN.tsx",
    fix: `give each entry in ${REGISTRY} a new id and a component named SlideNN from ./SlideNN`,
  },
  stub: { what: "every slide is built", fix: "replace the stub file by building its patch" },
  "no-copy": {
    what: "every slide keeps its words in a copy file",
    fix: "add src/config/copy/deckNN.ts and export deckNNCopy, shaped as DeckCopy",
  },
  "headline-long": { what: "the headline is within the word budget", fix: "cut words from headline.plain or headline.accent" },
  "sub-long": { what: "the sub is within the word budget", fix: "cut words from sub" },
  "body-long": { what: "the body copy is not crowded", fix: "cut words from body" },
  "body-thin": { what: "a content slide says enough", fix: "add proof or a short line to body" },
  "list-long": { what: "no list in body is too long", fix: "keep the strongest items and drop the rest" },
  "kicker-missing": { what: "a content slide has a kicker", fix: "set kicker to a short label" },
};

function usageError(message) {
  console.error(`${message}\n${USAGE}`);
  process.exit(2);
}

let only = null;
let list = false;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--slide") {
    const value = args[++i] ?? "";
    if (!/^[1-9]\d*$/.test(value)) usageError("--slide needs a slide number, starting at 1");
    only = Number(value);
  } else if (args[i] === "--list") {
    list = true;
  } else if (args[i] === "--help") {
    console.log(`${USAGE}\n\nrules:`);
    for (const [id, rule] of Object.entries(RULES)) console.log(`  ${id.padEnd(16)} ${rule.what}`);
    process.exit(0);
  } else {
    usageError(`unknown flag: ${args[i]}`);
  }
}

const findings = [];
const report = (file, rule, text) => findings.push({ file, rule, text });

function finish() {
  if (!findings.length) return;
  for (const f of findings) console.error(`${f.file}  ${f.rule}  ${f.text}`);
  console.error("");
  for (const rule of new Set(findings.map((f) => f.rule))) console.error(`Fix: ${rule}: ${RULES[rule].fix}`);
  console.error(`\n${findings.length} finding${findings.length === 1 ? "" : "s"}`);
  process.exit(1);
}

async function load(specifier) {
  const module = await tsImport(specifier, import.meta.url);
  return { ...(module.default ?? {}), ...module };
}

const exists = (rel) => fs.existsSync(path.join(root, rel));
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

for (const [, name] of read(REGISTRY).matchAll(/from\s+"\.\/(Slide\d\d)"/g)) {
  if (!exists(`src/gfx/deck/${name}.tsx`)) report(REGISTRY, "registry", `src/gfx/deck/${name}.tsx is missing`);
}
finish();

const { DENSITY, MAX_SLIDES } = await load("../src/config/deck.ts");
const { SLIDES } = await load("../src/gfx/deck/slides.ts");

if (only !== null && only > SLIDES.length) usageError(`there is no slide ${only}; the deck has ${SLIDES.length}`);

if (SLIDES.length === 0 || SLIDES.length > MAX_SLIDES) {
  report(REGISTRY, "slide-count", `${SLIDES.length} slides; the deck needs 1 to ${MAX_SLIDES}`);
}

const seen = new Set();
for (const { id } of SLIDES) {
  if (seen.has(id)) report(REGISTRY, "registry", `the id "${id}" is used twice`);
  seen.add(id);
}

const words = (text) => (typeof text === "string" ? text.split(/\s+/).filter(Boolean).length : 0);

function strings(value) {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

function longLists(value, trail) {
  if (!value || typeof value !== "object") return [];
  const own =
    Array.isArray(value) && value.length > DENSITY.listItems && value.every((item) => typeof item === "string")
      ? [{ trail, length: value.length }]
      : [];
  return [...own, ...Object.entries(value).flatMap(([key, item]) => longLists(item, `${trail}.${key}`))];
}

const rows = [];

for (let index = 0; index < SLIDES.length; index++) {
  const number = index + 1;
  if (only !== null && number !== only) continue;

  const { id, kind, Component } = SLIDES[index];
  const nn = /^Slide(\d\d)$/.exec(Component?.name ?? "")?.[1];
  if (!nn) {
    report(REGISTRY, "registry", `the component of "${id}" is not named SlideNN`);
    continue;
  }

  const slideFile = `src/gfx/deck/Slide${nn}.tsx`;
  const copyFile = `src/config/copy/deck${nn}.ts`;
  const stub = read(slideFile).includes(STUB_MARK);
  if (stub) report(slideFile, "stub", `"${id}" is still a stub`);

  const copy = exists(copyFile) ? (await load(`../${copyFile}`))[`deck${nn}Copy`] : undefined;
  const row = { number, id, state: stub ? "stub" : "built", headline: "-", sub: "-", body: "-" };
  rows.push(row);
  if (!copy) {
    report(copyFile, "no-copy", `"${id}" has no exported deck${nn}Copy`);
    continue;
  }

  row.headline = words(copy.headline?.plain) + words(copy.headline?.accent);
  row.sub = words(copy.sub);
  row.body = strings(copy.body).reduce((sum, text) => sum + words(text), 0);

  if (row.headline > DENSITY.headlineWords) {
    report(copyFile, "headline-long", `${row.headline} words; at most ${DENSITY.headlineWords}`);
  }
  if (row.sub > DENSITY.subWords) report(copyFile, "sub-long", `${row.sub} words; at most ${DENSITY.subWords}`);
  if (row.body > DENSITY.bodyWordsMax) report(copyFile, "body-long", `${row.body} words; at most ${DENSITY.bodyWordsMax}`);
  if (kind === "content" && row.body < DENSITY.bodyWordsMin) {
    report(copyFile, "body-thin", `${row.body} words; at least ${DENSITY.bodyWordsMin}`);
  }
  for (const { trail, length } of longLists(copy.body, "body")) {
    report(copyFile, "list-long", `${trail} has ${length} items; at most ${DENSITY.listItems}`);
  }
  if (kind === "content" && !words(copy.kicker)) report(copyFile, "kicker-missing", `"${id}" has no kicker`);
}

if (list) {
  const line = (a, b, c, d, e, f) =>
    `${String(a).padEnd(4)}${String(b).padEnd(14)}${String(c).padEnd(8)}${String(d).padStart(8)}${String(e).padStart(5)}${String(f).padStart(6)}`;
  console.log(line("no", "id", "state", "headline", "sub", "body"));
  for (const r of rows) console.log(line(r.number, r.id, r.state, r.headline, r.sub, r.body));
  process.exit(0);
}

finish();
console.log(only === null ? `deck ok: ${SLIDES.length} slides` : `deck ok: slide ${only} (${SLIDES[only - 1].id})`);
