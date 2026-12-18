"""AI still QC: contact sheets for Claude's eyes, then a redo job for the stills that fail.

python tools/img_qc.py sheet JOB.json            -> JOB.qc/scores.json (CLIP prompt match + dark/flat check per still)
                                                   + JOB.qc/verdict.json (automatic: the stills that fail, with reason)
                                                   + JOB.qc/sheet_NN.jpg (12 stills each, id + score under each, red = fail)
                                                   + JOB.qc/index.md (id | prompt | narration | auto verdict)
python tools/img_qc.py redo JOB.json VERDICT.json -> JOB_redo.json (same Kaggle job format, failed items only,
                                                   prompts hardened for the fault); push it with kaggle/images.cmd

VERDICT.json = {"29_L07": "fake text on the sign", "29_S03": "two brains"}. `sheet` writes the automatic one (CLIP
catches wrong subjects, black / flat stills, missing files); Claude still looks at the sheets and adds what CLIP
cannot see, then runs redo. Look for: letters / fake brand text, extra or fused limbs and fingers, doubled organs or subjects, wrong object
for the narration (Big Ear drawn as a dish), logos, watermark, gore. Files are never deleted: the redo run
overwrites the same name when it lands.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageStat

sys.path.insert(0, str(Path(__file__).resolve().parent))
ROOT = Path(__file__).resolve().parent.parent
# Calibrated 2026-12-06 on 962 accepted stills of 7 Kaggle jobs (docs/CHANGELOG.md): match = CLIP cosine of the still
# with its own prompt subject, margin = match minus the best other prompt of the same job.
MATCH_MIN, MARGIN_MIN = 0.23, -0.06
DARK_MEAN, FLAT_STD = 10, 6  # 64x64 grey mean / stddev; darkest accepted still: mean 16, std 13
DUP_MIN = 0.98      # CLIP image-image cosine: above = the same picture again (19 Stroke had 6 near-identical brains)
SHARP_MIN = 0   # Laplacian variance on the 960 px grey still: below = soft / blurry
TEXT_CONF, TEXT_CHARS = 0.8, 3  # RapidOCR line confidence + letters/digits in it: readable fake text
COLS, ROWS, CELL_W = 4, 3, 480
# fault words -> what the redo prompt adds (the job prompts already end with "Zero text, ...")
FIXES = [
    (r"text|letter|word|sign|label|brand|logo|watermark", "Absolutely no writing anywhere: no signs, no labels, "
     "no packaging text, no logos, plain unmarked surfaces."),
    (r"limb|finger|hand|arm|leg|anatom|fused|extra", "Anatomically correct people, natural hands with five "
     "fingers, two arms, two legs, nothing fused or duplicated."),
    (r"two |double|duplicate|twin|second", "Exactly one main subject, shown once, no duplicates or mirrored copies."),
    (r"soft|blur", "Tack-sharp focus on the main subject, crisp fine detail."),
    (r"same as", "A clearly different composition, camera angle and framing from the other stills of this video."),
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


SUFFIX = "Pure visual imagery completely free of any letters, numbers, symbols, labels, watermarks, or frames."
WRITING = r"\b(signs?|signboards?|labels?|charts?|graphs?|titles?|posters?|banners?|newspapers?|book pages?|packaging|text)\b"
# anatomy (32 Polamaradam: "food pipe"/"windpipe" drew hoses out of the chin, "flap" drew a spoon)
LAY_ANATOMY = r"\b(food ?pipe|wind ?pipe|air ?pipe|pipes?|tubes?|hoses?|funnels?|spoons?|flaps?)\b"
MEDICAL = r"\b(medical|anatom\w*|cutaway|cross[- ]section|organs?)\b"
SECTION = r"\b(sagittal|cross[- ]section|midline section)\b"
# STYLE.md: camera language, not buzzwords (plastic look); hands close-ups break
BUZZ = r"\b(4k|8k|masterpiece|ultra[- ]detailed|hyper[- ]?realistic|trending on artstation)\b"
HANDS = r"\bclose[- ]?ups? of (?:[\w'’-]+ ){0,3}hands?\b"
COLLAGE = r"\b(split[- ]screen|collage|grid of|diptych|triptych|panels|side[- ]by[- ]side)\b"


def lint(job: Path) -> dict:
    """Prompt wording faults before a Kaggle push (docs/STYLE.md "AI image prompts"): {id: [faults]}."""
    bad = {}
    for it in json.loads(job.read_text("utf-8")):
        p, faults = it["prompt"], []
        if m := re.search(WRITING, subject(p), re.I):
            faults.append(f"writing as subject: '{m.group(0)}'")
        if m := re.search(COLLAGE, p, re.I):
            faults.append(f"not one frame: '{m.group(0)}'")
        if m := re.search(BUZZ, p, re.I):
            faults.append(f"buzzword: '{m.group(0)}' (use real camera language)")
        if m := re.search(HANDS, p, re.I):
            faults.append(f"hands close-up: '{m.group(0)}' (silhouette / side profile instead)")
        if re.search(MEDICAL, p, re.I):
            if m := re.search(LAY_ANATOMY, p, re.I):
                faults.append(f"lay anatomy word: '{m.group(0)}' (use esophagus / trachea / epiglottis)")
            if re.search(r"\bcutaway\b", p, re.I) and not re.search(SECTION, p, re.I):
                faults.append("cutaway without 'sagittal cross-section' (organs get drawn outside the body)")
        if not p.rstrip().endswith(SUFFIX):
            faults.append("missing the no-text suffix")
        if faults:
            bad[it["id"]] = faults
    return bad


def subject(prompt: str) -> str:
    """The prompt before its style / negative part (what CLIP scores and the sheets show)."""
    return re.split(r"\. (?:Photorealistic|Zero text|No text|Pure visual imagery)", prompt)[0]


def pixel_fault(im: Image.Image) -> str:
    """Near-black, flat or soft still ("" = fine). Sharpness = variance of the 4-neighbour Laplacian."""
    import numpy as np
    st = ImageStat.Stat(im.convert("L").resize((64, 64)))
    if st.mean[0] < DARK_MEAN:
        return "near-black image"
    if st.stddev[0] < FLAT_STD:
        return "flat empty image"
    g = np.asarray(im.convert("L"), dtype=np.float32)
    lap = (g[1:-1, 1:-1] * 4 - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]).var()
    return f"soft / blurry image (sharpness {lap:.0f} < {SHARP_MIN})" if lap < SHARP_MIN else ""


def load_ocr():
    """-> read(PIL image) -> [(text, confidence)], or None when RapidOCR (uv group `match`) is not installed."""
    try:
        from rapidocr_onnxruntime import RapidOCR
    except ImportError:
        return None
    import numpy as np
    engine = RapidOCR()
    return lambda im: [(t, float(c)) for _, t, c in (engine(np.array(im))[0] or [])]


def text_fault(im: Image.Image, read) -> str:
    lines = [t for t, c in read(im) if c >= TEXT_CONF and sum(ch.isalnum() for ch in t) >= TEXT_CHARS]
    return f"fake text on the still: {', '.join(lines)[:60]}" if lines else ""


def score(job: Path, clip=None, ocr=load_ocr) -> dict:
    """-> {id: {match, margin, fault}}; writes JOB.qc/scores.json and JOB.qc/verdict.json (failed ids only)."""
    items = json.loads(job.read_text("utf-8"))
    have = [(i, f) for i in items if (f := still_path(i))]
    res = {i["id"]: {"match": None, "margin": None, "fault": "missing still"} for i in items if not still_path(i)}
    if have:
        if clip is None:
            from pipeline.config import setup_env
            setup_env()
            from pipeline.clipmatch import load_clip as clip
        images, texts = clip()
        read = ocr()
        if read is None:
            print("  (no RapidOCR: text check skipped; uv sync --group match)")
        tv, iv = texts([subject(i["prompt"]) for i, _ in have]), []
        for k in range(0, len(have), 16):
            ims = [Image.open(f).convert("RGB") for _, f in have[k:k + 16]]
            for im in ims:
                im.thumbnail((960, 960))
            iv += images(ims)
            for n, (v, im) in enumerate(zip(iv[k:], ims), start=k):
                sims = [sum(a * b for a, b in zip(v, t)) for t in tv]
                own = sims[n]
                rival = max(range(len(sims)), key=lambda q: -9 if q == n else sims[q])
                margin = own - sims[rival] if len(sims) > 1 else 1.0
                fault = pixel_fault(im) or (read and text_fault(im, read)) or (f"wrong subject: prompt match {own:.3f} < {MATCH_MIN}" if own < MATCH_MIN
                                             else f"wrong subject: looks more like {have[rival][0]['id']}"
                                             if margin < MARGIN_MIN else "")
                res[have[n][0]["id"]] = {"match": round(own, 3), "margin": round(margin, 3), "fault": fault}
        for b in range(len(have)):  # a later still that repeats an earlier one is the one to redo
            twin = next((a for a in range(b) if sum(x * y for x, y in zip(iv[a], iv[b])) >= DUP_MIN), None)
            if twin is not None and not res[have[b][0]["id"]]["fault"]:
                res[have[b][0]["id"]]["fault"] = f"looks the same as {have[twin][0]['id']}"
    out = job.with_suffix(".qc")
    out.mkdir(exist_ok=True)
    (out / "scores.json").write_text(json.dumps(res, indent=1), "utf-8")
    verdict = {k: r["fault"] for k, r in res.items() if r["fault"]}
    (out / "verdict.json").write_text(json.dumps(verdict, indent=1), "utf-8")
    return res


def sheets(job: Path, scores: dict | None = None) -> list[Path]:
    items = json.loads(job.read_text("utf-8"))
    out = job.with_suffix(".qc")
    out.mkdir(exist_ok=True)
    scores = scores or {}
    rows, pages, cell_h = ["| id | prompt | narration | auto |", "|---|---|---|---|"], [], int(CELL_W * 9 / 16) + 26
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
            sc = scores.get(it["id"], {})
            label = it["id"] + ("" if f else "  MISSING") + (f"  {sc['match']:.2f}" if sc.get("match") is not None else "")
            draw.text((x + 6, y + cell_h - 22), label + ("  FAIL" if sc.get("fault") and f else ""),
                      fill="#FF4040" if sc.get("fault") or not f else "#FFD400")
        name = out / f"sheet_{p // per + 1:02d}.jpg"
        page.save(name, quality=85)
        pages.append(name)
    for it in items:
        f = still_path(it)
        prompt = subject(it["prompt"])[:180].replace("|", "/")
        auto = (scores.get(it["id"]) or {}).get("fault", "") or ("ok" if it["id"] in scores else "")
        rows.append(f"| {it['id']} | {prompt} | {(narration_for(f) if f else 'MISSING').replace('|', '/')} | {auto} |")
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
        job = Path(argv[1])
        res = score(job)
        pages = sheets(job, res)
        bad = sum(1 for r in res.values() if r["fault"])
        print(f"{len(pages)} sheet(s): {pages[0].parent}  (index.md = prompt + narration per id)")
        print(f"auto QC: {bad}/{len(res)} failed -> verdict.json (add what CLIP cannot see, then: redo {job} "
              f"{pages[0].parent / 'verdict.json'})")
        return 0
    if len(argv) >= 2 and argv[0] == "lint":
        bad = lint(Path(argv[1]))
        for k, f in bad.items():
            print(f"  {k}: {'; '.join(f)}")
        print(f"lint: {len(bad)} prompt(s) to fix" if bad else "lint: all prompts OK")
        return 1 if bad else 0
    if len(argv) >= 3 and argv[0] == "redo":
        print(f"redo job: {redo(Path(argv[1]), Path(argv[2]))}")
        return 0
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
