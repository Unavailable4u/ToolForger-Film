import { tsImport } from "tsx/esm/api";

const USAGE = "usage: npm run script:check -- [--part <id>]";

async function load(specifier) {
  const module = await tsImport(specifier, import.meta.url);
  return { ...(module.default ?? {}), ...module };
}

function fail(message, code) {
  console.error(message);
  process.exit(code);
}

const args = process.argv.slice(2);
let only = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--part") only = args[++i] ?? "";
  else fail(`unknown flag: ${args[i]}\n${USAGE}`, 2);
}

const { PARTS, SCENES } = await load("../src/config/timeline.ts");
const { validateScript } = await load("../src/state/validateScript.ts");
const { FILM_SCRIPT } = await load("../src/config/script/index.ts");

const ids = ["S2a", "S2b", "S2c", "S3", "S4a", "S4b", "S4c", "S4d", "S5", "S6", "S7"];
const selected = only === null ? ids : ids.filter((id) => id.toLowerCase() === only.toLowerCase());
if (selected.length === 0) fail(`unknown part "${only}"; use one of ${ids.join(", ")}`, 2);

const problems = [];
for (const id of selected) {
  const module = await load(`../src/config/script/${id.toLowerCase()}.ts`);
  const script = module[`${id.toUpperCase()}_SCRIPT`];
  if (!script) fail(`${id}: ${id.toUpperCase()}_SCRIPT is not exported`, 1);
  for (const problem of validateScript(script, PARTS[id] ?? SCENES[id])) problems.push(`${id}: ${problem}`);
}
if (only === null) {
  for (const problem of validateScript(FILM_SCRIPT)) problems.push(`film: ${problem}`);
}

if (problems.length) {
  fail(`${problems.join("\n")}\n${problems.length} script problem${problems.length === 1 ? "" : "s"}`, 1);
}

console.log(only === null ? `script ok: ${ids.length} parts and the film script` : `script ok: ${selected[0]}`);
