r"""kaggle\seedvc.cmd SOURCE TARGET [--steps 30] [--cfg 0.7] [--out DIR]
Voice conversion on Kaggle T4 with Seed-VC v1 (zero-shot): SOURCE speech (words, flow, emotion: e.g. Gemini TTS)
spoken in the TARGET voice (10-25 s clean clip of the user) -> DIR/<source stem>_vc.wav
(default kaggle/output/seedvc/). Both files go inside the script as 24 kHz mono Opus 64k (Kaggle rejects scripts over ~1 MB); the inputs are only read."""
import argparse
import base64
import json
import shutil
import subprocess
import time
from pathlib import Path

from run import USER, WORK, kg, wait

HERE = Path(__file__).resolve().parent
KERNEL = f"{USER}/videostudio-seedvc"


def flac(src: str, dst: Path) -> str:
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "24000", "-c:a", "libopus", "-b:a", "64k", str(dst)], check=True)
    return base64.b64encode(dst.read_bytes()).decode()


def main() -> int:
    ap = argparse.ArgumentParser(usage=__doc__)
    ap.add_argument("source")
    ap.add_argument("target")
    ap.add_argument("--steps", type=int, default=30)
    ap.add_argument("--cfg", type=float, default=0.7)
    ap.add_argument("--out", default=str(HERE / "output" / "seedvc"))
    a = ap.parse_args()
    WORK.mkdir(exist_ok=True)
    name = Path(a.source).stem.replace(" ", "_").replace(",", "") + "_vc"
    job = {"name": name, "source_b64": flac(a.source, WORK / "vc_source.ogg"),
           "target_b64": flac(a.target, WORK / "vc_target.ogg"), "steps": a.steps, "cfg": a.cfg}
    code = (HERE / "kernels" / "seedvc" / "runner.py").read_text("utf-8").replace("JOB = {}", "JOB = " + repr(job), 1)
    k = WORK / "seedvc-kernel"
    shutil.rmtree(k, ignore_errors=True)
    k.mkdir(parents=True)
    (k / "runner.py").write_text(code, encoding="utf-8")
    shutil.copy(HERE / "kernels" / "seedvc" / "kernel-metadata.json", k)
    print("  " + kg("kernels", "push", "-p", str(k)).strip().splitlines()[-1])
    t0 = time.monotonic()
    got = WORK / "seedvc-out"
    try:
        wait("kernel", ["kernels", "status", KERNEL], ("COMPLETE",), ("ERROR", "CANCEL"))
    finally:
        print(f"  kernel ended after {time.monotonic() - t0:.0f} s (wall clock, includes queue)")
        shutil.rmtree(got, ignore_errors=True)
        kg("kernels", "output", KERNEL, "-p", str(got), check=False)
    wav = next(got.rglob(f"{name}.wav"), None)
    if not wav:
        return 1
    dst = Path(a.out)
    dst.mkdir(parents=True, exist_ok=True)
    shutil.copy(wav, dst / wav.name)
    print(f"  converted: {dst / wav.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
