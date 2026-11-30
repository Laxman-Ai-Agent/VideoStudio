r"""kaggle\indicf5.cmd REF_AUDIO "exact transcript of REF_AUDIO" [--ref-text-file F] [--script FILE] [--out DIR]
Test: clone the reference voice with ai4bharat/IndicF5 on a Kaggle T4 and speak the script
(default kernels/indicf5/test_script.txt) -> DIR/scene_NN.wav + full_test_output.wav + report.json
(default kaggle/output/indicf5_test/). The reference is sent inside the script as 24 kHz mono FLAC.
Gated model: Kaggle secret HF_TOKEN attached to the kernel, or a read token in kaggle/hf_token."""
import argparse
import base64
import json
import shutil
import subprocess
import time
from pathlib import Path

from run import USER, WORK, kg, wait

HERE = Path(__file__).resolve().parent
KERNEL = f"{USER}/videostudio-indicf5"


def main() -> int:
    ap = argparse.ArgumentParser(usage=__doc__)
    ap.add_argument("ref")
    ap.add_argument("ref_text", nargs="?")
    ap.add_argument("--ref-text-file")
    ap.add_argument("--script", default=str(HERE / "kernels" / "indicf5" / "test_script.txt"))
    ap.add_argument("--chain", action="store_true", help="one sentence at a time, previous sentence joins the reference")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--out", default=str(HERE / "output" / "indicf5_test"))
    a = ap.parse_args()
    ref_text = Path(a.ref_text_file).read_text("utf-8").strip() if a.ref_text_file else a.ref_text
    if not ref_text:
        ap.error("give the reference transcript (argument or --ref-text-file)")
    WORK.mkdir(exist_ok=True)
    flac = WORK / "indicf5_ref.flac"  # converted copy; the user's file is only read
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.ref, "-ac", "1", "-ar", "24000", str(flac)], check=True)
    job = {"ref_b64": base64.b64encode(flac.read_bytes()).decode(), "ref_ext": ".flac", "ref_text": ref_text, "speed": a.speed, "chain": a.chain,
           "script": Path(a.script).read_text("utf-8").strip()}
    tok = HERE / "hf_token"  # read-only HF token (git-ignored); used when the Kaggle secret is not attached
    if tok.exists() and tok.read_text("utf-8-sig").strip():
        job["hf_token"] = tok.read_text("utf-8-sig").strip()
    code = (HERE / "kernels" / "indicf5" / "runner.py").read_text("utf-8").replace("JOB = {}", "JOB = " + repr(job), 1)
    k = WORK / "indicf5-kernel"
    shutil.rmtree(k, ignore_errors=True)
    k.mkdir(parents=True)
    (k / "runner.py").write_text(code, encoding="utf-8")
    shutil.copy(HERE / "kernels" / "indicf5" / "kernel-metadata.json", k)
    print("  " + kg("kernels", "push", "-p", str(k)).strip().splitlines()[-1])
    t0 = time.monotonic()
    try:
        wait("kernel", ["kernels", "status", KERNEL], ("COMPLETE",), ("ERROR", "CANCEL"))
    finally:
        print(f"  kernel ended after {time.monotonic() - t0:.0f} s (wall clock, includes queue)")
        got = WORK / "indicf5-out"
        shutil.rmtree(got, ignore_errors=True)
        kg("kernels", "output", KERNEL, "-p", str(got), check=False)  # log too, also on error
    wavs = sorted(got.rglob("*.wav"))
    if not wavs:
        return 1
    dst = Path(a.out)
    dst.mkdir(parents=True, exist_ok=True)
    for f in wavs + list(got.rglob("report.json")):
        shutil.copy(f, dst / f.name)
    print("  report:", json.dumps(json.loads((dst / "report.json").read_text("utf-8")), ensure_ascii=False)[:1500])
    print(f"  wavs: {dst}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
