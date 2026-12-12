import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tsImport } from "tsx/esm/api";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const HIDDEN_SCENES = new Set(["S0", "S1", "S8", "S9"]);
const MAX_HOLD = 75;
const MAX_PAN = 160;
const MAX_TEXT_SCALE = 2.0;
const MAX_SCALE = 2.6;
const MIN_MOVE = 24;
const SETTLE = 0.02;
const PAN_EPS = 0.02;
const ZOOM_EPS = 5e-5;
const ROT_EPS = 0.001;
const CURSOR_EPS = 0.05;
const TEXT_MIN_W = 200;
const TEXT_MIN_H = 120;
const BACKDROP_DIRS = ["src/ui", "src/gfx", "src/scenes"];
const BACKDROP_EXT = /\.(ts|tsx|js|jsx|mjs|css|html)$/;

const unwrap = (ns) => {
  const d = ns && typeof ns === "object" ? ns.default : undefined;
  return d && typeof d === "object" ? { ...d, ...ns } : ns;
};
const load = async (rel) => unwrap(await tsImport(rel, import.meta.url));

const show = (file) => path.relative(root, file).split(path.sep).join("/");
const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
const f2 = (n) => (Math.round(n * 100) / 100).toFixed(2);

let timeline;
let cameraCfg;
let focus;
let cameraFx;
let cursorFx;
let springLib;
let scenes;
try {
  timeline = await load("../src/config/timeline.ts");
  cameraCfg = await load("../src/config/camera.ts");
  focus = await load("../src/config/focus.ts");
  cameraFx = await load("../src/fx/Camera.tsx");
  cursorFx = await load("../src/fx/Cursor.tsx");
  springLib = await load("../src/lib/spring.ts");
  scenes = await load("../src/scenes/index.ts");
} catch (error) {
  console.error(`motion: could not load the camera and cursor data\n${error && error.stack ? error.stack : error}`);
  console.error("Fix: run npm run typecheck and correct the reported error, then run npm run motion again");
  process.exit(1);
}

const { SCENES, SCENE_ORDER, PARTS, PART_ORDER, TOTAL, STAGE, FPS, sceneAt, partAt } = timeline;
const { CAMERA_LIMITS } = cameraCfg;
const { focusRect } = focus;
const { getCameraState, worldToStage } = cameraFx;
const { getCursorState } = cursorFx;
const { spr } = springLib;
const { FILM_CAMERA, FILM_CURSOR, deskRevealAt } = scenes;

const ORIGIN = { x: STAGE.w / 2, y: STAGE.h / 2 };
const findings = [];
const add = (kind, scene, frame, message, fix) => findings.push({ kind, scene, frame, message, fix });

const rectOf = (k) => {
  const r = focusRect(k.target);
  return { x: r.x, y: r.y, w: r.w, h: r.h };
};

const poseOf = (k) => ({
  rect: rectOf(k),
  padding: k.padding,
  scaleBias: k.scaleBias,
  rotateX: k.rotateX,
  rotateY: k.rotateY,
  rotateZ: k.rotateZ,
});

const poseDiff = (a, b) => {
  const out = [];
  for (const key of ["x", "y", "w", "h"]) if (a.rect[key] !== b.rect[key]) out.push(`target ${key} ${a.rect[key]} -> ${b.rect[key]}`);
  for (const key of ["padding", "scaleBias", "rotateX", "rotateY", "rotateZ"]) if (a[key] !== b[key]) out.push(`${key} ${a[key]} -> ${b[key]}`);
  return out;
};

const requestedScale = (k) => {
  const r = rectOf(k);
  const availW = STAGE.w - 2 * k.padding;
  const availH = STAGE.h - 2 * k.padding;
  return Math.min(availW / r.w, availH / r.h) * k.scaleBias;
};

const effectiveScale = (k) => Math.min(CAMERA_LIMITS.scaleMax, Math.max(CAMERA_LIMITS.scaleMin, requestedScale(k)));

const carriesText = (k) => {
  if (typeof k.target === "string") return true;
  const r = rectOf(k);
  return r.w >= TEXT_MIN_W || r.h >= TEXT_MIN_H;
};

const springFrames = (() => {
  let last = 0;
  for (let local = 1; local <= CAMERA_LIMITS.springSettled; local++) {
    if (Math.abs(1 - spr(local, FPS, 0, "camera")) > SETTLE) last = local;
  }
  return last + 1;
})();

const moveFrames = (k) => {
  const ease = k.ease ?? "spring";
  if (ease === "spring") return springFrames;
  return k.frames ?? CAMERA_LIMITS.defaultMoveFrames;
};

const scenesOf = (frame) => sceneAt(frame).id;

const ranges = [];
for (const id of SCENE_ORDER) ranges.push({ id, start: SCENES[id].start, end: SCENES[id].end });
for (const id of PART_ORDER) {
  const p = PARTS[id];
  const i = ranges.findIndex((r) => r.start === p.start);
  if (i >= 0) ranges[i] = { id, start: p.start, end: p.end };
  else ranges.push({ id, start: p.start, end: p.end });
}
ranges.sort((a, b) => a.start - b.start);

const camera = FILM_CAMERA;
const cursor = FILM_CURSOR;

const frames = [];
for (let n = 0; n < TOTAL; n++) {
  const s = getCameraState(n, camera, FPS);
  const tx0 = s.tx - s.driftX - s.shakeX;
  const ty0 = s.ty - s.driftY - s.shakeY;
  frames.push({
    scale: s.scale,
    tx0,
    ty0,
    cx: ORIGIN.x - tx0 / s.scale,
    cy: ORIGIN.y - ty0 / s.scale,
    fw: s.focusW,
    fh: s.focusH,
    rx: s.rotateX,
    ry: s.rotateY,
    rz: s.rotateZ,
    cur: getCursorState(n, cursor),
  });
}

const pan = new Array(TOTAL).fill(0);
const moving = new Array(TOTAL).fill(false);
for (let n = 1; n < TOTAL; n++) {
  const a = frames[n - 1];
  const b = frames[n];
  const at = worldToStage({ scale: b.scale, tx: b.tx0, ty: b.ty0 }, { x: a.cx, y: a.cy });
  pan[n] = Math.hypot(at.x - ORIGIN.x, at.y - ORIGIN.y);
  const zoom = Math.max(Math.abs(b.fw - a.fw) / Math.max(a.fw, 1e-9), Math.abs(b.fh - a.fh) / Math.max(a.fh, 1e-9));
  const rot = Math.max(Math.abs(b.rx - a.rx), Math.abs(b.ry - a.ry), Math.abs(b.rz - a.rz));
  const cursorMoved =
    (a.cur.opacity > 0.05 || b.cur.opacity > 0.05) &&
    (Math.hypot(b.cur.x - a.cur.x, b.cur.y - a.cur.y) > CURSOR_EPS || b.cur.pressed || b.cur.ripple !== null || Math.abs(b.cur.opacity - a.cur.opacity) > 0.01);
  moving[n] = pan[n] > PAN_EPS || zoom > ZOOM_EPS || rot > ROT_EPS || cursorMoved;
}

const deskVisible = (n) => !HIDDEN_SCENES.has(scenesOf(n)) && deskRevealAt(n).mounted !== false;

const unitOf = (n) => (partAt(n) ?? sceneAt(n)).id;
const builtUnits = new Set();
for (const k of camera) builtUnits.add(unitOf(k.frame));
for (const w of cursor) builtUnits.add(unitOf(w.frame));
const isBuilt = (n) => builtUnits.has(unitOf(n));
const holdable = (n) => deskVisible(n) && isBuilt(n);

const stats = new Map(
  SCENE_ORDER.map((id) => [id, { kfs: 0, cur: 0, panMax: 0, panAt: SCENES[id].start, zoomMax: 0, moveMin: Infinity, stillMax: 0, found: 0 }]),
);

for (const k of camera) {
  const st = stats.get(scenesOf(k.frame));
  if (st) {
    st.kfs += 1;
    st.zoomMax = Math.max(st.zoomMax, effectiveScale(k));
  }
}
for (const w of cursor) {
  const st = stats.get(scenesOf(w.frame));
  if (st) st.cur += 1;
}
for (let n = 1; n < TOTAL; n++) {
  const st = stats.get(scenesOf(n));
  if (st.panMax < pan[n]) {
    st.panMax = pan[n];
    st.panAt = n;
  }
}

for (let i = 0; i < camera.length; i++) {
  const k = camera[i];
  const scene = scenesOf(k.frame);
  const want = requestedScale(k);
  if (want > MAX_SCALE + 1e-9) {
    add(
      "DEEP",
      scene,
      k.frame,
      `keyframe asks for zoom ${f2(want)}, above the ${MAX_SCALE} limit (the camera clamps it silently)`,
      "raise padding or lower scaleBias, or aim at a larger FOCUS rectangle",
    );
  } else if (carriesText(k) && effectiveScale(k) > MAX_TEXT_SCALE + 1e-9) {
    add(
      "DEEP",
      scene,
      k.frame,
      `zoom ${f2(effectiveScale(k))} on text, above the ${MAX_TEXT_SCALE} limit while text is read`,
      "raise padding or lower scaleBias, or aim at a larger FOCUS rectangle",
    );
  }
  if (i === 0) continue;
  const prev = camera[i - 1];
  if (poseDiff(poseOf(prev), poseOf(k)).length === 0) continue;
  const len = moveFrames(k);
  const st = stats.get(scene);
  if (st) st.moveMin = Math.min(st.moveMin, len);
  if (len < MIN_MOVE) {
    add(
      "SHORT",
      scene,
      k.frame,
      `move to ${typeof k.target === "string" ? k.target : "a custom rectangle"} lasts ${len} frames, under ${MIN_MOVE}`,
      `use frames: ${MIN_MOVE} or more, or the default spring`,
    );
  }
}

for (const r of ranges) {
  if (r.start === 0) continue;
  const idx = camera.findIndex((k) => k.frame >= r.start && k.frame <= r.end);
  if (idx < 1) continue;
  const first = camera[idx];
  const prev = camera[idx - 1];
  const diff = poseDiff(poseOf(prev), poseOf(first));
  if (diff.length > 0) {
    add(
      "JUMP",
      scenesOf(first.frame),
      first.frame,
      `${r.id} first keyframe differs from the pose at f${prev.frame} (${diff.join("; ")})`,
      `begin with entryKf(${r.start}) and end the previous scene with exitKf(${r.start}) from scenes/handoff.ts`,
    );
  }
}

for (let n = 1; n < TOTAL; n++) {
  if (pan[n] <= MAX_PAN) continue;
  let end = n;
  let peak = n;
  while (end + 1 < TOTAL && pan[end + 1] > MAX_PAN) {
    end += 1;
    if (pan[end] > pan[peak]) peak = end;
  }
  add(
    "FAST",
    scenesOf(peak),
    n,
    `pan reaches ${f1(pan[peak])} px/frame at f${peak} (limit ${MAX_PAN}) over f${n}-f${end}`,
    "lengthen the move with frames, or use a nearer target",
  );
  n = end;
}

for (let n = 1; n < TOTAL; n++) {
  if (!(holdable(n) && !moving[n])) continue;
  let end = n;
  while (end + 1 < TOTAL && holdable(end + 1) && !moving[end + 1]) end += 1;
  const len = end - n + 1;
  const st = stats.get(scenesOf(n));
  if (st) st.stillMax = Math.max(st.stillMax, len);
  if (len > MAX_HOLD) {
    add(
      "STILL",
      scenesOf(n),
      n,
      `no camera or cursor movement for ${len} frames (f${n}-f${end}), limit ${MAX_HOLD}`,
      "add a push with holdShot, a cursor move or a camera move inside the hold",
    );
  }
  n = end;
}

const walk = (dir) => {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return BACKDROP_EXT.test(entry.name) ? [full] : [];
  });
};

for (const dir of BACKDROP_DIRS) {
  for (const file of walk(path.join(root, dir))) {
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      if (!/backdrop-?filter/i.test(line)) return;
      add(
        "BACKDROP",
        "-",
        0,
        `${show(file)}:${i + 1}  ${line.trim().slice(0, 80)}`,
        "remove backdrop-filter; only the engine in src/fx may use it",
      );
    });
  }
}

for (const f of findings) {
  const st = stats.get(f.scene);
  if (st) st.found += 1;
}

const header = ["scene", "frames", "kfs", "cursor", "pan max", "zoom max", "move min", "still max", "findings"];
const rows = SCENE_ORDER.map((id) => {
  const s = SCENES[id];
  const st = stats.get(id);
  const hidden = HIDDEN_SCENES.has(id);
  return [
    id,
    `${s.start}-${s.end}`,
    String(st.kfs),
    String(st.cur),
    st.panMax > 0 ? `${f1(st.panMax)} @f${st.panAt}` : "-",
    st.kfs > 0 ? f2(st.zoomMax) : "-",
    Number.isFinite(st.moveMin) ? String(st.moveMin) : "-",
    hidden ? "hidden" : st.kfs === 0 && st.cur === 0 ? "unbuilt" : String(st.stillMax),
    String(st.found),
  ];
});
const widths = header.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
const line = (cells) => cells.map((c, i) => c.padEnd(widths[i])).join("  ").trimEnd();
console.log(line(header));
console.log(widths.map((w) => "-".repeat(w)).join("  "));
for (const r of rows) console.log(line(r));

if (findings.length === 0) {
  console.log("\nmotion: no findings");
  process.exit(0);
}

console.log("");
const order = ["STILL", "FAST", "DEEP", "SHORT", "JUMP", "BACKDROP"];
findings.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.frame - b.frame);
for (const f of findings) {
  const where = f.kind === "BACKDROP" ? "" : `${f.scene} f${f.frame}  `;
  console.log(`${f.kind.padEnd(8)} ${where}${f.message}\n         Fix: ${f.fix}`);
}
console.log(`\nmotion: ${findings.length} finding${findings.length === 1 ? "" : "s"}`);
process.exit(1);
