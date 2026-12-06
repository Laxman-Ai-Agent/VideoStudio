"""Depth maps for the stills of a video (2.5D parallax): python tools/depth.py <project>/<16x9|9x16> | IMAGE ... [--force]
A folder: every picture in work/scenes.json params.images. Writes <picture folder>/depth/<name>.png; pictures unchanged."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pipeline import depth  # noqa: E402
from pipeline.config import ROOT  # noqa: E402

IMG = (".png", ".jpg", ".jpeg", ".webp")


def pictures(arg: Path) -> list[Path]:
    if arg.is_file():
        return [arg]
    scenes = json.loads((arg / "work" / "scenes.json").read_text("utf-8"))["scenes"]
    return list(dict.fromkeys(ROOT / f for s in scenes for f in (s.get("params") or {}).get("images", [])
                              if f and f.lower().endswith(IMG) and (ROOT / f).exists()))


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--force"]
    if not args:
        sys.exit(__doc__)
    pics = [p for a in args for p in pictures(Path(a).resolve())]
    for i, p in enumerate(pics, 1):
        print(f"  {i}/{len(pics)} {depth.make(p, '--force' in sys.argv)}")
