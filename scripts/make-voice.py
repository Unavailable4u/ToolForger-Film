from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
SR = 48000
SPF = SR // FPS
VOICE_TS = ROOT / "src" / "config" / "voice.ts"
OUT_WAV = ROOT / "out" / "voice.wav"
OUT_REPORT = ROOT / "out" / "voice-timing.txt"
DEFAULT_VIDEO = ROOT / "out" / "toolforge-film.mp4"

TARGET_RMS_DB = -19.0
PEAK_LIMIT = 0.89
EDGE_FADE_S = 0.008
TRIM_DB = -48.0
END_MARGIN = 3
SILENT_TAIL = 20
MIN_GAP = 2
SENTENCE_GAP = 6

SPOKEN = [
    (r"\bToolForge\b", "Tool Forge"),
    (r"\bBoxLite\b", "Box Lite"),
    (r"\bMiniLocker\b", "Mini Locker"),
    (r"\bWellknown\b", "Well known"),
    (r"\bMCP\b", "M C P"),
    (r"\bG1 to G4\b", "G one to G four"),
    (r"\bG1\b", "G one"),
    (r"\bG5\b", "G five"),
    (r"\bG6\b", "G six"),
]


def find_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg
    except ImportError:
        sys.exit("ERROR: ffmpeg was not found. Fix: pip install imageio-ffmpeg, or put ffmpeg on your PATH.")
    return imageio_ffmpeg.get_ffmpeg_exe()


def read_config() -> tuple[int, list[dict]]:
    src = VOICE_TS.read_text(encoding="utf-8")
    total = re.search(r"VOICE_TOTAL\s*=\s*(\d+)", src)
    pat = re.compile(r'id:\s*"(V\d+)"\s*,\s*start:\s*(\d+)\s*,\s*text:\s*"((?:[^"\\]|\\.)*)"')
    blocks = [{"id": i, "start": int(s), "text": t.replace('\\"', '"')} for i, s, t in pat.findall(src)]
    if not total or not blocks:
        sys.exit("ERROR: could not read src/config/voice.ts. Fix: restore it from git.")
    return int(total.group(1)), sorted(blocks, key=lambda b: b["start"])


def spoken(text: str) -> str:
    for pattern, repl in SPOKEN:
        text = re.sub(pattern, repl, text)
    return text


def trim(a: np.ndarray) -> np.ndarray:
    idx = np.flatnonzero(np.abs(a) > 10 ** (TRIM_DB / 20))
    if idx.size == 0:
        return a
    pad = int(0.01 * SR)
    return a[max(0, idx[0] - pad): min(a.size, idx[-1] + pad)]


def fade(a: np.ndarray) -> np.ndarray:
    n = min(int(EDGE_FADE_S * SR), a.size // 2)
    if n > 0:
        ramp = np.linspace(0.0, 1.0, n, dtype=np.float32)
        a = a.copy()
        a[:n] *= ramp
        a[-n:] *= ramp[::-1]
    return a


def write_wav(path: Path, a: np.ndarray) -> None:
    wavfile.write(path, SR, (np.clip(a, -1, 1) * 32767).astype(np.int16))


def tempo(ffmpeg: str, a: np.ndarray, factor: float) -> np.ndarray:
    if factor <= 1.001:
        return a
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / "in.wav", Path(d) / "out.wav"
        write_wav(src, a)
        subprocess.run([ffmpeg, "-y", "-v", "error", "-i", str(src), "-filter:a", f"atempo={factor:.4f}", str(dst)], check=True)
        _, out = wavfile.read(dst)
        return out.astype(np.float32) / 32768.0


def mix(ffmpeg: str, video: Path, bed: float) -> Path:
    out = video.with_name(f"{video.stem}-voice.mp4")
    graph = (
        f"[0:a]volume={bed}[bed];"
        "[1:a]aformat=channel_layouts=stereo[voice];"
        "[bed][voice]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=false[a]"
    )
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-i", str(video), "-i", str(OUT_WAV), "-filter_complex", graph,
         "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", str(SR),
         "-movflags", "+faststart", str(out)],
        check=True,
    )
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description="Frame-accurate voice-over for the ToolForge film, made locally with Pocket TTS.")
    ap.add_argument("--voice", default="jane", help="built-in voice name (default: jane)")
    ap.add_argument("--video", type=Path, default=DEFAULT_VIDEO, help="rendered film to add the voice to")
    ap.add_argument("--max-tempo", type=float, default=1.25, help="never speed a line up more than this")
    ap.add_argument("--bed", type=float, default=0.7, help="level of the film's own sound under the voice, 0 to 1")
    ap.add_argument("--dry-run", action="store_true", help="no model: print a schedule estimated from word counts")
    args = ap.parse_args()

    total, blocks = read_config()
    ffmpeg = find_ffmpeg()
    model = state = None
    if not args.dry_run:
        try:
            from pocket_tts import TTSModel
        except ImportError:
            sys.exit("ERROR: pocket-tts is not installed. Fix: pip install pocket-tts")
        print(f"Loading Pocket TTS and the voice '{args.voice}' (the first run downloads the model)...")
        model = TTSModel.load_model()
        state = model.get_state_for_audio_prompt(args.voice)

    def speak(text: str) -> np.ndarray:
        if args.dry_run:
            return np.full(int(len(spoken(text).split()) * 60 / 170 * SR), 0.1, dtype=np.float32)
        wav = model.generate_audio(state, spoken(text), copy_state=True).detach().cpu().numpy().astype(np.float32).reshape(-1)
        wav = trim(resample_poly(wav, SR, int(model.sample_rate)).astype(np.float32))
        rms = max(float(np.sqrt(np.mean(wav ** 2))), 1e-9)
        return wav * (10 ** (TARGET_RMS_DB / 20) / rms)

    track = np.zeros(total * SPF, dtype=np.float32)
    report = [f"voice: {args.voice}   max tempo: {args.max_tempo}", ""]
    previous_end = -MIN_GAP
    late = 0

    for i, b in enumerate(blocks):
        print(f"  {b['id']} {b['text']}")
        parts = [p for p in re.split(r"(?<=[.!?])\s+", b["text"].strip()) if p]
        gap = np.zeros(SENTENCE_GAP * SPF, dtype=np.float32)
        clips = [speak(p) for p in parts]
        clip = clips[0]
        for extra in clips[1:]:
            clip = np.concatenate([clip, gap, extra])
        start = max(b["start"], previous_end + MIN_GAP)
        limit = blocks[i + 1]["start"] - END_MARGIN if i + 1 < len(blocks) else total - SILENT_TAIL
        room = max(limit - start, 1) * SPF
        factor = min(max(clip.size / room, 1.0), args.max_tempo)
        sped = fade(tempo(ffmpeg, clip, factor))
        end = start + int(np.ceil(sped.size / SPF))
        a0 = start * SPF
        n = min(sped.size, track.size - a0)
        if n > 0:
            track[a0: a0 + n] += sped[:n]
        previous_end = end
        over = end - limit
        status = "ok" if over <= 0 else f"LONG by {over / FPS:.2f} s"
        if start > b["start"]:
            status += f", starts {(start - b['start']) / FPS:.2f} s late"
        if status != "ok":
            late += 1
        report.append(f"{b['id']:<4} f{start:<5} to f{end:<5} {start / FPS:6.2f}s  x{factor:.2f}  {status:<34} {b['text']}")

    peak = float(np.max(np.abs(track)))
    if peak > PEAK_LIMIT:
        track *= PEAK_LIMIT / peak

    OUT_REPORT.parent.mkdir(parents=True, exist_ok=True)
    report += ["", f"{len(blocks)} lines, {late} need a look, last line ends at {previous_end / FPS:.2f} s of {total / FPS:.2f} s"]
    OUT_REPORT.write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n" + "\n".join(report))

    if args.dry_run:
        return
    write_wav(OUT_WAV, track)
    print(f"\nWrote {OUT_WAV}")
    if args.video.exists():
        print(f"Wrote {mix(ffmpeg, args.video.resolve(), args.bed)}")
    else:
        print(f"No video at {args.video}. Fix: run npm run render, or pass --video <path to the film>.")


if __name__ == "__main__":
    main()
