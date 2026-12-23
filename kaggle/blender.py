r"""kaggle\blender.cmd <project folder> B01 [B02] [--final] [--fmt 9:16]: 3D hero shots with Blender on Kaggle.

A shot = <project>/scripts/blender/B01.py, written fresh for this video: bpy code that builds the scene (empty file at
the start), sets scene.camera and scene.frame_end (30 fps, frames from 1). Engine, size and GPU are set by the kernel.
1. no flag: 3 half-size frames on the free CPU -> work/blender/B01.jpg. LOOK at it, fix the code, run again.
2. --final: every frame on the GPU (~36 min per 5 s + queue) -> assets/ai/B01.mp4. Refused until exactly this code
   had a preview. A rerun after a break joins the pushed run instead of queueing a second one.
"""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

from run import HERE, USER, WORK, kg, wait

MAX_SHOTS = 2  # hero shots per video (user 2026-12-23): machines, chips, glass, metal, planets; never organs or people
SIZES = {"16:9": (1920, 1080), "9:16": (1080, 1920)}


def digest(code: str, fmt: str) -> str:
    return hashlib.sha256((fmt + code).encode()).hexdigest()[:16]


def load(project: Path, ids: list[str], fmt: str, final: bool) -> list[dict]:
    """The shots' code; SystemExit when one is missing, does not parse, or (final) was not previewed as it is now."""
    if len(ids) > MAX_SHOTS:
        raise SystemExit(f"max {MAX_SHOTS} Blender shots per video, got {len(ids)}")
    shots = []
    for i in ids:
        f = project / "scripts" / "blender" / f"{i}.py"
        if not f.exists():
            raise SystemExit(f"no {f}")
        code = f.read_text("utf-8")
        compile(code, str(f), "exec")
        seen = project / "work" / "blender" / f"{i}.seen"
        if final and (not seen.exists() or seen.read_text("utf-8") != digest(code, fmt)):
            raise SystemExit(f"{i}: this code has no preview yet; run without --final and look at the frames first")
        shots.append({"id": i, "code": code})
    return shots


def fill(cfg: dict) -> str:
    src = (HERE / "kernels" / "blender" / "runner.py").read_text("utf-8")
    assert src.count("CFG = {}") == 1
    return src.replace("CFG = {}", "CFG = " + repr(cfg), 1)


def push(cfg: dict) -> tuple[str, Path]:
    """Push the kernel, or join the last push when it is the same job and has not failed. Returns (slug, folder)."""
    name = "videostudio-blender" + ("" if cfg["mode"] == "final" else "-preview")
    slug, k = f"{USER}/{name}", WORK / name
    body = fill(cfg)
    mark, key = k / "pushed.txt", hashlib.sha256(body.encode()).hexdigest()
    if mark.exists() and mark.read_text("utf-8") == key:
        s = kg("kernels", "status", slug, check=False)
        if any(x in s for x in ("QUEUED", "RUNNING", "COMPLETE")):
            print("  same job already pushed: joining it")
            return slug, k
    shutil.rmtree(k, ignore_errors=True)
    k.mkdir(parents=True)
    (k / "runner.py").write_text(body, encoding="utf-8")
    (k / "kernel-metadata.json").write_text(json.dumps({
        "id": slug, "title": name, "code_file": "runner.py", "language": "python", "kernel_type": "script", "is_private": True,
        "enable_gpu": cfg["mode"] == "final", "enable_tpu": False, "enable_internet": True,
        "dataset_sources": [], "competition_sources": [], "kernel_sources": []}), encoding="utf-8")
    print("  " + kg("kernels", "push", "-p", str(k)).strip().splitlines()[-1])
    mark.write_text(key, encoding="utf-8")
    return slug, k


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="blender")
    ap.add_argument("project", type=Path)
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--final", action="store_true")
    ap.add_argument("--fmt", choices=SIZES, default="16:9")
    a = ap.parse_args(argv)
    shots = load(a.project, a.ids, a.fmt, a.final)
    w, h = SIZES[a.fmt]
    slug, k = push({"mode": "final" if a.final else "preview", "w": w, "h": h, "shots": shots})
    wait("blender", ["kernels", "status", slug], ("COMPLETE",), ("ERROR", "CANCEL"))
    out = k / "out"
    shutil.rmtree(out, ignore_errors=True)
    kg("kernels", "output", slug, "-p", str(out))
    dest = a.project / ("assets/ai" if a.final else "work/blender")
    dest.mkdir(parents=True, exist_ok=True)
    bad = 0
    code = {s["id"]: s["code"] for s in shots}
    for r in json.loads((out / "report.json").read_text("utf-8")):
        if r["error"]:
            bad += 1
            print(f"  {r['id']}: FAILED {r['error']}")
            continue
        f = f"{r['id']}{'.mp4' if a.final else '.jpg'}"
        shutil.copy(out / f, dest / f)
        if not a.final:
            (dest / f"{r['id']}.seen").write_text(digest(code[r["id"]], a.fmt), encoding="utf-8")
        print(f"  {r['id']}: {r['frames']} frame(s) in {r['seconds']} s -> {dest / f}")
    (k / "pushed.txt").unlink(missing_ok=True)
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
