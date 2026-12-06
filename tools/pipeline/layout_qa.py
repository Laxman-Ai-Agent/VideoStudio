"""Layout QA before a preview render: build the preview pages (same builds as the render) and run
tools/layout_qa.mjs on the scenes whose build changed. Overlapping texts, text off the frame and JS errors
stop the run (work/layout_qa.ok = checked, go on); heading-only stretches only warn.
Results cached in work/preview/<fmt>/.qa.json by the scene build key."""
from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

from . import preview
from . import render as rnd
from .config import TOOLS

STOPS = ("texts overlap", "text off the frame", "JS error")


def run(project: Path, fmt: str) -> dict[int, list[str]]:
    """Scene id -> issues for one format ('16:9' / '9:16')."""
    if not shutil.which("node"):
        return {}
    scenes = preview.build_preview(project, fmt, check_layout=False)["scenes"]
    d = project / "work" / "preview" / rnd.fmt_dir(fmt, False)
    cache_f = d / ".qa.json"
    cache = json.loads(cache_f.read_text("utf-8")) if cache_f.exists() else {}
    keys = {s["id"]: (project / s["dir"] / ".key").read_text("utf-8") if (project / s["dir"] / ".key").exists() else ""
            for s in scenes}
    todo = [i for i, k in keys.items() if not k or cache.get(str(i), [None])[0] != k]
    if todo:
        r = subprocess.run(["node", str(TOOLS / "layout_qa.mjs"), str(project), d.name, ",".join(map(str, todo))],
                           capture_output=True, text=True, encoding="utf-8", timeout=60 * len(todo) + 60)
        last = (r.stdout.strip().splitlines() or ["[]"])[-1]
        for row in json.loads(last) if last.startswith("[") else []:
            cache[str(row["scene"])] = [keys.get(row["scene"], ""), row["issues"]]
        cache_f.write_text(json.dumps(cache, ensure_ascii=False, indent=1), "utf-8")
    return {i: cache.get(str(i), ["", []])[1] for i in keys}


def gate(project: Path, fmts: list[str]) -> bool:
    """Print every issue; False = stop (a blocking issue and no work/layout_qa.ok)."""
    stop = False
    for fmt in fmts:
        found = {i: v for i, v in run(project, fmt).items() if v}
        print(f"  layout QA {fmt}: {sum(map(len, found.values()))} issue(s)")
        for i, issues in found.items():
            for x in issues:
                print(f"    scene {i}: {x}")
                stop |= x.startswith(STOPS)
    if stop and not (project / "work" / "layout_qa.ok").exists():
        print("  STOP: fix the layout issues above (or create work/layout_qa.ok if they are fine), then run again.")
        return False
    return True
