"""Runs on Kaggle T4. kaggle/lipsync.py uploads dataset videostudio-lipsync: image.png (portrait) + audio.wav (16 kHz mono).
Sonic (github jixiaozhong/Sonic, SVD-XT based, CC BY-NC-SA 4.0 = NON-COMMERCIAL) animates the portrait from the audio
(head motion, blinks, lips), then GFPGAN v1.4 (Apache-2.0) restores the face at 2x. Writes out/sonic_raw.mp4,
out/sonic_gfpgan.mp4 and out/report.json."""
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

t0 = time.time()
src = next(Path("/kaggle/input").rglob("image.png"), None)
if not src or not (src.parent / "audio.wav").exists():
    sys.exit("image.png / audio.wav not found under /kaggle/input")
IMG, AUD = src, src.parent / "audio.wav"
RES = int(os.environ.get("SONIC_RES", "512"))
W = Path("/kaggle/working")
OUT = W / "out"
OUT.mkdir(exist_ok=True)
REPO = Path("/tmp/Sonic")  # outside /kaggle/working so the output stays small
log = lambda s: print(f"[{time.time() - t0:.0f}s] {s}", flush=True)  # noqa: E731
sh = lambda *a, **k: subprocess.run(list(a), check=True, **k)  # noqa: E731

sh("git", "clone", "-q", "--depth", "1", "https://github.com/jixiaozhong/Sonic", str(REPO))
# Kaggle image is Python 3.13: Sonic's old pins (transformers 4.43 / tokenizers) do not build; use the preinstalled stack
sh(sys.executable, "-m", "pip", "install", "-q", "diffusers", "omegaconf", "einops", "librosa", "imageio", "imageio-ffmpeg")
sh(sys.executable, "-m", "pip", "list", "--format=freeze", stdout=open(OUT / "pip_freeze.txt", "w"))
log("deps ok")
from huggingface_hub import snapshot_download  # noqa: E402

ck = REPO / "checkpoints"
snapshot_download("LeonJoe13/Sonic", local_dir=str(ck))
snapshot_download("stabilityai/stable-video-diffusion-img2vid-xt", local_dir=str(ck / "stable-video-diffusion-img2vid-xt"),
                  allow_patterns=["model_index.json", "feature_extractor/*", "scheduler/*", "*/config.json", "*.fp16.safetensors"])
snapshot_download("openai/whisper-tiny", local_dir=str(ck / "whisper-tiny"),
                  allow_patterns=["*.json", "*.txt", "pytorch_model.bin", "model.safetensors"])
log("models ok: " + ", ".join(sorted(p.name for p in ck.rglob("*.pth")) + sorted(p.name for p in ck.rglob("*.pt"))))

raw = OUT / "sonic_raw.mp4"
PRE = src.parent / "sonic_raw.mp4"  # restore-only run: Sonic output from an earlier run is in the dataset
CH = int(os.environ.get("SONIC_CHUNK", "12"))  # seconds per Sonic pass; 52 s in one pass hit CUDA OOM on T4
parts = Path("/tmp/aud")
parts.mkdir(exist_ok=True)
sh("ffmpeg", "-v", "error", "-y", "-i", str(AUD), "-f", "segment", "-segment_time", str(CH), "-c", "copy", str(parts / "a%03d.wav"))
chunks = sorted(parts.glob("a*.wav"))
log(f"{len(chunks)} audio chunks of {CH} s")
code = f"""
import sys
aud, out = sys.argv[1], sys.argv[2]
from sonic import Sonic
p = Sonic(0)
for v in list(vars(p).values()):  # T4 16 GB: chunk the UNet feed-forward (OOM there at 576 px)
    u = getattr(v, "unet", v)
    if hasattr(u, "enable_forward_chunking"):
        u.enable_forward_chunking(chunk_size=1, dim=1)
        print("forward chunking on", type(u).__name__)
i = p.preprocess({str(IMG)!r}, expand_ratio=0.5)
print("faces", i["face_num"])
assert i["face_num"] > 0, "no face"
p.process({str(IMG)!r}, aud, out, min_resolution={RES}, inference_steps=25, dynamic_scale=1.0)
"""
cfg = REPO / "config" / "inference" / "sonic.yaml"
cfg.write_text(cfg.read_text().replace("decode_chunk_size: 8", "decode_chunk_size: 4"))
env = dict(os.environ, TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD="1", PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True")  # yoloface_v5m.pt is a full pickle (torch>=2.6 default refuses)
vids = []
if PRE.exists():
    chunks = []
    shutil.copy(PRE, raw)
    log("sonic_raw.mp4 given: Sonic skipped")
for a in chunks:  # one process per chunk: GPU memory is fully freed between passes
    v = Path(f"/tmp/{a.stem}.mp4")
    sh(sys.executable, "-c", code, str(a), str(v), cwd=str(REPO), env=env)
    vids.append(v)
    log(f"chunk {a.stem} done")
lst = Path("/tmp/list.txt")
lst.write_text("".join(f"file '{v}'\n" for v in vids))
vids and sh("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(AUD), "-map", "0:v", "-map", "1:a",
   "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", str(raw))
if not raw.exists():
    sys.exit("Sonic produced no video")
t_sonic = time.time() - t0
log("sonic done")

def restore():  # GFPGAN face restore at 2x, blended (weight 0.5) so the face keeps Sonic's texture and does not flicker much
    # gfpgan / basicsr are sdists that do not build on Kaggle's Python 3.13: GFPGAN v1.4 via spandrel (wheel), face crop/paste via facexlib
    sh(sys.executable, "-m", "pip", "install", "-q", "spandrel==0.4.2", "facexlib==0.3.0")
    import cv2  # noqa: E402
    import numpy as np  # noqa: E402
    import torch  # noqa: E402
    from facexlib.utils.face_restoration_helper import FaceRestoreHelper  # noqa: E402
    from spandrel import ModelLoader  # noqa: E402

    gp = Path("/tmp/GFPGANv1.4.pth")
    sh("wget", "-q", "-O", str(gp), "https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.4.pth")
    net = ModelLoader().load_from_file(str(gp)).model.cuda().eval()
    hp = FaceRestoreHelper(2, face_size=512, crop_ratio=(1, 1), det_model="retinaface_resnet50", save_ext="png", use_parse=True, device="cuda")

    @torch.no_grad()
    def enhance(fr):
        hp.clean_all()
        hp.read_image(fr)
        hp.get_face_landmarks_5(only_center_face=True, eye_dist_threshold=5)
        hp.align_warp_face()
        for c in hp.cropped_faces:
            t = torch.from_numpy(c[:, :, ::-1].copy()).permute(2, 0, 1).float().div(255).mul(2).sub(1)[None].cuda()
            o = net(t, return_rgb=False)[0][0].clamp(-1, 1).add(1).div(2).mul(255).permute(1, 2, 0).cpu().numpy()[:, :, ::-1]
            hp.add_restored_face((0.5 * o + 0.5 * c).round().astype(np.uint8))  # weight 0.5 blend
        hp.get_inverse_affine(None)
        return hp.paste_faces_to_input_image() if hp.cropped_faces else cv2.resize(fr, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)

    cap = cv2.VideoCapture(str(raw))
    fps = cap.get(cv2.CAP_PROP_FPS)
    tmp, n, vw = Path("/tmp/gfp_noaudio.mp4"), 0, None
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        o = enhance(fr)
        if vw is None:
            vw = cv2.VideoWriter(str(tmp), cv2.VideoWriter_fourcc(*"mp4v"), fps, (o.shape[1], o.shape[0]))
        vw.write(o)
        n += 1
    vw.release()
    sh("ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-i", str(AUD), "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-shortest", str(OUT / "sonic_gfpgan.mp4"))
    rep = {"res": RES, "chunks": len(chunks), "frames": n, "fps": fps, "size": [int(o.shape[1]), int(o.shape[0])], "sonic_s": round(t_sonic), "total_s": round(time.time() - t0)}
    (OUT / "report.json").write_text(json.dumps(rep))
    log(json.dumps(rep))


try:
    restore()
except Exception as e:  # keep sonic_raw.mp4 even when the restore step breaks
    log(f"GFPGAN failed: {e!r}")
    (OUT / "report.json").write_text(json.dumps({"res": RES, "sonic_s": round(t_sonic), "gfpgan_error": repr(e)}))
