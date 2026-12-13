import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const BANNED = [
  "secure",
  "secured",
  "provably",
  "unhackable",
  "safe",
  "100%",
  "zero risk",
  "guarantee",
  "all gates passed",
  "fully verified",
  "bulletproof",
  "foolproof",
  "autonomous",
  "real attack",
  "stolen",
  "leaked",
];

const TEXT_DIRS = ["src/config/copy", "src/scenes", "src/gfx", "src/ui", "src/inserts"];
const COPY_DIR = "src/config/copy";
const ATTRIBUTION_PATHS = ["src", "scripts", "tools", "docs", "README.md", "package.json"];
const CODE_DIRS = ["src", "scripts", "tools"];

const CODE_FILE = /\.(ts|tsx|mjs|js)$/;
const TEXT_FILE = /\.(ts|tsx|mjs|js|json|md|txt|svg)$/;

const ATTRIBUTION = [
  /co-authored-by/i,
  /generated with/i,
  /\b(claude|anthropic|openai|chatgpt|gemini|copilot|sonnet|opus|haiku)\b/i,
  /\bgpt-/i,
  /\bcursor ai\b/i,
];

const GLOBAL_KEYS = ["renderedBadge", "scriptedAgent", "scriptedOperator", "estimated", "notMeasured"];

const STYLE_PROPS = new Set([
  "width",
  "height",
  "minWidth",
  "minHeight",
  "maxWidth",
  "maxHeight",
  "left",
  "top",
  "right",
  "bottom",
  "inset",
  "flexBasis",
  "borderRadius",
  "transform",
  "transformOrigin",
  "background",
  "backgroundImage",
  "backgroundSize",
  "backgroundPosition",
  "maskImage",
  "WebkitMaskImage",
]);

const STYLE_ATTRS = new Set(["width", "height", "x", "y", "offset", "r", "cx", "cy", "x1", "y1", "x2", "y2"]);

const ALLOW = {
  styleValue: { phrase: "100%", reason: "a CSS size, position or gradient stop is layout, not a claim" },
  qualifiedAutonomous: { phrase: "autonomous", reason: "not, never, non, semi or partly in front of it qualifies the word" },
  repoUrl: { file: "src/config/copy/global.ts", key: "repo", reason: "the repository URL contains a digit" },
  gateIds: { pattern: /\bG[1-7]\b/g, reason: "gate ids are names, not measurements" },
  attributionSkip: {
    files: ["tools/audit-honesty.mjs", "docs/patches/34.md", "docs/plan/patches.json", "src/data/partners.json"],
    reason: "these files spell the names out to define the rule, or hold third-party listing names",
  },
};

const RULES = {
  "banned-phrase": {
    what: "copy and scene text must not use a forbidden claim",
    fix: "say only what the recording shows; see docs/bible/01-coverage-honesty.md",
  },
  "copy-digit": {
    what: "copy files must not contain numerals",
    fix: "read the number from src/data/select.ts, or write it as a word",
  },
  "honesty-beat": {
    what: "the required honesty lines must be present",
    fix: "restore the line in the named copy file",
  },
  attribution: {
    what: "no author, assistant or vendor attribution in the repository",
    fix: "remove the attribution",
  },
  comment: {
    what: "source files must not contain comments",
    fix: "delete the comment",
  },
};

const usage = "usage: npm run honesty -- [--list-rules]";
const args = process.argv.slice(2);

if (args.includes("--list-rules")) {
  for (const [id, rule] of Object.entries(RULES)) console.log(`${id.padEnd(15)} ${rule.what}`);
  console.log(`\nbanned phrases: ${BANNED.join(", ")}`);
  console.log("\nallow list:");
  for (const [id, entry] of Object.entries(ALLOW)) console.log(`${id.padEnd(21)} ${entry.reason}`);
  process.exit(0);
}
if (args.length) {
  console.error(`unknown flag: ${args[0]}\n${usage}`);
  process.exit(2);
}

const findings = [];
const report = (file, line, rule, text) => findings.push({ file, line, rule, text: text.replace(/\s+/g, " ").trim().slice(0, 100) });

const abs = (rel) => path.join(root, ...rel.split("/"));
const read = (rel) => fs.readFileSync(abs(rel), "utf8");

function walk(rel) {
  if (!fs.existsSync(abs(rel))) return [];
  if (fs.statSync(abs(rel)).isFile()) return [rel];
  return fs
    .readdirSync(abs(rel), { withFileTypes: true })
    .filter((entry) => entry.name !== "node_modules")
    .flatMap((entry) => walk(`${rel}/${entry.name}`))
    .sort();
}

function parse(rel) {
  const kind = rel.endsWith(".tsx") ? ts.ScriptKind.TSX : rel.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  return ts.createSourceFile(rel, read(rel), ts.ScriptTarget.Latest, true, kind);
}

const lineAt = (source, pos) => source.getLineAndCharacterOfPosition(pos).line + 1;

function isModuleSpecifier(node) {
  const parent = node.parent;
  return Boolean(parent) && (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent));
}

function textNodes(source) {
  const out = [];
  const visit = (node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      if (!isModuleSpecifier(node)) out.push({ node, text: node.text, line: lineAt(source, node.getStart(source)) });
    } else if (ts.isJsxText(node) && node.text.trim()) {
      const lead = node.text.length - node.text.trimStart().length;
      out.push({ node, text: node.text, line: lineAt(source, node.pos + lead) });
    } else if (ts.isNumericLiteral(node)) {
      out.push({ node, text: node.text, line: lineAt(source, node.getStart(source)), numeric: true });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return out;
}

function carriesValue(node, parent) {
  if (ts.isConditionalExpression(parent)) return node !== parent.condition;
  return (
    ts.isBinaryExpression(parent) ||
    ts.isParenthesizedExpression(parent) ||
    ts.isTemplateExpression(parent) ||
    ts.isTemplateSpan(parent) ||
    ts.isJsxExpression(parent)
  );
}

function isStyleValue(node) {
  let current = node;
  while (current.parent) {
    const parent = current.parent;
    if (ts.isTemplateExpression(parent) && /(gradient|calc|translate|color-mix)\(/.test(parent.getText())) return true;
    if (ts.isPropertyAssignment(parent)) return current === parent.initializer && STYLE_PROPS.has(parent.name.text);
    if (ts.isJsxAttribute(parent)) return STYLE_ATTRS.has(parent.name.getText());
    if (!carriesValue(current, parent)) return false;
    current = parent;
  }
  return false;
}

function phrasePattern(phrase) {
  if (phrase === "100%") return /(?<![\d.])100%/i;
  if (phrase === "autonomous") return /(?<!\b(?:not|never|non|semi|partly)[ -])\bautonomous\b/i;
  return new RegExp(`\\b${phrase}\\b`, "i");
}

function checkPhrases(rel, source) {
  for (const { node, text, line, numeric } of textNodes(source)) {
    if (numeric) continue;
    const flat = text.replace(/\s+/g, " ");
    for (const phrase of BANNED) {
      if (!phrasePattern(phrase).test(flat)) continue;
      const styled = phrase === ALLOW.styleValue.phrase && !ts.isJsxText(node);
      if (styled && (/(gradient|calc|translate|color-mix)\(/.test(flat) || isStyleValue(node))) continue;
      report(rel, line, "banned-phrase", `"${phrase}" in "${flat}"`);
    }
  }
}

function checkDigits(rel, source) {
  for (const { node, text, line } of textNodes(source)) {
    const parent = node.parent;
    if (parent && ts.isPropertyAssignment(parent)) {
      if (parent.name === node) continue;
      if (rel === ALLOW.repoUrl.file && parent.name.text === ALLOW.repoUrl.key) continue;
    }
    if (/\d/.test(text.replace(ALLOW.gateIds.pattern, ""))) report(rel, line, "copy-digit", text);
  }
}

function copyStrings(rel) {
  return fs.existsSync(abs(rel)) ? textNodes(parse(rel)).filter((item) => !item.numeric) : [];
}

function checkBeats() {
  const globalFile = `${COPY_DIR}/global.ts`;
  const defined = new Set(
    copyStrings(globalFile)
      .filter(({ node, text }) => text.trim() && node.parent && ts.isPropertyAssignment(node.parent) && node.parent.initializer === node)
      .map(({ node }) => node.parent.name.text),
  );
  for (const key of GLOBAL_KEYS) {
    if (!defined.has(key)) report(globalFile, 1, "honesty-beat", `globalCopy.${key} is missing or empty`);
  }
  const s2c = `${COPY_DIR}/s2c.ts`;
  if (!copyStrings(s2c).some(({ text }) => /\bG5\b.*\b(did not run|not run|skipped)\b/i.test(text))) {
    report(s2c, 1, "honesty-beat", "no line says that G5 did not run");
  }
  const s7 = `${COPY_DIR}/s7.ts`;
  if (!copyStrings(s7).some(({ text }) => /not measured/i.test(text))) {
    report(s7, 1, "honesty-beat", 'no line contains "not measured"');
  }
}

function checkAttribution(rel) {
  read(rel)
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (ATTRIBUTION.some((pattern) => pattern.test(line))) report(rel, i + 1, "attribution", line);
    });
}

function commentRanges(source) {
  const found = new Map();
  const jsxText = [];
  const add = (ranges) => ranges?.forEach((range) => found.set(range.pos, range));
  const visit = (node) => {
    if (node.kind >= ts.SyntaxKind.FirstJSDocNode && node.kind <= ts.SyntaxKind.LastJSDocNode) return;
    if (node.kind === ts.SyntaxKind.JsxText) {
      jsxText.push(node);
      return;
    }
    add(ts.getLeadingCommentRanges(source.text, node.pos));
    add(ts.getTrailingCommentRanges(source.text, node.end));
    node.getChildren(source).forEach(visit);
  };
  visit(source);
  return [...found.values()]
    .filter((range) => !jsxText.some((node) => range.pos >= node.pos && range.pos < node.end))
    .sort((a, b) => a.pos - b.pos);
}

function checkComments(rel) {
  const source = parse(rel);
  for (const range of commentRanges(source)) {
    report(rel, lineAt(source, range.pos), "comment", source.text.slice(range.pos, range.end));
  }
}

const textFiles = TEXT_DIRS.flatMap(walk).filter((file) => CODE_FILE.test(file));
for (const file of textFiles) {
  const source = parse(file);
  checkPhrases(file, source);
  if (file.startsWith(`${COPY_DIR}/`)) checkDigits(file, source);
}

checkBeats();

const attributionFiles = ATTRIBUTION_PATHS.flatMap(walk).filter(
  (file) => TEXT_FILE.test(file) && !ALLOW.attributionSkip.files.includes(file),
);
attributionFiles.forEach(checkAttribution);

const rootConfigs = fs
  .readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isFile() && CODE_FILE.test(entry.name))
  .map((entry) => entry.name);
const codeFiles = [...CODE_DIRS.flatMap(walk).filter((file) => CODE_FILE.test(file)), ...rootConfigs];
codeFiles.forEach(checkComments);

if (findings.length) {
  for (const f of findings) console.error(`${f.file}:${f.line}  ${f.rule}  ${f.text}`);
  console.error("");
  for (const rule of new Set(findings.map((f) => f.rule))) console.error(`Fix: ${rule}: ${RULES[rule].fix}`);
  console.error(`\n${findings.length} finding${findings.length === 1 ? "" : "s"}`);
  process.exit(1);
}

console.log(`honesty ok: ${new Set([...attributionFiles, ...codeFiles]).size} files checked`);
