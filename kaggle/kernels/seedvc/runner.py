"""Runs on Kaggle GPU (T4). kaggle/seedvc.py fills JOB. Seed-VC v1 zero-shot voice conversion: keeps the
source's words, flow and emotion (e.g. Gemini TTS) and swaps the timbre to the target clip (the user's voice).
Writes out/<name>.wav + report.json."""
import base64
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

JOB = {}  # {"name": "...", "source_b64": "...", "target_b64": "...", "steps": 30, "cfg": 0.7}
REPO, REV = "https://github.com/Plachtaa/seed-vc.git", "main"

t0 = time.time()
if not JOB:
    sys.exit("no job")


def step(msg):
    print(f"[{time.time() - t0:6.0f}s] {msg}", flush=True)


subprocess.run(["git", "clone", "-q", "--depth", "1", "-b", REV, REPO, "/tmp/seedvc"], check=True)
# repo requirements pin torch 2.4 / numpy 1.26 (breaks the py3.13 image): install only what inference.py needs
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "munch", "einops", "descript-audio-codec", "pydub",
                "hydra-core", "librosa", "soundfile", "pyyaml", "accelerate", "torchcodec"], check=True)
subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv"])
# new huggingface_hub no longer passes these two to _from_pretrained: give them defaults
bv = Path("/tmp/seedvc/modules/bigvgan/bigvgan.py")
bv.write_text(bv.read_text().replace("proxies: Optional[Dict],", "proxies: Optional[Dict] = None,")
              .replace("resume_download: bool,", "resume_download: bool = False,"))
step("installed")

src, tgt = Path("/tmp/source.wav"), Path("/tmp/target.wav")
for key, wav in (("source_b64", src), ("target_b64", tgt)):
    ogg = wav.with_suffix(".ogg")
    ogg.write_bytes(base64.b64decode(JOB[key]))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ogg), str(wav)], check=True)
res = Path("/tmp/vc_out")
r = subprocess.run([sys.executable, "inference.py", "--source", str(src), "--target", str(tgt), "--output", str(res),
                    "--diffusion-steps", str(JOB.get("steps", 30)), "--length-adjust", "1.0",
                    "--inference-cfg-rate", str(JOB.get("cfg", 0.7)), "--f0-condition", "False", "--fp16", "True"],
                   cwd="/tmp/seedvc")
step(f"inference exit {r.returncode}")
out = Path("/kaggle/working/out")
out.mkdir(exist_ok=True)
wavs = sorted(res.glob("*.wav"))
if wavs:
    shutil.copy(wavs[0], out / f"{JOB['name']}.wav")  # /tmp and /kaggle/working are different devices
(out / "report.json").write_text(json.dumps({"exit": r.returncode, "files": [w.name for w in wavs],
                                             "total_s": round(time.time() - t0, 1)}), encoding="utf-8")
if r.returncode:
    sys.exit(r.returncode)
