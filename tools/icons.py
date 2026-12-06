r"""Line icons for written scene code (Lucide, ISC licence, docs/LIBRARIES.md).

    tools\.venv\Scripts\python.exe tools\icons.py fetch              # once: lucide-static -> _library/icons/lucide
    tools\.venv\Scripts\python.exe tools\icons.py find heart lungs   # names + tags that match each word
    tools\.venv\Scripts\python.exe tools\icons.py pack KIT heart-pulse microscope ...
        -> tools/templates/KIT/icons.js: window.WK_ICONS = {name: "<svg ...>"}; WKViz.icon(name) (viz_lib) draws them.

Only the icons a video names go into its kit (a few KB), so renders and searches never carry the whole set.
"""
import json
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "_library" / "icons" / "lucide"
TEMPLATES = ROOT / "tools" / "templates"
VERSION = "1.88.0"  # pinned; upgrade = new version here + fetch


def fetch(version: str = VERSION, dest: Path = DIR) -> int:
    """npm pack the pinned lucide-static and keep only icons/*.svg, tags.json, LICENSE (the package is 60 MB)."""
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(f"npm pack lucide-static@{version}", cwd=tmp, shell=True, check=True, capture_output=True)
        with tarfile.open(next(Path(tmp).glob("*.tgz"))) as t:
            keep = [m for m in t.getmembers() if m.isfile() and (m.name.startswith("package/icons/")
                    or m.name in ("package/tags.json", "package/LICENSE"))]
            t.extractall(tmp, members=keep, filter="data")
        if dest.exists():
            shutil.rmtree(dest)
        shutil.copytree(Path(tmp) / "package", dest)
    (dest / "VERSION").write_text(version, "utf-8")
    return len(list((dest / "icons").glob("*.svg")))


def tags(src: Path = DIR) -> dict[str, list[str]]:
    f = src / "tags.json"
    return json.loads(f.read_text("utf-8")) if f.exists() else {p.stem: [] for p in (src / "icons").glob("*.svg")}


def find(words: list[str], src: Path = DIR, limit: int = 12) -> dict[str, list[str]]:
    """Per word: icon names whose name or tags contain it (name hits first)."""
    t, out = tags(src), {}
    for w in (x.lower() for x in words):
        by_name = [n for n in t if w in n]
        by_tag = [n for n, tg in t.items() if n not in by_name and any(w in x for x in tg)]
        out[w] = (by_name + by_tag)[:limit]
    return out


def svg(name: str, src: Path = DIR) -> str:
    """One icon as a compact inline <svg> (licence comment, class and size attributes dropped)."""
    f = src / "icons" / f"{name}.svg"
    if not f.exists():
        raise FileNotFoundError(f"no icon {name!r}: try `icons.py find {name.split('-')[0]}`")
    s = re.sub(r"<!--.*?-->", "", f.read_text("utf-8"), flags=re.S)
    s = re.sub(r'\s(class|width|height)="[^"]*"', "", s)
    return re.sub(r"\s+>", ">", re.sub(r"\s+", " ", s)).replace("> <", "><").strip()


def pack(kit: str, names: list[str], src: Path = DIR, templates: Path = TEMPLATES) -> Path:
    """Write (or extend) tools/templates/<kit>/icons.js with the named icons."""
    out = templates / kit / "icons.js"
    have = {}
    if out.exists():
        m = re.search(r"window\.WK_ICONS = (\{.*\});", out.read_text("utf-8"), re.S)
        have = json.loads(m.group(1)) if m else {}
    have.update({n: svg(n, src) for n in names})
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(f"// Lucide icons (ISC), tools/icons.py pack\nwindow.WK_ICONS = {json.dumps(dict(sorted(have.items())))};\n", "utf-8")
    return out


def main(argv: list[str]) -> int:
    if not argv or argv[0] not in ("fetch", "find", "pack"):
        print(__doc__)
        return 1
    if argv[0] != "fetch" and not DIR.exists():
        print(f"no icons yet: run `icons.py fetch` first ({DIR})")
        return 1
    if argv[0] == "fetch":
        print(f"{fetch()} icons -> {DIR}")
    elif argv[0] == "find":
        for w, hits in find(argv[1:]).items():
            print(f"{w}: {', '.join(hits) or '-'}")
    else:
        print(pack(argv[1], argv[2:]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
