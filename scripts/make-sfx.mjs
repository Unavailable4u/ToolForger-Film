import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `usage: npm run sfx [-- --check]
  (none)    synthesise every sound into public/audio/
  --check   verify every file exists, is a valid 48 kHz 16-bit stereo WAV and is not silent`;

const SR = 48000;
const TAU = Math.PI * 2;
const SEED = 3014;
const FADE = Math.round(SR * 0.005);
const EFFECT_DB = -12;
const PAD_DB = -26;
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "audio");

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rngFor(name) {
  let h = SEED;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619) >>> 0;
  return mulberry32(h);
}

const noise = (rng) => rng() * 2 - 1;
const decay = (t, tau) => Math.exp(-t / tau);

function lowpass() {
  let y = 0;
  return (x, cut) => {
    y += (1 - Math.exp((-TAU * cut) / SR)) * (x - y);
    return y;
  };
}

function highpass() {
  const lp = lowpass();
  return (x, cut) => x - lp(x, cut);
}

function render(sec, fn) {
  const n = Math.round(sec * SR);
  const l = new Float64Array(n);
  const r = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const out = fn(i / SR, i);
    l[i] = out[0];
    r[i] = out[1];
  }
  return { l, r };
}

const TICK = {
  sec: 0.12,
  db: EFFECT_DB,
  build: (rng, sec) =>
    render(sec, (t) => {
      const v = Math.sin(TAU * 2400 * t) * decay(t, 0.008) + 0.25 * Math.sin(TAU * 4800 * t) * decay(t, 0.004);
      return [v, v];
    }),
};

const KEY = {
  sec: 0.1,
  db: EFFECT_DB,
  build: (rng, sec) => {
    const lp = lowpass();
    return render(sec, (t) => {
      const v = lp(noise(rng), 3500) * decay(t, 0.012) + 0.6 * Math.sin(TAU * 160 * t) * decay(t, 0.02);
      return [v, v * 0.92];
    });
  },
};

const WHOOSH = {
  sec: 0.8,
  db: EFFECT_DB,
  build: (rng, sec) => {
    const lp = lowpass();
    const hp = highpass();
    return render(sec, (t) => {
      const p = t / sec;
      const centre = 300 * Math.pow(10, p);
      const env = Math.pow(Math.sin(Math.PI * p), 2);
      const v = hp(lp(noise(rng), centre * 1.5), centre / 1.5) * env * 2;
      const a = (p * Math.PI) / 2;
      return [v * Math.cos(a), v * Math.sin(a)];
    });
  },
};

const THUD = {
  sec: 0.5,
  db: EFFECT_DB,
  build: (rng, sec) => {
    const lp = lowpass();
    let ph = 0;
    return render(sec, (t) => {
      ph += (TAU * (45 + 55 * Math.exp(-t / 0.06))) / SR;
      const v = Math.sin(ph) * decay(t, 0.12) + 0.3 * lp(noise(rng), 200) * decay(t, 0.03);
      return [v, v];
    });
  },
};

const PASS_NOTES = [
  [523.25, 0, 0.45],
  [783.99, 0.16, 0.55],
];

const PASS = {
  sec: 0.7,
  db: EFFECT_DB,
  build: (rng, sec) =>
    render(sec, (t) => {
      let left = 0;
      let right = 0;
      for (const [f, at, pan] of PASS_NOTES) {
        const u = t - at;
        if (u < 0) continue;
        const env = (1 - Math.exp(-u / 0.006)) * Math.exp(-u / 0.22);
        const v = env * (Math.sin(TAU * f * u) + 0.18 * Math.sin(TAU * 2 * f * u));
        left += v * (1 - pan);
        right += v * pan;
      }
      return [left, right];
    }),
};

const FAIL = {
  sec: 0.9,
  db: EFFECT_DB,
  build: (rng, sec) =>
    render(sec, (t) => {
      const env = Math.pow(Math.sin((Math.PI * t) / sec), 2);
      const left =
        Math.sin(TAU * 110 * t) + 0.8 * Math.sin(TAU * 155.56 * t) + 0.4 * Math.sin(TAU * 82.41 * t) + 0.15 * Math.sin(TAU * 220 * t);
      const right =
        Math.sin(TAU * 110.45 * t) + 0.8 * Math.sin(TAU * 155.56 * 1.003 * t) + 0.4 * Math.sin(TAU * 82.41 * t) + 0.15 * Math.sin(TAU * 220 * t);
      return [left * env, right * env];
    }),
};

const BELL_PARTIALS = [
  [1, 1, 0.3],
  [2, 0.5, 0.2],
  [2.76, 0.35, 0.14],
  [5.4, 0.15, 0.08],
];

const AMBER = {
  sec: 1.2,
  db: EFFECT_DB,
  build: (rng, sec) =>
    render(sec, (t) => {
      const attack = 1 - Math.exp(-t / 0.003);
      let left = 0;
      let right = 0;
      for (const [ratio, amp, tau] of BELL_PARTIALS) {
        const env = amp * Math.exp(-t / tau);
        left += env * Math.sin(TAU * 660 * ratio * t);
        right += env * Math.sin(TAU * 660 * ratio * t + 0.6);
      }
      return [left * attack, right * attack];
    }),
};

const CLICK = {
  sec: 0.06,
  db: EFFECT_DB,
  build: (rng, sec) => {
    const hp = highpass();
    return render(sec, (t) => {
      const v = hp(noise(rng), 2000) * decay(t, 0.004) + 0.5 * Math.sin(TAU * 1500 * t) * decay(t, 0.006);
      return [v, v];
    });
  },
};

const STAMP = {
  sec: 0.5,
  db: EFFECT_DB,
  build: (rng, sec) => {
    const lp = lowpass();
    let ph = 0;
    return render(sec, (t) => {
      ph += (TAU * (55 + 105 * Math.exp(-t / 0.03))) / SR;
      const body = Math.sin(ph) * decay(t, 0.09);
      const slap = lp(noise(rng), 1800) * decay(t, 0.012) * 0.5;
      const u = t - 0.04;
      const ring = u > 0 ? 0.15 * Math.sin(TAU * 1046.5 * u) * (1 - Math.exp(-u / 0.004)) * Math.exp(-u / 0.12) : 0;
      const v = body + slap + ring;
      return [v, v];
    });
  },
};

const REWIND = {
  sec: 1.2,
  db: EFFECT_DB,
  build: (rng, sec) => {
    const lp = lowpass();
    const hp = highpass();
    let ph = 0;
    const b = render(sec, (t) => {
      const p = t / sec;
      const centre = 300 * Math.pow(16.7, p);
      ph += (TAU * 200 * Math.pow(12, p)) / SR;
      const env = (1 - Math.exp(-t / 0.01)) * Math.exp(-t / 0.5);
      const flutter = 1 + 0.25 * Math.sin(TAU * 18 * t);
      const v = (hp(lp(noise(rng), centre * 1.5), centre / 1.5) * 2 + 0.35 * Math.sin(ph)) * env * flutter;
      return [v, v * 0.95];
    });
    b.l.reverse();
    b.r.reverse();
    return b;
  },
};

const CHAIN_HITS = [
  [0, 1],
  [0.22, 1.06],
  [0.44, 1.12],
];

const CHAIN_PARTIALS = [
  [1, 1],
  [1.47, 0.7],
  [2.09, 0.5],
  [2.86, 0.35],
];

const CHAIN = {
  sec: 0.9,
  db: EFFECT_DB,
  build: (rng, sec) =>
    render(sec, (t) => {
      let left = 0;
      let right = 0;
      CHAIN_HITS.forEach(([at, shift], k) => {
        const u = t - at;
        if (u < 0) return;
        const env = Math.exp(-u / 0.05) * (1 - Math.exp(-u / 0.0008));
        let v = 0;
        for (const [ratio, amp] of CHAIN_PARTIALS) v += amp * Math.sin(TAU * 1700 * shift * ratio * u);
        v *= env;
        const pan = 0.4 + 0.1 * k;
        left += v * (1 - pan);
        right += v * pan;
      });
      return [left, right];
    }),
};

const RISER = {
  sec: 3,
  db: EFFECT_DB,
  build: (rng, sec) => {
    const lp = lowpass();
    let ph = 0;
    return render(sec, (t) => {
      const p = t / sec;
      ph += (TAU * 110 * Math.pow(8, p)) / SR;
      const v = (lp(noise(rng), 200 * Math.pow(30, p)) * 3 + 0.4 * Math.sin(ph)) * p * p;
      return [v, v];
    });
  },
};

const PAD_VOICES = [
  [73.42, 1, 2],
  [110, 0.8, 3],
  [146.83, 0.7, 4],
  [174.61, 0.5, 6],
  [220, 0.35, 3],
];

const PAD = {
  sec: 24,
  db: PAD_DB,
  build: (rng, sec) => {
    const snap = (f) => Math.round(f * 24) / 24;
    const voices = PAD_VOICES.map(([f, amp, k]) => ({
      left: snap(f),
      right: snap(f) + 2 / 24,
      amp,
      rate: k / 24,
      lfo: rng() * TAU,
      phaseLeft: rng() * TAU,
      phaseRight: rng() * TAU,
    }));
    return render(sec, (t) => {
      let left = 0;
      let right = 0;
      for (const v of voices) {
        const g = v.amp * (0.75 + 0.25 * Math.sin(TAU * v.rate * t + v.lfo));
        left += g * (Math.sin(TAU * v.left * t + v.phaseLeft) + 0.15 * Math.sin(TAU * 2 * v.left * t + v.phaseLeft));
        right += g * (Math.sin(TAU * v.right * t + v.phaseRight) + 0.15 * Math.sin(TAU * 2 * v.right * t + v.phaseRight));
      }
      return [left, right];
    });
  },
};

const SOUNDS = {
  tick: TICK,
  key: KEY,
  whoosh: WHOOSH,
  thud: THUD,
  pass: PASS,
  fail: FAIL,
  amber: AMBER,
  click: CLICK,
  stamp: STAMP,
  rewind: REWIND,
  chain: CHAIN,
  riser: RISER,
  pad: PAD,
};

const NAMES = Object.keys(SOUNDS);
const fileOf = (name) => `${name}.wav`;
const toDb = (linear) => (linear > 0 ? 20 * Math.log10(linear) : -Infinity);

function finish(b, db) {
  const n = b.l.length;
  for (let i = 0; i < Math.min(FADE, n); i++) {
    const g = i / FADE;
    const j = n - 1 - i;
    b.l[i] *= g;
    b.r[i] *= g;
    b.l[j] *= g;
    b.r[j] *= g;
  }
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(b.l[i]), Math.abs(b.r[i]));
  if (!(peak > 0)) throw new Error("synthesised sound is silent");
  const gain = Math.pow(10, db / 20) / peak;
  for (let i = 0; i < n; i++) {
    b.l[i] *= gain;
    b.r[i] *= gain;
  }
  return b;
}

const quantise = (x) => Math.max(-32768, Math.min(32767, Math.round(x * 32767)));

function encode(b) {
  const n = b.l.length;
  const dataLen = n * 4;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write("RIFF", 0, "ascii");
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write("WAVE", 8, "ascii");
  buf.write("fmt ", 12, "ascii");
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36, "ascii");
  buf.writeUInt32LE(dataLen, 40);
  let o = 44;
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(quantise(b.l[i]), o);
    buf.writeInt16LE(quantise(b.r[i]), o + 2);
    o += 4;
  }
  return buf;
}

function inspect(buf) {
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("not a RIFF/WAVE file");
  }
  if (buf.readUInt32LE(4) !== buf.length - 8) throw new Error("RIFF size does not match the file size");
  let fmt = null;
  let data = null;
  let o = 12;
  while (o + 8 <= buf.length) {
    const id = buf.toString("ascii", o, o + 4);
    const size = buf.readUInt32LE(o + 4);
    if (o + 8 + size > buf.length) throw new Error(`chunk "${id}" runs past the end of the file`);
    if (id === "fmt ") {
      fmt = { format: buf.readUInt16LE(o + 8), channels: buf.readUInt16LE(o + 10), rate: buf.readUInt32LE(o + 12), bits: buf.readUInt16LE(o + 22) };
    }
    if (id === "data") data = { start: o + 8, size };
    o += 8 + size + (size % 2);
  }
  if (!fmt) throw new Error("no fmt chunk");
  if (!data) throw new Error("no data chunk");
  if (fmt.format !== 1 || fmt.channels !== 2 || fmt.rate !== SR || fmt.bits !== 16) {
    throw new Error(`expected 16-bit stereo ${SR} Hz PCM, found ${fmt.bits}-bit ${fmt.channels} ch ${fmt.rate} Hz format ${fmt.format}`);
  }
  if (data.size % 4 !== 0) throw new Error("data chunk is not a whole number of stereo frames");
  let peak = 0;
  for (let i = 0; i < data.size / 2; i++) peak = Math.max(peak, Math.abs(buf.readInt16LE(data.start + i * 2)));
  return { seconds: data.size / 4 / SR, peak: peak / 32767 };
}

function printTable(rows) {
  const w = Math.max(4, ...rows.map((r) => r.file.length));
  console.log(`${"file".padEnd(w)}  ${"duration".padStart(10)}  ${"peak".padStart(12)}`);
  for (const r of rows) {
    const peak = Number.isFinite(r.peakDb) ? `${r.peakDb.toFixed(1)} dBFS` : "silent";
    console.log(`${r.file.padEnd(w)}  ${`${r.seconds.toFixed(2)} s`.padStart(10)}  ${peak.padStart(12)}`);
  }
}

function generate() {
  fs.mkdirSync(OUT, { recursive: true });
  const rows = [];
  for (const name of NAMES) {
    const spec = SOUNDS[name];
    const b = finish(spec.build(rngFor(name), spec.sec), spec.db);
    const buf = encode(b);
    fs.writeFileSync(path.join(OUT, fileOf(name)), buf);
    const info = inspect(buf);
    rows.push({ file: fileOf(name), seconds: info.seconds, peakDb: toDb(info.peak) });
  }
  printTable(rows);
}

function check() {
  const rows = [];
  const problems = [];
  for (const name of NAMES) {
    const file = fileOf(name);
    const full = path.join(OUT, file);
    if (!fs.existsSync(full)) {
      problems.push(`${file}: missing (run npm run sfx)`);
      continue;
    }
    try {
      const info = inspect(fs.readFileSync(full));
      rows.push({ file, seconds: info.seconds, peakDb: toDb(info.peak) });
      if (info.peak < 0.001) problems.push(`${file}: silent`);
      if (info.peak > 0.5) problems.push(`${file}: peak is above -6 dBFS`);
      if (Math.abs(info.seconds - SOUNDS[name].sec) > 1 / SR) problems.push(`${file}: duration is ${info.seconds.toFixed(3)} s, expected ${SOUNDS[name].sec} s`);
    } catch (e) {
      problems.push(`${file}: ${e.message}`);
    }
  }
  printTable(rows);
  if (problems.length) {
    for (const p of problems) console.error(`error: ${p}`);
    process.exit(1);
  }
  console.log(`sfx ok: ${NAMES.length} files`);
}

const args = process.argv.slice(2);
if (args.length === 0) generate();
else if (args.length === 1 && args[0] === "--check") check();
else {
  console.error(USAGE);
  process.exit(2);
}
