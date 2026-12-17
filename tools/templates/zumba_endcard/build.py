r"""Build the Zumba Fitness end card once; every Zumba video appends it (never Dark World / Health Decode).

    tools\.venv\Scripts\python.exe tools\templates\zumba_endcard\build.py

Writes, beside this file: card_16x9.png / card_9x16.png (the still) and end_16x9.mp4 / end_9x16.mp4
(4.6 s, slow push in, its own sound: a soft whoosh, a sub impact and a bell, mixed here).
The presenter photo is never retouched - it is placed in a rounded panel, which is the background change
the user asked for. tools/append.py puts the clip on the end of a finished video.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1]))
BLACK, PINK, CYAN, GOLD, WHITE = (10, 9, 16), (255, 45, 136), (64, 224, 255), (255, 196, 76), (255, 253, 250)
FONTS = Path("C:/Windows/Fonts")
BLACKF, BOLD, MED = FONTS / "seguibl.ttf", FONTS / "segoeuib.ttf", FONTS / "segoeui.ttf"
DUR, FPS = 4.6, 30


def font(f: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(f), size)


def glow(size: tuple[int, int], spots: list[tuple[tuple[int, int], int, tuple[int, int, int], float]]) -> Image.Image:
    """Soft coloured light behind everything: (centre, radius, colour, strength)."""
    layer = Image.new("RGB", size, BLACK)
    d = ImageDraw.Draw(layer)
    for (cx, cy), r, col, k in spots:
        for i in range(14, 0, -1):
            a = k * (i / 14) ** 2.4
            rr = r * i / 14
            d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr],
                      fill=tuple(int(BLACK[j] + (col[j] - BLACK[j]) * a) for j in range(3)))
    return layer.filter(ImageFilter.GaussianBlur(size[0] // 26))


def portrait(box: tuple[int, int], radius: int) -> Image.Image:
    """The presenter, cropped to the panel and given rounded corners; face and body untouched."""
    src = Image.open(HERE / "prashanth.webp").convert("RGB")
    w, h = box
    k = max(w / src.width, h / src.height)
    src = src.resize((round(src.width * k), round(src.height * k)), Image.LANCZOS)
    src = src.crop(((src.width - w) // 2, 0, (src.width - w) // 2 + w, h))
    mask = Image.new("L", box, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius, fill=255)
    out = Image.new("RGBA", box)
    out.paste(src, (0, 0), mask)
    return out


def monogram(size: int) -> Image.Image:
    """The BB mark rebuilt as graphics: three sweeping rings and the letters, no screenshot pixels."""
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, (col, start, end, w) in enumerate([(PINK, 130, 330, 10), (CYAN, 150, 350, 7), (GOLD, 205, 300, 5)]):
        pad = s * (0.06 + i * 0.055)
        d.arc([pad, pad, s - pad, s - pad], start, end, fill=col + (255,), width=int(s * w / 260))
    d.ellipse([s * .22, s * .22, s * .78, s * .78], fill=(14, 13, 22, 235))
    f = font(BLACKF, int(s * .34))
    t = "BB"
    box = d.textbbox((0, 0), t, font=f)
    d.text(((s - box[2] + box[0]) / 2, (s - box[3] + box[1]) / 2 - s * .03), t, font=f, fill=WHITE + (255,))
    return img.resize((size, size), Image.LANCZOS)


def card(w: int, h: int) -> Image.Image:
    tall = h > w
    u = min(w, h) / 100
    img = glow((w, h), [((int(w * (.22 if not tall else .5)), int(h * (.5 if not tall else .72))), int(min(w, h) * .62), PINK, .36),
                        ((int(w * (.86 if not tall else .5)), int(h * (.2 if not tall else .18))), int(min(w, h) * .55), CYAN, .28)])
    d = ImageDraw.Draw(img)
    if tall:
        pw, ph = int(w * .66), int(h * .50)
        px, py = (w - pw) // 2, int(h * .44)
        tx, ty, anchor = w // 2, int(h * .13), "ma"
    else:
        pw, ph = int(w * .30), int(h * .80)
        px, py = int(w * .07), (h - ph) // 2
        tx, ty, anchor = int(w * .44), int(h * .27), "la"
    shadow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([px, py, px + pw, py + ph], int(u * 3), fill=(0, 0, 0, 170))
    img.paste(Image.alpha_composite(img.convert("RGBA"), shadow.filter(ImageFilter.GaussianBlur(int(u * 2)))).convert("RGB"), (0, 0))
    p = portrait((pw, ph), int(u * 3))
    img.paste(p, (px, py), p)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([px, py, px + pw, py + ph], int(u * 3), outline=(255, 255, 255, 40), width=max(1, int(u * .25)))

    m = monogram(int(u * (16 if tall else 15)))
    if tall:
        img.paste(m, (tx - m.width // 2, int(h * .035)), m)
    else:
        img.paste(m, (tx, ty - int(u * 17)), m)
    d.text((tx, ty), "BLAZE BEATS", font=font(BLACKF, int(u * (9 if tall else 10))), fill=WHITE, anchor=anchor)
    y = ty + int(u * (11 if tall else 12))
    d.text((tx, y), "ZUMBA  .  FITNESS  .  WELLNESS", font=font(BOLD, int(u * (3.4 if tall else 3.6))),
           fill=CYAN, anchor=anchor, spacing=4)
    y += int(u * 6)
    line = [tx - int(u * 22), y, tx + int(u * 22), y] if tall else [tx, y, tx + int(u * 40), y]
    d.line(line, fill=PINK, width=max(2, int(u * .4)))
    y += int(u * 4)
    d.text((tx, y), "@blazebeats_zumba", font=font(BOLD, int(u * (5.2 if tall else 5.6))), fill=GOLD, anchor=anchor)
    y += int(u * (9 if tall else 10))
    d.text((tx, y), "Follow for more", font=font(MED, int(u * (3.6 if tall else 3.8))), fill=(190, 190, 205), anchor=anchor)
    return img


def sound(out: Path) -> Path:
    """The card's own sound, generated here: a rising whoosh, one soft sub hit and a two-strike bell."""
    from sfx_gen import SR, tone, whoosh
    n = int(DUR * SR)
    mix = np.zeros((n, 2))

    def put(a: np.ndarray, at: float, gain: float) -> None:
        i = int(at * SR)
        k = min(len(a), n - i)
        if k > 0:
            mix[i:i + k] += a[:k] * gain
    put(whoosh(1.0, .6, 220, 1700, 11), 0.0, .45)
    put(tone(1.4, 95, 32, .45, .3, 41), 0.42, .5)
    for o in (0.0, 0.15):
        for i, (f, a, dc) in enumerate([(1568, 1, .5), (3136, .45, .34), (2350, .3, .4)]):
            put(tone(1.8, f, f, dc, .02, 60 + i), 0.5 + o, .34 * a)
    ring = np.zeros((1, 2))
    mix = mix / max(np.abs(mix).max(), 1e-9) * 0.55
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))
    return out


def clip(w: int, h: int, name: str) -> Path:
    png = HERE / f"card_{name}.png"
    card(w, h).save(png)
    wav = sound(HERE / "end_sfx.wav")
    mp4 = HERE / f"end_{name}.mp4"
    zoom = (f"scale={w * 2}:{h * 2},zoompan=z='1.0+0.035*on/{int(DUR * FPS)}':d={int(DUR * FPS)}:"
            f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={w}x{h}:fps={FPS},"
            f"fade=in:0:12,fade=out:{int(DUR * FPS) - 15}:15,format=yuv420p")
    subprocess.run(["ffmpeg", "-y", "-loop", "1", "-i", str(png), "-i", str(wav), "-t", str(DUR),
                    "-vf", zoom, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS),
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-shortest", str(mp4)],
                   check=True, capture_output=True)
    print(f"{mp4.name}  {mp4.stat().st_size // 1024} KB")
    return mp4


if __name__ == "__main__":
    clip(1920, 1080, "16x9")
    clip(1080, 1920, "9x16")
