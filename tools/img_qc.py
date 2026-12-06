"""AI still QC: contact sheets for Claude's eyes, then a redo job for the stills that fail.

python tools/img_qc.py sheet JOB.json            -> JOB.qc/sheet_NN.jpg (12 stills each, id under each)
                                                   + JOB.qc/index.md (id | prompt | the narration it sits under)
python tools/img_qc.py redo JOB.json VERDICT.json -> JOB_redo.json (same Kaggle job format, failed items only,
                                                   prompts hardened for the fault); push it with kaggle/images.cmd

VERDICT.json = {"29_L07": "fake text on the sign", "29_S03": "two brains"}  (Claude writes it after looking).
Look for: letters / fake brand text, extra or fused limbs and fingers, doubled organs or subjects, wrong object
for the narration (Big Ear drawn as a dish), logos, watermark, gore. Files are never deleted: the redo run
overwrites the same name when it lands.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
COLS, ROWS, CELL_W = 4, 3, 480
# fault words -> what the redo prompt adds (the job prompts already end with "Zero text, ...")
FIXES = [
    (r"text|letter|word|sign|label|brand|logo|watermark", "Absolutely no writing anywhere: no signs, no labels, "
     "no packaging text, no logos, plain unmarked surfaces."),
    (r"limb|finger|hand|arm|leg|anatom|fused|extra", "Anatomically correct people, natural hands with five "
     "fingers, two arms, two legs, nothing fused or duplicated."),
    (r"two |double|duplicate|twin|second", "Exactly one main subject, shown once, no duplicates or mirrored copies."),
    (r"creature|monster|odd|weird|scary|gore", "Calm, realistic, nothing grotesque, no creatures, no gore."),
    (r"wrong|not a|should be|instead", "Follow the subject description literally."),
]


def still_path(item: dict) -> Path | None:
    out = Path(item.get("out", ""))
    for ext in (".png", ".jpg", ".jpeg", ".webp"):
        f = out / f"{item.get('name', item['id'])}{ext}"
        if f.exists():
            return f
    return None


def narration_for(still: Path) -> str:
    """The narration of the scene(s) that show this still (any format of its project), shortened."""
    project = still.parent.parent.parent  # <project>/assets/ai/L01.png
    rel = still.relative_to(ROOT).as_posix() if still.is_relative_to(ROOT) else still.as_posix()
    lines = []
    for sj in project.glob("*/work/scenes.json"):
        for s in json.loads(sj.read_text("utf-8")).get("scenes", []):
            if rel in (s.get("params") or {}).get("images", []) or s.get("asset") == rel:
                lines.append(f"[{sj.parent.parent.name} s{s['id']}] {s.get('narration', '')[:160]}")
    return " / ".join(lines) or "(not used in any scene yet)"


def sheets(job: Path) -> list[Path]:
    items = json.loads(job.read_text("utf-8"))
    out = job.with_suffix(".qc")
    out.mkdir(exist_ok=True)
    rows, pages, cell_h = ["| id | prompt | narration |", "|---|---|---|"], [], int(CELL_W * 9 / 16) + 26
    per = COLS * ROWS
    for p in range(0, len(items), per):
        page = Image.new("RGB", (COLS * CELL_W, ROWS * cell_h), "#202020")
        draw = ImageDraw.Draw(page)
        for k, it in enumerate(items[p:p + per]):
            x, y = (k % COLS) * CELL_W, (k // COLS) * cell_h
            f = still_path(it)
            if f:
                im = Image.open(f).convert("RGB")
                im.thumbnail((CELL_W - 8, cell_h - 30))
                page.paste(im, (x + (CELL_W - im.width) // 2, y + 4))
            draw.text((x + 6, y + cell_h - 22), it["id"] + ("" if f else "  MISSING"), fill="#FFD400" if f else "#FF4040")
        name = out / f"sheet_{p // per + 1:02d}.jpg"
        page.save(name, quality=85)
        pages.append(name)
    for it in items:
        f = still_path(it)
        prompt = it["prompt"].split(". Photorealistic")[0].split(". Zero text")[0][:180].replace("|", "/")
        rows.append(f"| {it['id']} | {prompt} | {(narration_for(f) if f else 'MISSING').replace('|', '/')} |")
    (out / "index.md").write_text("\n".join(rows) + "\n", "utf-8")
    return pages


def harden(prompt: str, reason: str) -> str:
    adds = [fix for pat, fix in FIXES if re.search(pat, reason, re.I)] or [FIXES[-1][1]]
    return f"{prompt.rstrip()} {' '.join(adds)} Avoid: {reason}."


def redo(job: Path, verdict: Path) -> Path:
    bad = json.loads(verdict.read_text("utf-8"))
    items = json.loads(job.read_text("utf-8"))
    unknown = set(bad) - {i["id"] for i in items}
    if unknown:
        raise SystemExit(f"verdict ids not in the job: {sorted(unknown)}")
    out = [{**i, "prompt": harden(i["prompt"], bad[i["id"]])} for i in items if i["id"] in bad]
    dest = job.with_name(job.stem + "_redo.json")
    dest.write_text(json.dumps(out, indent=1, ensure_ascii=False), "utf-8")
    return dest


def main(argv: list[str]) -> int:
    if len(argv) >= 2 and argv[0] == "sheet":
        pages = sheets(Path(argv[1]))
        print(f"{len(pages)} sheet(s): {pages[0].parent}  (index.md = prompt + narration per id)")
        return 0
    if len(argv) >= 3 and argv[0] == "redo":
        print(f"redo job: {redo(Path(argv[1]), Path(argv[2]))}")
        return 0
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
