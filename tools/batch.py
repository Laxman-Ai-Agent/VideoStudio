r"""Batch steps that every new video repeated as a per-project script (setup_*, make_transcript, finish_channel).

  python tools/batch.py setup "Healthdecode" "input=32__07-DEC-2026__Typhoid=32 Typhoid Fever" ["input - 2=..."]
        [--speed 1.15] [--preset pro_bass] [--desktop DIR]
      Desktop/<src>/<16x9|9x16>/ audio (wav/mp3/m4a, merged in name order) + *.txt script are MOVED (md5 checked)
      into projects/<channel>/<name>/<fmt>/input/; voice chain -> <fmt>/audio.mp3; input/gemini.json {} ; project.md.
  python tools/batch.py transcript "<project>/<fmt>"
      <fmt>/input/gemini_corrected.json (align_mms output) -> work/{whisper,transcript}.json, stages marked done.
  python tools/batch.py pauses "<project>/<fmt>" [--auto 45] [--at 61.2:3 128.4:4]
      Documentary pauses (pipeline/pauses.py): silence at topic changes, words + scenes shifted, music swells there.
      --auto N = after the sentence end nearest every N s; --at = original times (snapped to a word gap) : length.
  python tools/batch.py finish "<project>" ["<project>" ...]
      Final videos renamed to metadata.json's title; <Channel>_Channel/{16X9,9X16} copies + README.txt paths;
      no thumbnail yet -> tools/thumb_auto.py options + a default one (the user's own image replaces it via thumb.py).
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
DESKTOP = Path(os.environ.get("VIDEOSTUDIO_DESKTOP", r"C:\Users\dprwe\OneDrive\Desktop"))
AUDIO = (".wav", ".mp3", ".m4a", ".flac")
FMTS = (("16x9", "16X9", "LONG VIDEO (16:9)"), ("9x16", "9X16", "SHORT VIDEO (9:16)"))
CHANNEL_DIR = {"Healthdecode": "Health_Decode_Channel", "The Dark World": "Dark_World_Channel",
               "Dark Room": "Dark_Room_Channel", "The Human Files": "Human_Files_Channel",
               "Blind Spot": "Blind_Spot_Channel", "Behind The Names": "Behind_The_Names_Channel"}


def md5(f: Path) -> str:
    return hashlib.md5(f.read_bytes()).hexdigest()


def duration(f: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                         capture_output=True, text=True).stdout.strip()
    return float(out) if out else 0.0


def setup(channel: str, jobs: list[str], speed: float, preset: str, desktop: Path, projects: Path) -> list[Path]:
    import voice
    made = []
    for job in jobs:
        src, name, label = (job.split("=") + ["", ""])[:3]
        P = projects / channel / name
        today = datetime.date.today().strftime("%d %b %Y")
        log = [f"# {label or name}", "", f"Created: {today}", f"Channel: {channel}", "",
               "## Moved originals (md5 checked before and after)"]
        for fmt, _, _ in FMTS:
            s = desktop / src / fmt
            if not s.is_dir():
                continue
            I, C = P / fmt / "input", P / fmt / "converted"
            I.mkdir(parents=True, exist_ok=True)
            C.mkdir(exist_ok=True)
            moved = []
            clips = sorted(f for f in s.iterdir() if f.suffix.lower() in AUDIO)
            for i, f in enumerate(clips, 1):
                h, dst = md5(f), I / (f"original_audio_{i:02d}{f.suffix}" if len(clips) > 1 else f"original_audio{f.suffix}")
                shutil.move(str(f), dst)
                if md5(dst) != h:
                    raise SystemExit(f"md5 changed while moving {f}")
                moved.append(dst)
                log.append(f"- {f} -> {dst.relative_to(ROOT) if dst.is_relative_to(ROOT) else dst} ({h})")
            for f in sorted(s.glob("*.txt")):
                shutil.move(str(f), I / "script.txt")
                log.append(f"- {f} -> {fmt}/input/script.txt")
            (I / "gemini.json").write_text("{}", "utf-8")
            if not moved:
                log.append(f"- {fmt}: no audio found in {s}")
                continue
            merged = C / "merged.wav"
            if len(moved) > 1:
                lst = C / "concat.txt"
                lst.write_text("".join(f"file '{m.as_posix()}'\n" for m in moved), "utf-8")
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
                                "-ar", "44100", "-ac", "1", str(merged)], check=True)
                lst.unlink()
                log.append(f"- {fmt}: merged {', '.join(m.name for m in moved)} in that order")
            else:
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(moved[0]), str(merged)], check=True)
            out = voice.convert(merged, speed, preset)
            fin = C / f"audio_{speed:.2f}x.mp3"
            shutil.move(str(out), fin)
            merged.unlink()
            shutil.copy2(fin, P / fmt / "audio.mp3")
            shutil.copy2(fin, I / "audio.mp3")
            log.append(f"- {fmt}/audio.mp3: {duration(fin):.1f} s ({preset}, {speed}x)")
        (P / "project.md").write_text("\n".join(log) + "\n", "utf-8")
        print("\n".join(log))
        made.append(P)
    return made


def transcript(fmt_dir: Path) -> int:
    from pipeline.project import run_stage
    from pipeline.transcribe import MODEL
    audio = fmt_dir / "input" / "audio.mp3"
    if not audio.exists():  # pipeline reads input/audio.mp3; the format root keeps the user's copy
        shutil.copy2(fmt_dir / "audio.mp3", audio)
    g = json.loads((fmt_dir / "input" / "gemini_corrected.json").read_text("utf-8"))
    words = [{"text": w["word"], "start": w["start"], "end": w["end"], "probability": None, "matched": None}
             for s in g["scenes"] for w in s["words"]]
    lang = "te" if any("\u0c00" <= c <= "\u0c7f" for w in words for c in w["text"]) else "en"  # Deep Think is English
    tr = {"schema_version": 1, "language": lang, "duration": round(duration(audio), 3), "source": "script_aligned",
          "model": "align_mms on input/gemini_corrected.json (no Whisper)", "words": words}
    w = fmt_dir / "work"
    w.mkdir(exist_ok=True)
    for f in ("whisper.json", "transcript.json"):
        (w / f).write_text(json.dumps(tr, ensure_ascii=False, indent=1), "utf-8")
    run_stage(fmt_dir, "transcribe", [audio], [w / "whisper.json"], lambda: None, extra=MODEL)
    run_stage(fmt_dir, "align", [w / "whisper.json"] + [f for f in [fmt_dir / "input" / "script.txt"] if f.exists()],
              [w / "transcript.json"], lambda: None)
    print(fmt_dir.name, len(words), "words", tr["duration"], "s")
    return len(words)


def add_pauses(fmt_dir: Path, every: float = 0, at: list[str] = ()) -> list:
    from pipeline import pauses
    w = fmt_dir / "work"
    t = json.loads((w / "transcript.json").read_text("utf-8"))
    old = json.loads((w / "pauses.json").read_text("utf-8"))["pauses"] if (w / "pauses.json").exists() else []
    words = [{**x, "start": pauses.unshift(x["start"], old), "end": pauses.unshift(x["end"], old)}
             for x in t["words"]]  # pick points on the original (no-pause) timeline
    want = pauses.suggest(words, every) if every else []
    want += [(pauses.snap(float(s.split(":")[0]), words), float(s.split(":")[1]) if ":" in s else 3.0) for s in at]
    if not want:
        raise SystemExit("give --auto N or --at TIME:LEN")
    clean = next(f for f in (fmt_dir / "input/audio_nopause.mp3", fmt_dir / "input/audio.mp3", fmt_dir / "audio.mp3") if f.exists())
    want = [(pauses.settle(clean, p), n) for p, n in want]
    used = pauses.apply(fmt_dir, want)
    print(f"{len(used)} pause(s): " + ", ".join(f"{p:.1f}s+{n:.0f}" for p, n in used) + f" -> {w / 'pauses.json'}")
    return used


def title_file(title: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r'[<>:"/\\|?*]', "", title)).strip() + ".mp4"


def finish(project: Path, auto_thumb: bool = True) -> Path:
    chan = CHANNEL_DIR.get(project.parent.name, project.parent.name.replace(" ", "_") + "_Channel")
    dw, lines = chan in ("Dark_World_Channel", "Dark_Room_Channel", "Human_Files_Channel", "Blind_Spot_Channel", "Behind_The_Names_Channel"), []
    for fmt, up, label in FMTS:
        O = project / fmt / "output"
        if not (O / "metadata.json").exists():
            continue
        meta = json.loads((O / "metadata.json").read_text("utf-8"))
        dst = O / title_file(meta["title"])
        vids = [v for v in O.glob("*.mp4") if not v.name.startswith("preview") and not v.name.endswith(".bak.mp4")]  # .bak = append.py's copy without the end card
        fin = [v for v in vids if v.name.startswith("final")] or ([dst] if dst.exists() else vids)
        if not fin:
            raise SystemExit(f"no final video in {O}")
        if fin[0] != dst:
            fin[0].replace(dst)  # a re-rendered final overwrites the older title-named one
        C = project / chan / up
        if project.parent.name not in CHANNEL_DIR:  # Dark World, Health Decode: no second copies of output/ (user, 2026-12-16)
            C.mkdir(parents=True, exist_ok=True)
            for f in ("description.txt", "youtube-long-description.txt", "youtube-short-description.txt", "metadata.json", "script.txt"):
                if (O / f).exists():
                    shutil.copy2(O / f, C / f)
        thumb = next(iter(sorted(O.glob("*.jpg"))), None)
        if not thumb and auto_thumb and meta.get("thumbnail_text"):  # options + a default; the user's own replaces it
            import thumb_auto
            try:
                thumb_auto.make(project / fmt)
            except (SystemExit, Exception) as e:  # noqa: BLE001 - a thumbnail never blocks the finish
                print(f"  thumbnail options skipped: {e}")
            thumb = next(iter(sorted(O.glob("*.jpg"))), None)
        lines += [label, f"Video: {dst}", f"Script: {O / 'script.txt'}",
                  f"Thumbnail: {thumb or O / 'thumbnail.jpg'}" + ("" if thumb else "  (pending)")]
        if not dw:  # Dark World README: only video, script, thumbnail (user rule)
            name = "youtube-long-description.txt" if fmt == "16x9" else "youtube-short-description.txt"
            lines.insert(len(lines) - 2, f"Title, description, tags: {O / name}")
        lines.append("")
    readme = project / chan / "README.txt"
    readme.parent.mkdir(parents=True, exist_ok=True)
    readme.write_text("\n".join(lines), "utf-8")
    print(readme)
    return readme


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("setup")
    s.add_argument("channel")
    s.add_argument("jobs", nargs="+", help='"<desktop folder>=<NN__DD-MON-YYYY__Topic>=<label>"')
    s.add_argument("--speed", type=float, default=1.15)
    s.add_argument("--preset", default="pro_bass")
    s.add_argument("--desktop", type=Path, default=DESKTOP)
    sub.add_parser("transcript").add_argument("fmt_dir", type=Path)
    sub.add_parser("finish").add_argument("projects", type=Path, nargs="+")
    z = sub.add_parser("pauses")
    z.add_argument("fmt_dir", type=Path)
    z.add_argument("--auto", type=float, default=0)
    z.add_argument("--at", nargs="*", default=[])
    a = ap.parse_args(argv)
    if a.cmd == "setup":
        setup(a.channel, a.jobs, a.speed, a.preset, a.desktop, ROOT / "projects")
    elif a.cmd == "transcript":
        transcript(a.fmt_dir)
    elif a.cmd == "pauses":
        add_pauses(a.fmt_dir, a.auto, a.at)
    else:
        for p in a.projects:
            finish(p)
    return 0


if __name__ == "__main__":
    sys.path.insert(0, str(TOOLS))
    sys.exit(main(sys.argv[1:]))
