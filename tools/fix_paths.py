"""Repoint stale picture paths after a project folder move (e.g. projects/06_Gemini_Hydrogen/... ->
projects/The Dark World/06__14-NOV-2026__Gemini_Hydrogen/...).

python tools/fix_paths.py PROJECT_DIR [...]
Every string in <fmt>/work/*.json that looks like a missing file path is replaced by the one file of the
same name inside the project (work/ excluded). Missing or ambiguous names are left alone and listed.
Each changed JSON keeps a .bak copy.
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXT = (".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".mp4", ".webm", ".mov")


def index(project: Path) -> dict[str, list[Path]]:
    idx: dict[str, list[Path]] = {}
    for f in project.rglob("*"):
        if f.is_file() and "work" not in f.relative_to(project).parts:
            idx.setdefault(f.name, []).append(f)
    return idx


def fix_value(v, idx, root: Path, left: set):
    if isinstance(v, dict):
        return {k: fix_value(x, idx, root, left) for k, x in v.items()}
    if isinstance(v, list):
        return [fix_value(x, idx, root, left) for x in v]
    if isinstance(v, str) and v.lower().endswith(EXT) and "/" in v.replace("\\", "/") and not (root / v).exists():
        hits = idx.get(Path(v).name, [])
        if len(hits) == 1:
            return hits[0].relative_to(root).as_posix()
        left.add(v)
    return v


def fix(project: Path, root: Path = ROOT) -> tuple[int, set]:
    idx, left, changed = index(project), set(), 0
    for f in sorted(project.glob("*/work/*.json")) + sorted(project.glob("work/*.json")):
        try:
            old = json.loads(f.read_text("utf-8"))
        except json.JSONDecodeError:  # final_done.json holds a bare time stamp
            continue
        new = fix_value(old, idx, root, left)
        if new != old:
            shutil.copy2(f, f.with_suffix(".json.bak"))
            f.write_text(json.dumps(new, ensure_ascii=False, indent=2), "utf-8")
            changed += 1
    return changed, left


if __name__ == "__main__":
    for d in sys.argv[1:]:
        n, left = fix(Path(d).resolve())
        print(f"{Path(d).name}: {n} file(s) fixed" + (f", left {len(left)}: {sorted(left)[:5]}" if left else ""))
