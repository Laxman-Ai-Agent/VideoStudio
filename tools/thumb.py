"""Channel thumbnails: remove the AI sparkle watermark, frame 3:4 art on black 9:16.

python tools/thumb.py IMAGE "<project>/<16x9|9x16>/output"
Saves "<video title>.jpg" (< 2 MB) there and in the project's *_Channel folder, then syncs the upload sheet.
"""
import io
import json
import os
import sys
from itertools import product
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ASSETS = Path(__file__).parent / "thumb_assets"
# ponytail: fixed sparkle box per source size; a new size needs a new entry + alpha png.
BOXES = {(1493, 2000): ("sparkle_34", 1354, 1858, 96), (1500, 2000): ("sparkle_34", 1360, 1859, 96),
         (2000, 1116): ("sparkle_169", 1876, 992, 86),
         (2000, 1125): ("sparkle_169m", 1889, 1015, 44),
         (896, 1200): ("sparkle_34s", 769, 1071, 57),
         # full-size Gemini downloads: 96 px sparkle, 64 px from both edges
         (1728, 2304): ("sparkle_full", 1568, 2144, 96), (2688, 1512): ("sparkle_full", 2528, 1352, 96)}
# other sparkle sizes / spots seen on the same source size (the best fit wins)
EXTRA = {(1500, 2000): [("sparkle_34m", 1373, 1872, 51), ("sparkle_34b", 1355, 1855, 96)],
         (2000, 1125): [("sparkle_169b", 1873, 998, 86)]}
# the full-size sparkle after a resize to 2000 wide: known spot and strength, rim left to smooth
# (the "w" ones are fainter and sit further in from the corner, seen 2027-01-01)
SCALED = {(2000, 1125): [("sparkle_169s", 1880, 1005, 73), ("sparkle_169w", 1775, 900, 75)],
          (1500, 2000): [("sparkle_34w", 1201, 1701, 99)]}
PAD, MIN_GAIN = 24, 2.0
DEBUG = bool(os.environ.get("THUMB_DEBUG"))


def unblend(img: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """Reverse a semi-transparent white overlay."""
    a = alpha[..., None]
    return np.clip((img - a * 255) / (1 - a), 0, 255)


def edge_score(img: np.ndarray, weight: np.ndarray) -> float:
    gy, gx = np.gradient(img.mean(2))
    return float((np.minimum(np.hypot(gx, gy), 40) * weight).sum() / weight.sum())


def smooth_fill(img: np.ndarray, mask: np.ndarray, steps: int) -> np.ndarray:
    """Harmonic inpaint: masked pixels become the average of their neighbours."""
    out = img.copy()
    out[mask] = img[ndimage.binary_dilation(mask, iterations=2) & ~mask].mean(0)
    for _ in range(steps):
        avg = (np.roll(out, 1, 0) + np.roll(out, -1, 0) + np.roll(out, 1, 1) + np.roll(out, -1, 1)) / 4
        out[mask] = avg[mask]
    return out


def find_layer(region: np.ndarray, bases: list[np.ndarray]) -> tuple:
    """Best (gain, shift, strength, stack count) of one sparkle layer in the region."""
    def edges(base, dy, dx):
        shifted = np.roll(base, (dy, dx), (0, 1))
        w = np.hypot(*np.gradient(shifted))
        return shifted, w, edge_score(region, w)

    def gain(base, dy, dx, k=1.0, twice=1):
        shifted, w, before = edges(base, dy, dx)
        a = np.minimum(1 - (1 - shifted * k) ** twice, 0.9)
        return before - edge_score(unblend(region, a), w), a, w

    where = max(product(range(len(bases)), range(-6, 7), range(-18, 19)),
                key=lambda c: gain(bases[c[0]], c[1], c[2])[0])
    i, dy, dx = where
    # twice=2: two layers exactly on top of each other
    fits = [(*gain(bases[i], dy, dx, k, t), (dx, dy, k, t))
            for k, t in product((0.9, 0.95, 1.0, 1.05, 1.1), (1, 2))]
    return max(fits, key=lambda f: f[0])


def remove_sparkle(region: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """Remove the sparkle (some images carry two) from a padded box.

    One layer is reversed exactly. Stacked layers amplify compression noise when
    reversed, so their area is filled from the surroundings instead.
    """
    small = ndimage.zoom(alpha, 0.93, order=1)  # a layer that survived a resize
    gap = alpha.shape[0] - small.shape[0]
    bases = [np.pad(alpha, PAD), np.pad(small, (PAD + gap // 2, PAD + gap - gap // 2))]
    out, found = region, []
    for _ in range(2):
        gain, a, w, how = find_layer(out, bases)
        if gain < MIN_GAIN:
            break
        if DEBUG:
            print("layer", round(gain, 1), how)
        out = unblend(out, a)
        found.append((a, w, how[3]))
    if not found:
        return region
    if len(found) > 1 or found[0][2] > 1:
        mask = np.logical_or.reduce([a > 0.02 for a, _, _ in found])
        return smooth_fill(region, ndimage.binary_dilation(mask, iterations=3), 4000)
    # the anti-aliased rim never reverses exactly: smooth just those pixels
    ring = ndimage.binary_dilation(found[0][1] > 0.03)
    return np.where(ring[..., None], ndimage.median_filter(out, size=(5, 5, 1)), out)


def make_alpha(src: Path, box: tuple | None = None) -> None:
    """Rebuild an alpha template from an image whose area behind the sparkle is smooth."""
    img = np.asarray(Image.open(src).convert("RGB"), float)
    name, x, y, n = box or BOXES[img.shape[1::-1]]
    obs = img[y:y + n, x:x + n]
    inner = np.zeros(obs.shape[:2], bool)
    inner[2:-2, 2:-2] = True
    bg = smooth_fill(obs, inner, 6000)
    alpha = np.clip(((obs - bg) / (255 - bg)).mean(2), 0, 0.9)
    alpha[alpha < 0.04] = 0
    ASSETS.mkdir(exist_ok=True)
    Image.fromarray(np.round(alpha * 255).astype(np.uint8)).save(ASSETS / f"{name}.png")


def unblend_exact(img: np.ndarray, spot: tuple, rim: bool = False) -> bool:
    """Reverse a sparkle whose template, place and strength are known, if it is there."""
    name, x, y, n = spot
    alpha = np.asarray(Image.open(ASSETS / f"{name}.png"), float) / 255
    box = slice(y, y + n), slice(x, x + n)
    plain, weight = unblend(img[box], alpha), np.hypot(*np.gradient(alpha))
    if edge_score(img[box], weight) - edge_score(plain, weight) < MIN_GAIN:
        return False
    if rim:  # a resized sparkle leaves a hairline outline
        if name.endswith("w"):  # over fine detail: refill only the thin line from both sides
            wide = slice(y - 4, y + n + 4), slice(x - 4, x + n + 4)
            img[box] = plain
            img[wide] = smooth_fill(img[wide], np.pad(weight > 0.03, 4), 300)
            return True
        ring = ndimage.binary_dilation(weight > 0.02)
        plain = np.where(ring[..., None], ndimage.median_filter(plain, size=(5, 5, 1)), plain)
    img[box] = plain
    return True


def clean(src: Path) -> Image.Image:
    img = np.array(Image.open(src).convert("RGB"), float)
    size = img.shape[1::-1]
    band = (size[1] - size[0] * 4 // 3) // 2
    if size[0] * 16 == size[1] * 9 and img[:band].max() < 40:  # 3:4 art already on black 9:16
        img[:band], img[size[1] - band:] = 0, 0  # the sparkle sits in the black band
    elif BOXES.get(size, ("",))[0] == "sparkle_full":  # never resized: exact spot and strength, no search
        unblend_exact(img, BOXES[size])
    elif any(unblend_exact(img, spot, rim=True) for spot in SCALED.get(size, [])):
        pass
    else:
        if size not in BOXES:
            sys.exit(f"unknown thumbnail size {size}: add its watermark box to BOXES")
        fits = []
        for name, x, y, n in [BOXES[size], *EXTRA.get(size, [])]:
            alpha = np.asarray(Image.open(ASSETS / f"{name}.png"), float) / 255
            box = slice(y - PAD, y + n + PAD), slice(x - PAD, x + n + PAD)
            fits.append((find_layer(img[box], [np.pad(alpha, PAD)])[0], box, alpha))
        _, box, alpha = max(fits, key=lambda f: f[0])
        img[box] = remove_sparkle(img[box], alpha)
    out = Image.fromarray(np.round(img).astype(np.uint8))
    if size[1] > size[0]:  # 3:4 art, centred on black 1080x1920
        art = out.resize((1080, round(size[1] * 1080 / size[0])), Image.LANCZOS)
        out = Image.new("RGB", (1080, 1920))
        out.paste(art, (0, (1920 - art.height) // 2))
    return out


def save(img: Image.Image, out_dir: Path) -> list[Path]:
    # the titled video names the thumbnail; "final_16x9.mp4" sorts before Telugu titles
    video = min(out_dir.glob("*.mp4"), key=lambda f: (f.name.startswith(("final_", "preview_")), f.name))
    stem, meta = video.stem, out_dir / "metadata.json"
    if stem.startswith(("final_", "preview_")) and meta.exists():  # video not renamed yet
        from batch import title_file
        stem = Path(title_file(json.loads(meta.read_text("utf-8"))["title"])).stem
    fmt, project = out_dir.parent.name.upper(), out_dir.parents[1]
    for quality in (95, 90, 80, 70):
        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=quality)
        if buf.tell() < 2_000_000:
            break
    dirs = [out_dir, *project.glob(f"*_Channel/{fmt}")]
    paths = [d / f"{stem}.jpg" for d in dirs]
    for p in paths:
        p.write_bytes(buf.getvalue())
    return paths


if __name__ == "__main__":
    for path in save(clean(Path(sys.argv[1])), Path(sys.argv[2]).resolve()):
        print(ascii(str(path)), path.stat().st_size)
    sys.path.insert(0, str(Path(__file__).parent))
    from pipeline.upload_sheet import sync_safe
    sync_safe()  # the sheet's thumbnail cells point at the new JPG (was a manual `studio.cmd sheet`)
