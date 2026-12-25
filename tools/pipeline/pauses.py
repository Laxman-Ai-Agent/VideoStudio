"""Documentary pauses (user 2026-12-03): 2-5 s of silence in the narration at a new topic / heading, the
picture holds, the music rises, then the voice goes on. Not every sentence.

The voice-only audio is kept as input/audio_nopause.mp3; audio.mp3 (both copies) becomes the paused one.
work/pauses.json = {"pauses": [[at, len], ...]} with `at` in the ORIGINAL (no-pause) time. Every word in
whisper/transcript.json and every scene boundary in scenes.json (when it exists) moves by the pauses before it.
Re-applying starts again from audio_nopause.mp3, so it can be run any number of times.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path

END = (".", "?", "!", "।", "...")
MIN_LEN, MAX_LEN = 2.0, 5.0


def shift(t: float, pauses: list[tuple[float, float]]) -> float:
    """Original time -> paused time (a pause at `at` pushes everything from `at` on)."""
    return t + sum(n for at, n in pauses if at <= t + 1e-6)


def unshift(t: float, pauses: list[tuple[float, float]]) -> float:
    """Paused time -> original time (inverse of shift for times outside the silences)."""
    for at, n in sorted(pauses, reverse=True):
        if t >= shift(at, [p for p in pauses if p[0] < at]) + n - 1e-6:
            t -= n
    return t


def windows(pauses: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """The silent stretches in paused time (for the music swell)."""
    out = []
    for at, n in sorted(pauses):
        a = shift(at, [p for p in pauses if p[0] < at])
        out.append((round(a, 3), round(a + n, 3)))
    return out


def snap(t: float, words: list[dict]) -> float:
    """Middle of the word gap nearest to t (never inside a word); a sentence end within 1.2 s wins over a nearer gap."""
    gaps = [((a["end"] + b["start"]) / 2, a["text"].rstrip().endswith(END)) for a, b in zip(words, words[1:])]
    ends = [g for g, end in gaps if end and abs(g - t) <= 1.2]
    return min(ends or [g for g, _ in gaps], key=lambda g: abs(g - t)) if gaps else t


def settle(audio: Path, t: float, reach: float = 0.35) -> float:
    """Word times are off by up to 0.1 s: move the pause to the middle of the longest real silence around t."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-ss", str(max(0, t - reach)), "-t", str(2 * reach), "-i", str(audio),
                        "-af", "silencedetect=-36dB:d=0.06", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    x = [float(v) + max(0, t - reach) for v in re.findall(r"silence_(?:start|end): ([-\d.]+)", r)]
    quiet = list(zip(x[::2], x[1::2]))
    return round(sum(max(quiet, key=lambda q: q[1] - q[0])) / 2, 3) if quiet else t


def suggest(words: list[dict], every: float = 45.0, length: float = 3.0) -> list[tuple[float, float]]:
    """A pause after the sentence end nearest each `every` seconds (not in the first / last 10 s)."""
    if not words:
        return []
    ends = [((a["end"] + b["start"]) / 2) for a, b in zip(words, words[1:]) if a["text"].rstrip().endswith(END)]
    total, out, t = words[-1]["end"], [], every
    while t < total - 10:
        cands = [e for e in ends if 10 <= e <= total - 10 and abs(e - t) < every / 2 and all(abs(e - p) > 15 for p, _ in out)]
        if cands:
            out.append((round(min(cands, key=lambda e: abs(e - t)), 3), length))
        t += every
    return out


def render_audio(src: Path, dst: Path, pauses: list[tuple[float, float]]) -> None:
    """src with silence inserted (mp3 192k)."""
    cuts, parts, labels = sorted(pauses), [], []
    edges = [0.0] + [at for at, _ in cuts] + [None]
    fmt = "aformat=sample_rates=44100:channel_layouts=stereo"
    for i in range(len(edges) - 1):
        a, b = edges[i], edges[i + 1]
        trim = f"atrim=start={a}" + (f":end={b}" if b is not None else "")
        parts.append(f"[0:a]{trim},asetpts=PTS-STARTPTS,{fmt}[s{i}]")
        labels.append(f"[s{i}]")
        if i < len(cuts):
            parts.append(f"anullsrc=r=44100:cl=stereo,atrim=0:{cuts[i][1]},{fmt}[z{i}]")
            labels.append(f"[z{i}]")
    parts.append("".join(labels) + f"concat=n={len(labels)}:v=0:a=1[o]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-filter_complex", ";".join(parts), "-map", "[o]",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(dst)], check=True)


def keep_transcript(fmt_dir: Path) -> None:
    """The audio changed but the words are already shifted: mark transcribe / align done, so no Whisper re-run."""
    from pipeline.project import run_stage
    from pipeline.transcribe import MODEL
    w, script = fmt_dir / "work", fmt_dir / "input" / "script.txt"
    if not (w / "whisper.json").exists() or not (w / "transcript.json").exists():
        return
    run_stage(fmt_dir, "transcribe", [fmt_dir / "input" / "audio.mp3"], [w / "whisper.json"], lambda: None, extra=MODEL)
    run_stage(fmt_dir, "align", [w / "whisper.json"] + ([script] if script.exists() else []),
              [w / "transcript.json"], lambda: None)


def apply(fmt_dir: Path, pauses: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Paused audio + shifted words / scenes for one format folder. Returns the pauses used."""
    pauses = sorted((round(at, 3), min(MAX_LEN, max(MIN_LEN, n))) for at, n in pauses)
    inp, w = fmt_dir / "input", fmt_dir / "work"
    keep = inp / "audio_nopause.mp3"
    if not keep.exists():
        shutil.copy2(inp / "audio.mp3" if (inp / "audio.mp3").exists() else fmt_dir / "audio.mp3", keep)
    old = json.loads((w / "pauses.json").read_text("utf-8"))["pauses"] if (w / "pauses.json").exists() else []
    render_audio(keep, inp / "audio.mp3", pauses)
    shutil.copy2(inp / "audio.mp3", fmt_dir / "audio.mp3")
    added = sum(n for _, n in pauses) - sum(n for _, n in old)

    for f in ("whisper.json", "transcript.json"):
        if (w / f).exists():
            t = json.loads((w / f).read_text("utf-8"))
            for wd in t["words"]:
                s, e = unshift(wd["start"], old), unshift(wd["end"], old)
                wd["start"], wd["end"] = round(shift(s, pauses), 3), round(shift(e, pauses), 3)
            t["duration"] = round(t["duration"] + added, 3)
            (w / f).write_text(json.dumps(t, ensure_ascii=False, indent=1), "utf-8")
    sj = w / "scenes.json"
    if sj.exists():
        plan = json.loads(sj.read_text("utf-8"))
        for s in plan["scenes"]:
            a, b = unshift(s["start"], old), unshift(s["end"], old)
            s["start"], s["end"] = round(shift(a, pauses), 3), round(shift(b, pauses), 3)
        if plan["scenes"]:
            plan["scenes"][0]["start"] = 0.0
        sj.write_text(json.dumps(plan, ensure_ascii=False, indent=1), "utf-8")
    (w / "pauses.json").write_text(json.dumps({"pauses": pauses, "windows": windows(pauses)}, indent=1), "utf-8")
    keep_transcript(fmt_dir)
    return pauses
