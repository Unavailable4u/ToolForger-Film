import { BOXLITE, OPEN, SANDCOVERY, WELLKNOWN, type InsertModule } from "../inserts";
import { selectTerminalLines, typingOptions } from "../state/terminalSelect";
import { typingEndFrame } from "../lib/typing";
import { promptBody } from "../ui/terminal/format";
import { CUT, CUT_JOINS, CUT_TOTAL, outStarts, toOutput, type InsertId } from "./edit";
import { FILM_SCRIPT } from "./script";

export interface SfxCue {
  cue: string;
  file: string;
  volume: number;
  frame: number;
  frames: number;
}

const SOUNDS = {
  tick: { frames: 4, volume: 0.45 },
  key: { frames: 3, volume: 0.25 },
  click: { frames: 2, volume: 0.45 },
  whoosh: { frames: 24, volume: 0.45 },
  thud: { frames: 15, volume: 0.8 },
  pass: { frames: 21, volume: 0.7 },
  fail: { frames: 27, volume: 0.7 },
  amber: { frames: 36, volume: 0.65 },
  stamp: { frames: 15, volume: 0.8 },
  rewind: { frames: 36, volume: 0.7 },
  chain: { frames: 27, volume: 0.6 },
} as const;

type SoundName = keyof typeof SOUNDS;

interface Draft {
  cue: string;
  sound: SoundName;
  frame: number;
  rank: number;
}

const RANK = { marker: 0, insert: 1, fixed: 2, join: 3, key: 4 } as const;

const KEY_EVERY = 4;
const WHOOSH_LEAD = 12;

const INSERTS: Record<InsertId, InsertModule> = { open: OPEN, wellknown: WELLKNOWN, sandcovery: SANDCOVERY, boxlite: BOXLITE };

const FIXED: readonly { cue: string; sound: SoundName; at: number }[] = [
  { cue: "compare", sound: "tick", at: 1710 },
  { cue: "memo", sound: "tick", at: 1920 },
  { cue: "decoys-planted", sound: "tick", at: 2520 },
  { cue: "package", sound: "tick", at: 2820 },
  { cue: "ledger-chain", sound: "chain", at: 3750 },
  { cue: "ledger-count", sound: "tick", at: 3900 },
  { cue: "ledger-tamper", sound: "fail", at: 3960 },
  { cue: "arch-partners", sound: "tick", at: 4530 },
  { cue: "arch-sandbox", sound: "tick", at: 4620 },
  { cue: "arch-person", sound: "tick", at: 4740 },
  { cue: "outro-wordmark", sound: "stamp", at: 4935 },
  { cue: "outro-partners", sound: "tick", at: 4995 },
];

function markerSound(id: string): SoundName | null {
  if (id === "gate:G5:skipped") return "amber";
  if (id.startsWith("gate:") && id.endsWith(":passed")) return "pass";
  if (id.startsWith("gate:") && id.endsWith(":failed")) return "fail";
  if (id === "promote") return "stamp";
  if (id === "decoy:read") return "thud";
  if (id === "rewind") return "rewind";
  if (id === "submit") return "whoosh";
  return null;
}

function typingFrames(start: number): number[] {
  const next = FILM_SCRIPT.calls.filter((pin) => pin.frame >= start).sort((a, b) => a.frame - b.frame)[0];
  if (!next) return [];
  const selected = selectTerminalLines(next.act, FILM_SCRIPT);
  if (selected.prompt.length === 0) return [];
  const end = typingEndFrame(promptBody(selected.prompt), start + 1, typingOptions(selected.promptRate));
  const frames: number[] = [];
  for (let frame = start + 1; frame <= end; frame += KEY_EVERY) frames.push(frame);
  return frames;
}

function fromSource(cue: string, sound: SoundName, source: number, rank: number): Draft[] {
  const frame = toOutput(source);
  return frame === null ? [] : [{ cue, sound, frame, rank }];
}

const markers: Draft[] = FILM_SCRIPT.markers.flatMap((marker) => {
  if (marker.id === "type:prompt") return typingFrames(marker.frame).flatMap((at) => fromSource(marker.id, "key", at, RANK.key));
  const sound = markerSound(marker.id);
  return sound ? fromSource(marker.id, sound, marker.frame, RANK.marker) : [];
});

const inserts: Draft[] = CUT.flatMap((segment, i) =>
  segment.kind === "insert"
    ? INSERTS[segment.id].cues.map((c) => ({
        cue: `${segment.id}:${c.cue}`,
        sound: c.cue as SoundName,
        frame: outStarts[i] + c.frame,
        rank: RANK.insert,
      }))
    : [],
);

const joins: Draft[] = CUT_JOINS.map((join, i) => {
  const between = CUT[i].kind === "insert" && CUT[i + 1].kind === "insert";
  return between
    ? { cue: "join", sound: "tick", frame: join, rank: RANK.join }
    : { cue: "join", sound: "whoosh", frame: join - WHOOSH_LEAD, rank: RANK.join };
});

const fixed: Draft[] = FIXED.flatMap((f) => fromSource(f.cue, f.sound, f.at, RANK.fixed));

function place(drafts: readonly Draft[]): SfxCue[] {
  const byFrame = new Map<number, Draft>();
  for (const draft of drafts) {
    const spec = SOUNDS[draft.sound];
    if (!spec) throw new Error(`no sound called "${draft.sound}" for cue ${draft.cue}`);
    if (draft.frame < 0 || draft.frame + spec.frames > CUT_TOTAL) continue;
    const held = byFrame.get(draft.frame);
    if (!held || draft.rank < held.rank) byFrame.set(draft.frame, draft);
  }
  return [...byFrame.values()]
    .sort((a, b) => a.frame - b.frame)
    .map(({ cue, sound, frame }) => ({ cue, file: `audio/${sound}.wav`, frame, ...SOUNDS[sound] }));
}

export const SFX_CUES: readonly SfxCue[] = place([...markers, ...inserts, ...fixed, ...joins]);
