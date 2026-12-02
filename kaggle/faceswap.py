r"""kaggle\faceswap.cmd <project folder>  : face-swap the project's AI stills onto locked master portraits (Mythology series test).
Reads <project>/work/faceswap.json (or <project>/<fmt>/work/faceswap.json) = [{"target": "E01", "masters": ["M01", "M02"]}, ...]; stills from <project>/assets/ai/<target>.png,
masters from <project>/assets/masters/<Mxx>.png. Uploads dataset videostudio-faceswap, runs the CPU kernel videostudio-faceswap-cpu
(no GPU quota, no GPU queue), writes <project>/assets/ai_fs/<target>.png (originals in assets/ai stay untouched) + ai_fs/report.json.
Licence: inswapper_128 + buffalo_l are non-commercial research models (docs/LIBRARIES.md)."""
import json
import shutil
import sys
import time
from pathlib import Path

from run import USER, WORK, kg, wait

HERE = Path(__file__).resolve().parent
DS, KERNEL = f"{USER}/videostudio-faceswap", f"{USER}/videostudio-faceswap-cpu"


def main(project: Path) -> int:
    jf = next((f for f in [project / "work" / "faceswap.json", *sorted(project.glob("*/work/faceswap.json"))] if f.exists()), None)
    if not jf:
        sys.exit(f"{project}: no work/faceswap.json")
    jobs = json.loads(jf.read_text("utf-8"))
    d = WORK / "faceswap-ds"
    shutil.rmtree(d, ignore_errors=True)
    (d / "masters").mkdir(parents=True)
    (d / "targets").mkdir()
    for j in jobs:
        shutil.copy(project / "assets" / "ai" / f"{j['target']}.png", d / "targets")
        for m in j["masters"]:
            shutil.copy(project / "assets" / "masters" / f"{m}.png", d / "masters")
    (d / "jobs.json").write_text(json.dumps(jobs), "utf-8")
    (d / "dataset-metadata.json").write_text(json.dumps({"title": "videostudio-faceswap", "id": DS, "licenses": [{"name": "unknown"}]}), "utf-8")
    print(f"{project.name}: {len(jobs)} target(s), upload {sum(f.stat().st_size for f in d.rglob('*.png')) // 1024} KB")
    if "ready" in kg("datasets", "status", DS, check=False):
        kg("datasets", "version", "-p", str(d), "-r", "zip", "-m", project.name)
    else:
        kg("datasets", "create", "-p", str(d), "-r", "zip")
    time.sleep(20)
    wait("faceswap dataset", ["datasets", "status", DS], ("ready",), ("error",))
    k = WORK / "faceswap-kernel"
    shutil.rmtree(k, ignore_errors=True)
    shutil.copytree(HERE / "kernels" / "faceswap", k)
    print("  " + kg("kernels", "push", "-p", str(k)).strip().splitlines()[-1])
    t0 = time.monotonic()
    wait("kernel", ["kernels", "status", KERNEL], ("COMPLETE",), ("ERROR", "CANCEL"))
    print(f"  kernel finished in {time.monotonic() - t0:.0f} s")
    out = WORK / "faceswap-out"
    shutil.rmtree(out, ignore_errors=True)
    kg("kernels", "output", KERNEL, "-p", str(out))
    dest = project / "assets" / "ai_fs"
    dest.mkdir(exist_ok=True)
    n = 0
    for j in jobs:
        got = next(out.rglob(f"{j['target']}.png"), None)
        if got:
            shutil.copy(got, dest / got.name)
            n += 1
    rep = next(out.rglob("report.json"), None)
    if rep:
        shutil.copy(rep, dest / "report.json")
        print("  report:", rep.read_text("utf-8")[:1500])
    print(f"  {n}/{len(jobs)} swapped -> {dest}")
    return 0 if n == len(jobs) else 1


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1]).resolve()))
