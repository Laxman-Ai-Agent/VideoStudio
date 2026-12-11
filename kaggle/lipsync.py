r"""kaggle\lipsync.cmd <project folder> [9x16|16x9] : talking-presenter video from one portrait + narration on Kaggle T4.
Reads <project>/<fmt>/work/lipsync/image.png (portrait crop) + audio.wav (16 kHz mono), uploads dataset videostudio-lipsync,
runs GPU kernel kernels/lipsync (Sonic + GFPGAN), downloads to <project>/<fmt>/work/lipsync/out/ (sonic_raw.mp4,
sonic_gfpgan.mp4, report.json). Licence: Sonic is CC BY-NC-SA 4.0 (non-commercial, docs/LIBRARIES.md)."""
import json
import shutil
import sys
import time
from pathlib import Path

from run import USER, WORK, kg, wait

HERE = Path(__file__).resolve().parent
DS, KERNEL = f"{USER}/videostudio-lipsync", f"{USER}/videostudio-lipsync-gpu"


def main(project: Path, fmt: str = "9x16") -> int:
    src = project / fmt / "work" / "lipsync"
    if not ((src / "image.png").exists() and (src / "audio.wav").exists()):
        sys.exit(f"{src}: needs image.png + audio.wav")
    d = WORK / "lipsync-ds"
    shutil.rmtree(d, ignore_errors=True)
    d.mkdir(parents=True)
    for f in ("image.png", "audio.wav", "sonic_raw.mp4"):  # sonic_raw.mp4 (optional) = restore-only run, Sonic skipped
        if (src / f).exists():
            shutil.copy(src / f, d)
    (d / "dataset-metadata.json").write_text(json.dumps({"title": "videostudio-lipsync", "id": DS, "licenses": [{"name": "unknown"}]}), "utf-8")
    if "ready" in kg("datasets", "status", DS, check=False):
        kg("datasets", "version", "-p", str(d), "-m", project.name)
    else:
        kg("datasets", "create", "-p", str(d))
    time.sleep(20)
    wait("lipsync dataset", ["datasets", "status", DS], ("ready",), ("error",))
    k = WORK / "lipsync-kernel"
    shutil.rmtree(k, ignore_errors=True)
    shutil.copytree(HERE / "kernels" / "lipsync", k)
    print("  " + kg("kernels", "push", "-p", str(k)).strip().splitlines()[-1])
    t0 = time.monotonic()
    wait("kernel", ["kernels", "status", KERNEL], ("COMPLETE",), ("ERROR", "CANCEL"))
    print(f"  kernel finished in {time.monotonic() - t0:.0f} s")
    out = src / "out"
    shutil.rmtree(out, ignore_errors=True)
    kg("kernels", "output", KERNEL, "-p", str(out))
    rep = next(out.rglob("report.json"), None)
    print("  report:", rep.read_text("utf-8") if rep else "missing")
    return 0 if rep else 1


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1]).resolve(), *(sys.argv[2:3])))
