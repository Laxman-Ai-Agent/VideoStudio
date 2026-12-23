"""Channel watermarks (user, 2026-12-02): YouTube + Instagram handles with their icons, small, light grey,
semi-transparent, bottom centre, same place for the whole video. Each channel only its own handles (`CHANNELS`,
keyed by the projects/ folder): The Dark World, Health Decode and Zumba Fitness (Blaze Beats); none for any other project. Health Decode's
light backgrounds get a faint dark pill behind the text (light grey alone disappears on ivory / mint).

16:9: one line 34 px above the bottom edge (captions sit higher, around y 870-900).
9:16: one line at y ~1600, under the captions (~1560) and above the Shorts title / buttons overlay.
Burned in by ffmpeg overlay (libx264 crf 18, audio copied), replacing the final in place.

    tools\\.venv\\Scripts\\python.exe -m pipeline.watermark "projects/Healthdecode/<project>/16x9/output/<title>.mp4"
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

# projects/ folder -> (YouTube, Instagram, pill behind the text)
CHANNELS = {"The Dark World": ("@thedarkworld7221", "the_dark_world_7221", False),
            "Healthdecode": ("@healthdecode7221", "health_decode_telugu", True),
            "Zumba Fitness": ("@blazebeatszumba", "@blazebeats_zumba", True)}  # Blaze Beats handles (user, 2026-11-27)
FONT = Path("C:/Windows/Fonts/seguisb.ttf")
INK = (232, 232, 232, 190)  # light grey, ~75 % opacity
# frame size -> (font px, bottom of the line in px)
LAYOUT = {(1920, 1080): (22, 1080 - 34), (1080, 1920): (30, 1640)}


def channel_of(path: Path) -> str | None:
    """The channel whose watermark this video gets, or None (no watermark)."""
    parts = Path(path).resolve().parts
    return next((c for c in CHANNELS if c in parts), None)


def _youtube(d: ImageDraw.ImageDraw, x: int, y: int, s: int) -> None:
    h = round(s * 0.7)
    top = y + (s - h) // 2
    d.rounded_rectangle((x, top, x + s, top + h), radius=h // 4, fill=INK)
    cx, cy, t = x + s / 2, top + h / 2, h * 0.22
    d.polygon([(cx - t * 0.8, cy - t), (cx - t * 0.8, cy + t), (cx + t, cy)], fill=(0, 0, 0, 0))


def _instagram(d: ImageDraw.ImageDraw, x: int, y: int, s: int) -> None:
    w = max(2, s // 11)
    d.rounded_rectangle((x, y, x + s, y + s), radius=s // 3.4, outline=INK, width=w)
    r = s * 0.22
    d.ellipse((x + s / 2 - r, y + s / 2 - r, x + s / 2 + r, y + s / 2 + r), outline=INK, width=w)
    d.ellipse((x + s * 0.72, y + s * 0.2, x + s * 0.72 + w * 1.3, y + s * 0.2 + w * 1.3), fill=INK)


def overlay(size: tuple[int, int], channel: str) -> Image.Image:
    """Full-frame transparent PNG with the channel's watermark line."""
    YOUTUBE, INSTAGRAM, pill = CHANNELS[channel]
    px, bottom = LAYOUT[size]
    font = ImageFont.truetype(str(FONT), px)
    icon, gap, sep = round(px * 1.1), round(px * 0.4), round(px * 1.6)
    tw = [round(font.getlength(t)) for t in (YOUTUBE, INSTAGRAM)]
    width = 2 * (icon + gap) + sum(tw) + sep
    x, y = (size[0] - width) // 2, bottom - icon
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    if pill:
        pad = round(px * 0.6)
        d.rounded_rectangle((x - pad, y - pad // 2, x + width + pad, bottom + pad // 2), radius=(icon + pad) // 2,
                            fill=(20, 24, 28, 110))
    _youtube(d, x, y, icon)
    d.text((x + icon + gap, y + icon / 2), YOUTUBE, font=font, fill=INK, anchor="lm")
    x2 = x + icon + gap + tw[0] + sep
    _instagram(d, x2, y, icon)
    d.text((x2 + icon + gap, y + icon / 2), INSTAGRAM, font=font, fill=INK, anchor="lm")
    if pill:
        return layer
    # soft dark halo so it stays readable on bright frames without a box
    halo = Image.new("RGBA", size, (0, 0, 0, 0))
    halo.putalpha(layer.getchannel("A").point(lambda a: a // 2).filter(ImageFilter.GaussianBlur(px / 6)))
    return Image.alpha_composite(halo, layer)


def _size(video: Path) -> tuple[int, int]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                          "-of", "csv=p=0", str(video)], capture_output=True, text=True, check=True).stdout
    w, h = out.strip().split(",")[:2]
    return int(w), int(h)


def apply(video: Path) -> None:
    """Burn the channel's watermark into a video, replacing it (a temp file first, so a failure keeps the original)."""
    video = Path(video)
    if not (channel := channel_of(video)):
        raise ValueError(f"no watermark for this project's channel: {video}")
    size = _size(video)
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / "wm.png"
        overlay(size, channel).save(png)
        out = video.with_name(video.stem + ".wm_tmp.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(png), "-filter_complex",
                        "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p", "-c:v", "libx264", "-crf", "16",
                        "-preset", "veryfast", "-c:a", "copy", "-movflags", "+faststart", str(out)], check=True)
    out.replace(video)


if __name__ == "__main__":
    for f in sys.argv[1:]:
        apply(Path(f))
        print("watermarked", f)
