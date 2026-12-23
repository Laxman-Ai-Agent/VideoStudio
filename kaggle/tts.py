r"""kaggle\tts.cmd <script folder> [<script folder> ...] [--voice Frank] : English narration on Kaggle T4 (VibeVoice-Realtime-0.5B).
Reads 16x9/script.txt and 9x16/short.txt of every folder, speaks them in ~900 character pieces (each checked with Whisper,
best take kept), then writes next to each script: <voice>/01.wav (lossless, for voice.py preset "english"),
<voice>/report.json (wrong words per piece) and script.mp3 / short.mp3. An existing mp3 is never overwritten."""
import argparse
import json
import re
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np

from run import USER, WORK, kg, wait

HERE, KERNEL = Path(__file__).resolve().parent, f"{USER}/videostudio-tts"
SHA = "16fb2cb1217c9934a886e1948ffb06120caa2df5"  # microsoft/VibeVoice, 2026-12-23
SCRIPTS = ("16x9/script.txt", "9x16/short.txt")
SR, GAP, MAX_PAUSE, SPEECH_DB = 24000, 0.6, 0.8, -23.0  # seconds, seconds, seconds, dBFS RMS of the spoken parts


def pieces(text: str, limit: int = 900) -> list[str]:
    """Whole paragraphs packed up to the limit; the last piece is never a short leftover (the model is unsure on those)."""
    out: list[str] = []
    for p in (re.sub(r"\s+", " ", x).strip() for x in re.split(r"\n\s*\n", text.replace("\u2019", "'"))):
        if p and out and len(out[-1]) + len(p) < limit:
            out[-1] += "\n" + p
        elif p:
            out.append(p)
    if len(out) > 1 and len(out[-1]) < 200:
        last = out.pop()
        out[-1] += "\n" + last
    return out


def tidy(x: np.ndarray) -> np.ndarray:
    """Trim both ends, shorten pauses over MAX_PAUSE, bring the spoken parts to SPEECH_DB (peak at most -1 dBFS)."""
    n = SR // 50
    rms = np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1))
    loud = np.flatnonzero(rms > 10 ** (-45 / 20))
    if not len(loud):
        raise ValueError("silent audio")
    keep = np.zeros(len(rms), bool)
    keep[max(0, loud[0] - 3): loud[-1] + 6] = True
    half = int(MAX_PAUSE * SR / n / 2)
    for a, b in zip(loud, loud[1:]):
        if b - a > 2 * half:
            keep[a + half: b - half] = False
    y = x[: len(rms) * n].reshape(-1, n)[keep].ravel()
    gain = 10 ** (SPEECH_DB / 20) / np.sqrt((rms[loud] ** 2).mean())
    return y * min(gain, 10 ** (-1 / 20) / np.abs(y).max())


def read(p: Path) -> np.ndarray:
    with wave.open(str(p), "rb") as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 1, 2), p
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype("float32") / 32768


def write(p: Path, x: np.ndarray) -> None:
    with wave.open(str(p), "wb") as w:
        w.setparams((1, 2, SR, 0, "NONE", ""))
        w.writeframes((x * 32767).astype("<i2").tobytes())


def long(p: Path) -> Path:  # the Telugu folder names pass 260 characters
    return Path("\\\\?\\" + str(p.resolve())) if sys.platform == "win32" and not str(p).startswith("\\\\?\\") else p


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("folders", nargs="+", type=Path)
    ap.add_argument("--voice", default="Frank", choices=["Carter", "Davis", "Frank", "Mike", "Emma", "Grace", "Samuel"])
    a = ap.parse_args()
    jobs, chunks = {}, {}
    for i, d in enumerate(long(f) for f in a.folders):
        for s in SCRIPTS:
            src = d / Path(s)
            if not src.exists() or src.with_suffix(".mp3").exists():
                print(f"  skip {d.name[:30]} {s}: {'mp3 already there' if src.exists() else 'no script'}")
                continue
            key = f"j{i}_{src.stem}"
            jobs[key] = src
            chunks |= {f"{key}_{n:02d}": t for n, t in enumerate(pieces(src.read_text("utf-8")), 1)}
    if not jobs:
        return 0
    voice = ("in" if a.voice == "Samuel" else "en") + f"-{a.voice}_" + ("woman" if a.voice in ("Emma", "Grace") else "man")
    k, out = WORK / "tts-kernel", WORK / "tts-out"
    for p in (k, out):
        shutil.rmtree(p, ignore_errors=True)
    shutil.copytree(HERE / "kernels" / "tts", k)
    r = k / "runner.py"
    r.write_text(r.read_text("utf-8").replace("__CONFIG__", json.dumps({"voice": voice, "chunks": chunks})).replace("__SHA__", SHA), "utf-8")
    print(f"  {len(jobs)} scripts, {len(chunks)} pieces, {voice}")
    print("  " + kg("kernels", "push", "-p", str(k)).strip().splitlines()[-1])
    time.sleep(30)  # the status is still the previous run's right after a push
    wait("kernel", ["kernels", "status", KERNEL], ("COMPLETE",), ("ERROR", "CANCEL"))
    return collect(jobs, chunks, out, a.voice)


def collect(jobs: dict[str, Path], chunks: dict[str, str], out: Path, voice: str) -> int:
    for _ in range(4):  # a DNS drop must not lose a finished run
        kg("kernels", "output", KERNEL, "-p", str(out), check=False)
        if all((out / f"{c}.wav").exists() for c in chunks):
            break
        time.sleep(15)
    rep = {}
    for f in out.glob("report_*.json"):
        rep |= json.loads(f.read_text("utf-8"))
    for key, src in jobs.items():
        mine = [c for c in sorted(chunks) if c.startswith(key + "_")]
        parts = []
        for c in mine:
            parts += [tidy(read(out / f"{c}.wav")), np.zeros(int(GAP * SR), "float32")]
        write(out / f"{key}.wav", np.concatenate(parts[:-1]))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(out / f"{key}.wav"), "-b:a", "160k", str(out / f"{key}.mp3")], check=True)
        d = src.parent / voice.lower()
        d.mkdir(exist_ok=True)
        shutil.copyfile(out / f"{key}.wav", d / "01.wav")
        (d / "report.json").write_text(json.dumps({c: rep.get(c) for c in mine}, ensure_ascii=False, indent=1), "utf-8")
        shutil.copyfile(out / f"{key}.mp3", src.with_suffix(".mp3"))
        print(f"  {key}: {sum(map(len, parts[:-1])) / SR:.1f} s, {len(mine)} pieces; words that differ: "
              + str({c[-2:]: rep[c]['diff'] for c in mine if rep.get(c, {}).get('diff')}))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
