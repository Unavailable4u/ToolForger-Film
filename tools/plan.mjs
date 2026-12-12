import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const STATES = ["claimed", "done"];
export const SIZE_WEIGHT = { S: 1, M: 2, L: 3 };

export const at = (...p) => path.join(root, ...p);
export const readJson = (rel) => JSON.parse(fs.readFileSync(at(rel), "utf8"));
export const loadPlan = () => readJson("docs/plan/patches.json").patches;
export const loadStatus = () => readJson("docs/plan/status.json");

export function saveStatus(status) {
  const keys = Object.keys(status).sort();
  const body = keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(status[k])}`).join(",\n");
  fs.writeFileSync(at("docs/plan/status.json"), `{\n${body}\n}\n`);
}

export function byId(patches) {
  return new Map(patches.map((p) => [p.id, p]));
}

export function waves(patches) {
  const map = byId(patches);
  const out = new Map();
  const visiting = new Set();
  const visit = (id) => {
    if (out.has(id)) return out.get(id);
    if (visiting.has(id)) throw new Error(`dependency cycle through patch ${id}`);
    const p = map.get(id);
    if (!p) throw new Error(`unknown patch ${id} in a needs list`);
    visiting.add(id);
    const w = p.needs.length ? 1 + Math.max(...p.needs.map(visit)) : 0;
    visiting.delete(id);
    out.set(id, w);
    return w;
  };
  patches.forEach((p) => visit(p.id));
  return out;
}

export function criticalPath(patches) {
  const map = byId(patches);
  const best = new Map();
  const walk = (id) => {
    if (best.has(id)) return best.get(id);
    const p = map.get(id);
    let prev = { cost: 0, chain: [] };
    for (const n of p.needs) {
      const c = walk(n);
      if (c.cost > prev.cost) prev = c;
    }
    const res = { cost: prev.cost + SIZE_WEIGHT[p.size], chain: [...prev.chain, id] };
    best.set(id, res);
    return res;
  };
  return patches.map((p) => walk(p.id)).reduce((a, b) => (b.cost > a.cost ? b : a)).chain;
}

export function stateOf(patch, status) {
  const s = status[patch.id]?.state;
  if (s) return s;
  return patch.needs.every((n) => status[n]?.state === "done") ? "ready" : "blocked";
}

export function problems(patches, status) {
  const out = [];
  const ids = new Set();
  const owners = new Map();
  for (const p of patches) {
    if (ids.has(p.id)) out.push(`patch id ${p.id} appears twice`);
    ids.add(p.id);
    if (!(p.size in SIZE_WEIGHT)) out.push(`patch ${p.id} has unknown size ${p.size}`);
    for (const f of p.owns) {
      if (owners.has(f)) out.push(`${f} is owned by both ${owners.get(f)} and ${p.id}`);
      owners.set(f, p.id);
    }
  }
  try {
    waves(patches);
  } catch (e) {
    out.push(e.message);
  }
  for (const [id, s] of Object.entries(status)) {
    if (!ids.has(id)) out.push(`status.json names unknown patch ${id}`);
    else if (!STATES.includes(s.state)) out.push(`patch ${id} has unknown state ${s.state}`);
  }
  return out;
}

const list = (items) => items.map((x) => `- \`${x}\``).join("\n");

export function patchDoc(p, wave) {
  const parts = [
    `# Patch ${p.id}: ${p.title}`,
    `Size ${p.size} · ${p.phase} · wave ${wave} · needs ${p.needs.join(", ") || "nothing"}`,
    `## Owns\n\n${list(p.owns)}`,
  ];
  if (p.bible.length) parts.push(`## Read first\n\n${p.bible.map((b) => `- [docs/bible/${b}.md](../bible/${b}.md)`).join("\n")}`);
  if (p.refs.length) parts.push(`## Reference in the ToolForge repository (read only)\n\n${list(p.refs)}`);
  parts.push(`## Task\n\n${p.body}`);
  if (p.story) parts.push(`## Storyboard\n\n${p.story}`);
  if (p.note) parts.push(`## Note\n\n${p.note}`);
  parts.push(`## Checks\n\n\`\`\`bash\n${p.checks.join("\n")}\n\`\`\``);
  parts.push(`Done when every check passes, \`docs/notes/${p.id}.md\` is written and \`npm run ledger -- done ${p.id}\` has been run.`);
  return `${parts.join("\n\n")}\n`;
}

export function ledgerDoc(patches, status) {
  const w = waves(patches);
  const done = patches.filter((p) => status[p.id]?.state === "done").length;
  const claimed = patches.filter((p) => status[p.id]?.state === "claimed").length;
  const out = [
    "# Ledger",
    "This file is generated. Change it with `npm run ledger -- claim|release|done <id>`, never by hand.",
    `**Progress:** ${done} of ${patches.length} done, ${claimed} claimed.`,
    "## Parallel and ordered",
    "Patches in the same wave never depend on each other and own different files, so they can be built at the same time. A patch can start as soon as everything in its Needs column is done; it does not have to wait for the rest of the wave before it.",
    `**Longest ordered chain** (weighted by size): ${criticalPath(patches).join(" → ")}`,
  ];
  const top = Math.max(...w.values());
  for (let i = 0; i <= top; i++) {
    const rows = patches.filter((p) => w.get(p.id) === i);
    out.push(`## Wave ${i}`);
    out.push(
      [
        "| Patch | Title | Size | Needs | State | Claim |",
        "| --- | --- | --- | --- | --- | --- |",
        ...rows.map((p) => {
          const title = p.id === "00" ? p.title : `[${p.title}](docs/patches/${p.id}.md)`;
          return `| ${p.id} | ${title} | ${p.size} | ${p.needs.join(", ") || "-"} | ${stateOf(p, status)} | ${status[p.id]?.by || ""} |`;
        }),
      ].join("\n"),
    );
  }
  return `${out.join("\n\n")}\n`;
}

export function generated(patches, status) {
  const w = waves(patches);
  const files = new Map([["LEDGER.md", ledgerDoc(patches, status)]]);
  for (const p of patches) if (p.id !== "00") files.set(`docs/patches/${p.id}.md`, patchDoc(p, w.get(p.id)));
  return files;
}
