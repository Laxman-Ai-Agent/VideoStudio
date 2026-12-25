"""Health Decode ONLY: animated educational-disclaimer intro prepended to every final (user, 2026-12-02).

Long 16:9 (3 s, user): the video's title (part before "|" big, the rest smaller), HEALTH DECODE mark, EDUCATIONAL PURPOSE ONLY and
the full disclaimer paragraph. Shorts 9:16: title, mark, EDUCATIONAL PURPOSE ONLY + "For Health Awareness" only.
Title from `<fmt>/output/metadata.json` (write it BEFORE `run --final`; without it the intro is skipped with a note).
Background = a blurred frame of the video itself (topic relevant). The narration is not touched: it starts after
the intro (silence under the intro; the cross-fade shows the video's first frame held, so picture and voice stay in sync). Rendered once by HyperFrames (template tools/templates/hd_intro), joined by
ffmpeg; a "hd_intro" tag in the file stops a second intro. The watermark is burned in after it (studio.py).

    python -m pipeline.hd_intro <final.mp4>                      prepend to a Health Decode final (in place)
    python -m pipeline.hd_intro --preview <final.mp4> <out.mp4>  480p intro + the video's first 4 s (QC)
"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from .assemble import AAC
from .fonts import font_css
from .render import GSAP, TEMPLATES, hyperframes

CHANNEL_DIR = "Healthdecode"
TAG = "hd_intro"
BADGE = "EDUCATIONAL PURPOSE ONLY"
DISCLAIMER = ("This video is created for general health education and awareness. It is not intended to provide "
              "medical advice, diagnosis, or treatment. For personal health concerns, consult a qualified "
              "healthcare professional.")
# independently configurable per format
CONFIG = {"16x9": {"seconds": 3.0, "note": DISCLAIMER, "subtitle": True},
          "9x16": {"seconds": 1.6, "note": "For Health Awareness", "subtitle": False}}
FONTS = ("Noto Sans Telugu", "Inter")
XFADE = 0.25  # seconds the intro cross-fades into the video (the narration starts when the fade ends)


def applies(video: Path) -> bool:
    return CHANNEL_DIR in Path(video).resolve().parts


def _probe(video: Path, entries: str) -> str:
    return subprocess.run(["ffprobe", "-v", "error", "-show_entries", entries, "-of", "default=nw=1:nk=1", str(video)],
                          capture_output=True, text=True, check=True).stdout


def _video(video: Path) -> tuple[int, int, int]:
    w, h, rate = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                 "stream=width,height,r_frame_rate", "-of", "csv=p=0", str(video)],
                                capture_output=True, text=True, check=True).stdout.strip().split(",")[:3]
    n, _, m = rate.partition("/")
    return int(w), int(h), round(int(n) / int(m or 1))


def has_intro(video: Path) -> bool:
    return TAG in _probe(video, "format_tags=comment")


def split_title(title: str, fmt: str) -> tuple[str, str]:
    """Metadata title -> (main line, smaller line). '#shorts' and hashtags never show."""
    title = re.sub(r"\s*#\w+", "", title).strip()
    main, _, rest = (s.strip() for s in title.partition("|"))
    return main, rest if CONFIG[fmt]["subtitle"] else ""


def title_for(video: Path) -> str:
    meta = Path(video).parent / "metadata.json"
    if not meta.is_file():
        return ""
    m = json.loads(meta.read_text("utf-8"))
    return m.get("title") or (m.get("title_options") or [""])[0]


def render_intro(video: Path, out: Path, title: str, size: tuple[int, int] | None = None) -> float:
    """Render the intro clip for this video (its own size and fps unless `size`); returns its length in seconds."""
    w, h, fps = _video(video)
    fmt = "16x9" if w > h else "9x16"
    w, h = size or (w, h)
    cfg = CONFIG[fmt]
    main, sub = split_title(title, fmt)
    with tempfile.TemporaryDirectory() as tmp:
        b = Path(tmp)
        shutil.copy2(GSAP, b / GSAP.name)
        (b / "fonts.css").write_text(font_css(FONTS, b), "utf-8")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", str(video), "-frames:v", "1",
                        "-vf", f"scale={w}:{h}", str(b / "bg.jpg")], check=True)
        scene = {"w": w, "h": h, "duration": cfg["seconds"], "title": main, "sub": sub, "badge": BADGE, "note": cfg["note"]}
        (b / "scene.js").write_text("window.SCENE = " + json.dumps(scene, ensure_ascii=False) + ";\n", "utf-8")
        html = (TEMPLATES / "hd_intro" / "index.html").read_text("utf-8")
        for k, v in {"{{W}}": w, "{{H}}": h, "{{DUR}}": f"{cfg['seconds']:.4f}"}.items():
            html = html.replace(k, str(v))
        (b / "index.html").write_text(html, "utf-8")
        hyperframes(b, out, fps, final=True)
    return cfg["seconds"]


def shift_times(text: str, seconds: float) -> str:
    """Chapter / pinned-comment timestamps (m:ss) move by the intro length; 0:00 stays the first chapter."""
    def move(m: re.Match) -> str:
        t = int(m[1]) * 60 + int(m[2])
        t = t and t + round(seconds)
        return f"{t // 60}:{t % 60:02d}"
    return re.sub(r"(?<![\d:])(\d{1,2}):([0-5]\d)(?![\d:])", move, text)


def _shift_metadata(video: Path, seconds: float) -> None:
    meta = video.parent / "metadata.json"
    if not meta.is_file():
        return
    m = json.loads(meta.read_text("utf-8"))
    for k in ("description", "pinned_comment"):
        if m.get(k):
            m[k] = shift_times(m[k], seconds)
    meta.write_text(json.dumps(m, ensure_ascii=False, indent=2), "utf-8")
    from .desc_txt import write
    write(video.parent)


def _join(intro: Path, video: Path, out: Path, seconds: float, size: tuple[int, int], end: float | None = None) -> None:
    w, h = size
    cut = ["-t", str(end)] if end else []
    v = f"scale={w}:{h},setsar=1,format=yuv420p"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(intro), *cut, "-i", str(video), "-filter_complex",
                    f"[0:v]{v}[a0];[1:v]{v},tpad=start_duration={XFADE}:start_mode=clone[b0];[a0][b0]xfade=transition=fade:duration={XFADE}:offset={seconds - XFADE}[v];"
                    f"[1:a]adelay={round(seconds * 1000)}:all=1[a]",
                    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast",
                    *AAC, "-metadata", f"comment={TAG}", "-movflags", "+faststart", str(out)],
                   check=True)


def prepend(video: Path) -> bool:
    """Put the intro in front of a Health Decode final (in place). False when skipped."""
    video = Path(video)
    if not applies(video):
        raise ValueError(f"the disclaimer intro is for Health Decode only: {video}")
    if has_intro(video):
        print(f"  intro: already there ({video.name})")
        return False
    title = title_for(video)
    if not title:
        print(f"  intro: SKIPPED, no title in {video.parent / 'metadata.json'}; write it, then "
              f"`python -m pipeline.hd_intro \"{video}\"` (before the watermark: re-run the final instead)")
        return False
    w, h, _ = _video(video)
    with tempfile.TemporaryDirectory() as tmp:
        intro = Path(tmp) / "intro.mp4"
        seconds = render_intro(video, intro, title)
        tmp_out = video.with_name(video.stem + ".intro_tmp.mp4")
        _join(intro, video, tmp_out, seconds, (w, h))
    tmp_out.replace(video)
    _shift_metadata(video, seconds)  # chapters and "1:53 దగ్గర చూడండి" now point 2 s later
    print(f"  intro: {seconds:.1f} s disclaimer intro added ({video.name})")
    return True


def preview(video: Path, out: Path) -> None:
    """480p QC clip: the intro + the first 4 s of the video, the original untouched."""
    w, h, _ = _video(video)
    size = (854, 480) if w > h else (480, 854)
    with tempfile.TemporaryDirectory() as tmp:
        intro = Path(tmp) / "intro.mp4"
        seconds = render_intro(video, intro, title_for(video) or "Title", size)
        _join(intro, video, out, seconds, size, end=4)


if __name__ == "__main__":
    if sys.argv[1] == "--preview":
        preview(Path(sys.argv[2]), Path(sys.argv[3]))
    else:
        prepend(Path(sys.argv[1]))
