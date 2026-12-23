"""Depth maps for still pictures (2.5D parallax in written sequences).

Depth-Anything-V2-Small (Apache-2.0, ~100 MB in tools/models/huggingface) on CPU, ~1-2 s a picture.
A picture P gets P.parent/depth/<P.stem>.png: grey, near = bright, long side <= 1024 px, foreground edges grown a
little (max filter) and softened, so near objects do not smear the background when the camera moves.
The picture itself is never changed. Render uses a depth map only when its aspect matches the picture.
"""
from __future__ import annotations

from pathlib import Path

MODEL = "depth-anything/Depth-Anything-V2-Small-hf"
LONG = 1024
_pipe = None


def path_of(img: Path) -> Path:
    return img.parent / "depth" / (img.stem + ".png")


def usable(img: Path) -> Path | None:
    """The picture's depth map when it exists and has the picture's aspect (1 %), else None."""
    from PIL import Image
    d = path_of(img)
    if not (img.exists() and d.exists()):
        return None
    with Image.open(img) as a, Image.open(d) as b:
        return d if abs(a.size[0] / a.size[1] - b.size[0] / b.size[1]) < .01 * a.size[0] / a.size[1] else None


def finish(depth, size: tuple[int, int]):
    """Model output (any range) -> 8-bit grey at `size`, near = bright, edges grown + softened."""
    import numpy as np
    from PIL import Image, ImageFilter
    a = np.asarray(depth, dtype="float32")
    lo, hi = np.percentile(a, 1), np.percentile(a, 99)
    g = Image.fromarray((np.clip((a - lo) / max(hi - lo, 1e-6), 0, 1) * 255).astype("uint8"))
    k = max(size) / LONG
    g = g.resize(size, Image.BICUBIC)
    return g.filter(ImageFilter.MaxFilter(5 if k > .6 else 3)).filter(ImageFilter.GaussianBlur(2))


def make(img: Path, force: bool = False) -> Path:
    global _pipe
    from PIL import Image
    out = path_of(img)
    if out.exists() and not force:
        return out
    if _pipe is None:
        from .config import setup_env
        setup_env()
        from transformers import pipeline
        _pipe = pipeline("depth-estimation", model=MODEL, device="cpu")
    with Image.open(img) as im:
        im = im.convert("RGB")
        k = min(1.0, LONG / max(im.size))
        size = (round(im.size[0] * k), round(im.size[1] * k))
        pred = _pipe(im.resize(size, Image.LANCZOS))["predicted_depth"]
    out.parent.mkdir(exist_ok=True)
    finish(pred.squeeze().numpy(), size).save(out)
    return out


def copy_for(img: Path, build_dir: Path, name: str) -> str:
    """Copy the picture's usable depth map into a scene build as `name`; "" when there is none."""
    import shutil
    d = usable(img)
    if not d:
        return ""
    shutil.copy2(d, build_dir / name)
    return name


def key(imgs: list[Path]) -> str:
    """Cache-key part: a depth map made or changed later re-renders the scenes that show the picture."""
    from .assets import file_hash
    return ":".join(file_hash(d) if (d := path_of(f)).exists() else "-" for f in imgs)


def ensure(plan, root: Path, templates: Path, maker=None) -> int:
    """Before a render: make the missing depth maps of every picture shown by a written scene whose code calls
    WKDepth (CPU, ~1-2 s a picture). Returns how many were made."""
    from . import grade
    maker = maker or make
    n = 0
    for s in plan.scenes:
        p = s.params or {}
        html = templates / str(p.get("code")) / "index.html" if p.get("code") else None
        kit = templates / str(p.get("kit")) if p.get("kit") else None
        code = (html.read_text("utf-8") if html and html.exists() else "") + "".join(
            f.read_text("utf-8") for f in (kit.glob("*.js") if kit and kit.is_dir() else []))
        if "WKDepth" not in code:
            continue
        for f in p.get("images", []):
            img = root / f
            if f and img.suffix.lower() not in grade.VIDEO and img.exists() and not path_of(img).exists():  # clips have their own depth
                maker(img)
                n += 1
    return n
