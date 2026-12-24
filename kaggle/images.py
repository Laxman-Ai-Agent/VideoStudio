r"""kaggle\images.cmd NN [A010 A023 ...] [--out DIR] [--force]  |  kaggle\images.cmd prompts.json [--out DIR]
Generate AI image assets of a project with Z-Image-Turbo (Apache-2.0) on Kaggle GPU -> projects/NN/work/generated/<id>.png (processed into assets/, then deleted),
so `studio.cmd assets NN` picks them up unchanged. A topic with variations (03_Topic/16x9, /9x16): one run for all of them. Default ids: every asset with a prompt and method ai_generate
that has no file yet (no `file` in visual-assets.json and nothing in work/generated/). --force regenerates anyway.
Assets-first channels (ASSETS_FIRST, The Dark World): an asset whose scenes resolve already filled with a free, sharp real
asset (work/resolved.json) is skipped, so run `studio.cmd run NN` up to resolve before the push.
--out DIR writes DIR/<id>.png instead of work/generated/ (test runs). prompts.json = free prompts; an item with "out" (+ "name") is written to that folder (one run for several projects)
([{"id", "prompt", "aspect_ratio"}]), images go to the folder next to it named like the file. Weights are downloaded inside the GPU run.
A rerun with the same ids resumes the previous Kaggle run instead of starting a new GPU run.
"""
import argparse
import hashlib
import json
import re
import shutil
import sys
import time
from pathlib import Path

from run import NOTE, USER, WORK, find_project, kg, wait

sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # project paths are Telugu; the console is cp1252

HERE = Path(__file__).resolve().parent
KERNEL = f"{USER}/videostudio-images"
MARKER = WORK / "images_last_push.json"
# ~1 MP, multiples of 16 (Z-Image's native range; larger sizes cost T4 time and memory)
SIZES = {"16:9": (1344, 768), "9:16": (768, 1344), "1:1": (864, 1152),  # squares (1024 and 960) ran out of T4 memory (2026-11-11): made as 3:4, cards crop the square
         "4:3": (1152, 864),
         "3:4": (864, 1152), "3:2": (1216, 832), "2:3": (832, 1216)}


# Channels whose videos use real, copyright-free assets first; AI images only for scenes those leave uncovered.
# Every other channel (Health Decode, Zumba ...) keeps AI images for every ai_generate asset.
ASSETS_FIRST = {"The Dark World", "Dark Room", "The Human Files"}  # the last two follow Dark World's rules (user, 2026-12-24)
FREE = ("cc0", "public domain", "pexels", "pixabay", "unsplash", "cc by")  # cc by / by-sa: credits.txt names the author
NOT_FREE = ("nc", "nd", "copyright", "all rights", "editorial")
MIN_SIDE = 720  # px, shorter side of a still that may stand in for an AI image (1080p finals)


def free_license(lic: str) -> bool:
    """'' = the user's own file or an earlier AI still; otherwise a known free licence without NC / ND."""
    words = set(re.split(r"[^a-z0-9]+", lic.lower()))
    if any(w in words for w in ("nc", "nd")) or any(x in lic.lower() for x in NOT_FREE[2:]):
        return False
    return not lic or any(x in lic.lower() for x in FREE)


def big_enough(f: Path) -> bool:
    if f.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
        return f.exists()  # ponytail: clips / shots are trusted as they are; probe resolution if weak clips slip in
    try:
        from PIL import Image
        with Image.open(f) as im:
            return min(im.size) >= MIN_SIDE
    except (OSError, ImportError):
        return False


def covered_scenes(p: Path, root: Path) -> set[int]:
    """Scenes resolve filled with a real asset (own / library / downloaded) that is free to use and sharp enough."""
    f = p / "work" / "resolved.json"
    if not f.exists():
        return set()
    out = set()
    for r in json.loads(f.read_text("utf-8")).get("scenes", []):
        if r.get("status") in ("project", "library", "downloaded") and r.get("asset") and free_license(r.get("license", "")) \
                and "copyright" not in Path(r["asset"]).parts and big_enough(root / r["asset"]):
            out.add(r["id"])
    return out


def clean_prompt(text: str) -> str:
    """Z-Image draws a size written in the prompt ("768x1344") as text in the picture: the size goes in width / height only."""
    return re.sub(r"\s*,?\s*\d{3,4}\s*[x×X]\s*\d{3,4}", "", text)


def pick(p: Path, ids: list[str], force: bool) -> list[dict]:
    assets = json.loads((p / "visual-assets.json").read_text("utf-8"))["assets"]
    missing = set(ids) - {a["id"] for a in assets}
    if missing:
        raise SystemExit(f"unknown asset ids: {sorted(missing)}")
    jobs = []
    first = not ids and any(part in ASSETS_FIRST for part in p.parts)
    done = covered_scenes(p, HERE.parent) if first else set()
    for a in assets:
        pr = a.get("prompt") or {}
        if ids and a["id"] not in ids or not ids and a.get("method") != "ai_generate" or not pr.get("text"):
            continue
        if not ids and (a.get("character") or "chatgpt" in pr.get("tool", "").lower()):
            continue  # presenter shots need the reference photo (ChatGPT image): the user makes them, Z-Image cannot
        if not ids and not force and (a.get("file") or any(f for d in ("drop", "work/generated") for f in (p / d).glob(a["id"] + ".*"))):
            print(f"  {a['id']}: has a file already, skipped (--force to regenerate)")
            continue
        if first and a.get("scenes") and set(a["scenes"]) <= done:
            print(f"  {a['id']}: scenes {a['scenes']} already have a free real asset, no AI image (assets-first channel)")
            continue
        w, h = SIZES.get(pr.get("aspect_ratio"), SIZES["16:9"])
        jobs.append({"id": a["id"], "prompt": clean_prompt(pr["text"]), "width": w, "height": h})
    return jobs


def topic_jobs(p: Path, ids: list[str], force: bool) -> tuple[list[dict], dict]:
    """Jobs of a project, or of every variation of a topic, plus where each image goes (folder, file name)."""
    vs = [d for d in sorted(p.iterdir()) if re.match(r"^\d+x\d+$", d.name) and (d / "visual-assets.json").exists()] or [p]
    jobs, dests = [], {}
    for v in vs:
        for j in pick(v, ids, force):
            name = j["id"] + ".png"
            if v != p:
                j["id"] = f"{v.name}_{j['id']}"  # 16x9_A001 and 9x16_A001 never clash in the kernel output
            dests[j["id"]] = (v / "work" / "generated", name)
            jobs.append(j)
    return jobs, dests


def download(out: Path, tries: int = 10) -> None:
    """Fetch the kernel output; a dropped connection continues with the missing files (the CLI skips complete ones)."""
    for i in range(tries):
        try:
            kg("kernels", "output", KERNEL, "-p", str(out))
            return
        except Exception as e:  # kg raises on any CLI failure
            for f in out.rglob("*.png"):  # a cut file would count as done
                if not f.read_bytes().endswith(b"IEND\xaeB`\x82"):
                    f.unlink()
            print(f"  download dropped ({len(list(out.rglob('*.png')))} images so far), try {i + 2}")
            if i == tries - 1:
                raise e
            time.sleep(min(60, 10 * (i + 1)))  # an outage of a few minutes must not end the job


def main() -> int:
    ap = argparse.ArgumentParser(usage=__doc__)
    ap.add_argument("project")
    ap.add_argument("ids", nargs="*")
    ap.add_argument("--out")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    if a.project.endswith(".json"):  # free prompts: [{"id": "tiger", "prompt": "...", "aspect_ratio": "16:9"}]
        p, items = Path(a.project), json.loads(Path(a.project).read_text("utf-8"))
        jobs = [{"id": i["id"], "prompt": i["prompt"], "width": SIZES[i.get("aspect_ratio", "16:9")][0],
                 "height": SIZES[i.get("aspect_ratio", "16:9")][1]} for i in items]
        # batch of several projects: an item's "out" (+ optional "name") routes its image to that project's folder
        dests = {i["id"]: (Path(i["out"]), i.get("name", i["id"]) + ".png") for i in items if "out" in i}
        if len(dests) < len(items):
            a.out = a.out or str(p.with_suffix(""))
    else:
        p = find_project(a.project)  # a topic with variations (03_Topic/16x9, /9x16): ONE Kaggle run for all of them
        jobs, dests = topic_jobs(p, a.ids, a.force)
        dests = {} if a.out else dests  # --out overrides the project folders
    if not jobs:
        print(f"{p.name}: nothing to generate")
        return 0
    print(f"{p.name}: {len(jobs)} image(s): {[j['id'] for j in jobs]}")
    code = (HERE / "kernels" / "images" / "runner.py").read_text("utf-8").replace("JOBS = []", "JOBS = " + repr(jobs), 1)
    key = hashlib.sha256(code.encode()).hexdigest()  # same jobs AND same runner code, else a stale run would be reused
    s = kg("kernels", "status", KERNEL, check=False)
    same = MARKER.exists() and MARKER.read_text("utf-8") == key
    if same and "KernelWorkerStatus" not in s:  # no answer (network): the run may be there, a push would spend the GPU twice
        raise RuntimeError(f"Kaggle did not answer, nothing pushed; run this again: {s.strip()[-300:]}")
    if same and any(x in s for x in ("RUNNING", "QUEUED", "COMPLETE")):
        print("  resuming the previous Kaggle run (no new GPU run)")
    else:
        k = WORK / "images"
        shutil.rmtree(k, ignore_errors=True)
        k.mkdir(parents=True)
        (k / "runner.py").write_text(code, encoding="utf-8")
        shutil.copy(HERE / "kernels" / "images" / "kernel-metadata.json", k)
        print("  " + kg("kernels", "push", "-p", str(k)).strip().splitlines()[-1])
        MARKER.write_text(key, encoding="utf-8")
    counts: dict[str, int] = {}
    for j in jobs:  # images per destination folder, so the dashboard can say "32 / 36" while Kaggle works
        f = str(dests[j["id"]][0]) if j["id"] in dests else str(a.out or p)
        counts[f] = counts.get(f, 0) + 1
    NOTE.update(kind="images", projects=counts)
    t0 = time.monotonic()
    wait("kernel", ["kernels", "status", KERNEL], ("COMPLETE",), ("ERROR", "CANCEL"))
    print(f"  kernel finished in {time.monotonic() - t0:.0f} s (wall clock, includes queue)")
    out = WORK / "images-out"
    shutil.rmtree(out, ignore_errors=True)
    download(out)
    report = json.loads(next(out.rglob("report.json")).read_text("utf-8"))
    print("  report:", json.dumps(report))
    n = 0
    for j in jobs:
        got = next(out.rglob(f"{j['id']}.png"), None)
        if got:
            # work/generated: `studio.cmd assets` processes it into assets/A001.png, then deletes it
            folder, name = dests[j["id"]] if j["id"] in dests else (Path(a.out), got.name)
            folder.mkdir(parents=True, exist_ok=True)
            shutil.copy(got, folder / name)
            n += 1
        else:
            print(f"  {j['id']}: FAILED ({report.get('error')})")
    print(f"  {n}/{len(jobs)} image(s) written to {a.out or sorted({str(f) for f, _ in dests.values()})}")
    qc = HERE.parent / "tools" / "img_qc.py"  # optional: contact sheets for the AI-image check (Kaggle never needed by tools/)
    if n and a.project.endswith(".json") and qc.exists():
        import subprocess
        import sys
        subprocess.run([sys.executable, str(qc), "sheet", a.project], check=False)
    if n == len(jobs):
        MARKER.unlink(missing_ok=True)
        if not a.out and not a.project.endswith(".json"):
            print(f"  next: studio.cmd assets {a.project}")
    return 0 if n == len(jobs) else 1


if __name__ == "__main__":
    raise SystemExit(main())
