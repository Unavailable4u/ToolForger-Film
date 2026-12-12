import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");
const publicDir = path.join(root, "public");
const fontsFile = path.join(src, "lib", "fonts.ts");

const problems = [];
const isFile = (file) => fs.existsSync(file) && fs.statSync(file).isFile();
const show = (file) => path.relative(root, file).split(path.sep).join("/");

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(ts|tsx|js|jsx|mjs)$/.test(entry.name) ? [full] : [];
  });

const fontNames = [...fs.readFileSync(fontsFile, "utf8").matchAll(/\bfile:\s*(["'])(.+?)\1/g)].map((m) => m[2]);
if (!fontNames.length) problems.push(`no font files found in ${show(fontsFile)}. Fix: list each font as file: "name.woff2"`);
for (const name of fontNames) {
  const file = path.join(publicDir, "fonts", name);
  if (!isFile(file)) problems.push(`missing font ${show(file)}. Fix: add the file or remove it from ${show(fontsFile)}`);
}

let staticCount = 0;
for (const source of walk(src)) {
  const text = fs.readFileSync(source, "utf8");
  for (const match of text.matchAll(/\bstaticFile\(\s*(["'`])((?:(?!\1).)*)\1\s*,?\s*\)/g)) {
    const [, quote, name] = match;
    if (quote === "`" && name.includes("${")) continue;
    staticCount += 1;
    const file = path.join(publicDir, name.replace(/^\/+/, ""));
    if (!isFile(file)) problems.push(`${show(source)} uses missing ${show(file)}. Fix: add the file or correct the staticFile path`);
  }
}

const mark = path.join(publicDir, "brand", "mark.svg");
if (!isFile(mark)) problems.push(`missing ${show(mark)}. Fix: restore the standalone mark`);

if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
console.log(`assets ok: ${fontNames.length} fonts, ${staticCount} static paths, 1 mark`);
