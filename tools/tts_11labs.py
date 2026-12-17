r"""ElevenLabs narration over the API (the user's own voice), for script folders that hold 11labs part files.

    tts_11labs.py voices                      -> list the account's voices (pick the clone's id)
    tts_11labs.py say "<script folder>" --voice <id>
        16x9/11labs/long_*.txt -> long_*.mp3, joined to 16x9/script.mp3
        9x16/11labs/short_*.txt -> short_*.mp3, joined to 9x16/short.mp3

The key is read from %ELEVENLABS_API_KEY% or C:\Users\<me>\.elevenlabs\key.txt (never from the repo, never printed).
Existing mp3s are kept; delete one to make it again. The joined file is a plain ffmpeg concat (same encoder, -c copy).
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

import requests

API = "https://api.elevenlabs.io/v1"
MODEL = "eleven_multilingual_v2"
KEY_FILE = Path.home() / ".elevenlabs" / "key.txt"


def key() -> str:
    k = os.environ.get("ELEVENLABS_API_KEY") or (KEY_FILE.read_text(encoding="utf-8").strip() if KEY_FILE.exists() else "")
    if not k:
        sys.exit(f"no API key: set ELEVENLABS_API_KEY or put it in {KEY_FILE}")
    return k


def voices() -> None:
    r = requests.get(f"{API}/voices", headers={"xi-api-key": key()}, timeout=60)
    r.raise_for_status()
    for v in r.json()["voices"]:
        print(f"{v['voice_id']}  {v.get('category',''):<12} {v['name']}")


def speak(text: str, voice: str, out: Path) -> None:
    r = requests.post(f"{API}/text-to-speech/{voice}", headers={"xi-api-key": key()}, timeout=600,
                      params={"output_format": "mp3_44100_128"},
                      json={"text": text, "model_id": MODEL,
                            "voice_settings": {"stability": 0.45, "similarity_boost": 0.85, "style": 0.2,
                                               "use_speaker_boost": True}})
    if not r.ok:
        sys.exit(f"{out.name}: {r.status_code} {r.text[:300]}")
    out.write_bytes(r.content)
    print(f"{out.name}: {len(r.content)//1024} KB")


def join(parts: list[Path], out: Path) -> None:
    lst = out.with_suffix(".parts.txt")
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0",
                    "-i", str(lst), "-c", "copy", str(out)], check=True)
    lst.unlink()
    print(f"{out.name}: {out.stat().st_size//1024} KB")


def say(folder: Path, voice: str) -> None:
    for fmt, stem, joined in (("16x9", "long_", "script.mp3"), ("9x16", "short_", "short.mp3")):
        parts = sorted((folder / fmt / "11labs").glob(f"{stem}*.txt"))
        if not parts:
            continue
        mp3s = []
        for t in parts:
            m = t.with_suffix(".mp3")
            if not m.exists():
                speak(t.read_text(encoding="utf-8").strip(), voice, m)
            mp3s.append(m)
        join(mp3s, folder / fmt / joined)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["voices", "say"])
    ap.add_argument("folder", nargs="?")
    ap.add_argument("--voice")
    a = ap.parse_args()
    if a.cmd == "voices":
        voices()
    else:
        if not a.folder or not a.voice:
            sys.exit("say needs a script folder and --voice <id>")
        say(Path(a.folder), a.voice)
