r"""Put the Zumba end card on the end of a finished video (Zumba Fitness only).

    tools\.venv\Scripts\python.exe tools\append.py "<video.mp4>" 16x9 [zumba_endcard]

Tries the concat demuxer with stream copy (no quality lost, seconds); re-encodes only if the clip and the
video do not match. The original is replaced once the new file checks out, and a .bak is kept beside it
until the next run. Default card: tools/templates/zumba_outro (build.py there makes it); zumba_endcard = the old one.
"""
import json
import subprocess
import sys
from pathlib import Path

from pipeline.assemble import AAC

CARD = Path(__file__).resolve().parent / "templates/zumba_outro"


def probe(f: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(f)],
                         capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stdout
    d = json.loads(out)
    v = next(s for s in d["streams"] if s["codec_type"] == "video")
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), {})
    return {"dur": float(d["format"]["duration"]), "w": v["width"], "h": v["height"], "fps": v["r_frame_rate"],
            "pix": v.get("pix_fmt"), "vcodec": v["codec_name"], "acodec": a.get("codec_name"),
            "rate": a.get("sample_rate"), "ch": a.get("channels")}


def append(video: Path, fmt: str, card: str = CARD.name) -> Path:
    end = CARD.with_name(card) / f"end_{fmt}.mp4"
    if not end.exists():
        raise SystemExit(f"no end card: {end} (run templates/{card}/build.py)")
    a, b = probe(video), probe(end)
    out = video.with_name(video.stem + "_end.mp4")
    same = all(a[k] == b[k] for k in ("w", "h", "fps", "pix", "vcodec", "acodec", "rate", "ch"))
    if same:
        lst = video.with_suffix(".concat.txt")
        lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in (video, end)), "utf-8")
        r = subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        lst.unlink(missing_ok=True)
        if r.returncode:
            same = False
    if not same:  # differing streams: one re-encode of both parts
        subprocess.run(["ffmpeg", "-y", "-i", str(video), "-i", str(end), "-filter_complex",
                        f"[0:v]scale={a['w']}:{a['h']},fps=30,format=yuv420p[v0];[1:v]scale={a['w']}:{a['h']},fps=30,format=yuv420p[v1];"
                        "[0:a]aresample=48000[a0];[1:a]aresample=48000[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]",
                        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
                        *AAC, "-movflags", "+faststart", str(out)], check=True, capture_output=True)
    got, want = probe(out)["dur"], a["dur"] + b["dur"]
    if abs(got - want) > 1.0:
        raise SystemExit(f"appended file is {got:.1f} s, expected about {want:.1f} s - left as {out}")
    bak = video.with_suffix(".bak.mp4")
    bak.unlink(missing_ok=True)
    video.rename(bak)
    out.rename(video)
    print(f"{video.name}: {a['dur']:.1f} s + {b['dur']:.1f} s card = {got:.1f} s ({'copied' if same else 're-encoded'})")
    return video


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        raise SystemExit(__doc__)
    append(Path(sys.argv[1]), *sys.argv[2:])
