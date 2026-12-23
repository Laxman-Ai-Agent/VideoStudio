"""Runs on Kaggle: official Blender 4.5 LTS (checksum verified), headless Cycles. kaggle/blender.py fills CFG.
preview = 3 half-size frames per shot on the free CPU, final = every frame, split over both T4s (~28 s a frame each)."""
import glob
import hashlib
import json
import os
import subprocess
import time
import urllib.request

CFG = {}  # {"mode", "w", "h", "shots": [{"id", "code"}]}
URL = "https://download.blender.org/release/Blender4.5/blender-4.5.18-linux-x64.tar.xz"
SHA = "1109ac2261edee8d1074283ddefc6f150a7590e1d6c73ac00144ce64cc81ffad"
LIBS = "libxi6 libxxf86vm1 libxfixes3 libxrender1 libxkbcommon0 libsm6 libice6 libgl1 libegl1"
LIMIT = 75 * 60  # s per shot, then it is given up
OUT = "/kaggle/working"
HEAD = "import bpy, sys\nbpy.ops.wm.read_factory_settings(use_empty=True)\n"
# after the shot's own code: only technical settings, never the look
TAIL = r'''
import sys
_out, _i, _n, _dev, _w, _h = sys.argv[sys.argv.index("--") + 1:]
_s = bpy.context.scene; _r = _s.render; _c = _s.cycles; _gpu = _dev == "GPU"; _s.frame_start = 1
assert _s.camera, "the shot sets no scene camera"
open(_out + "/total.txt", "w").write(str(_s.frame_end))
_r.engine = "CYCLES"; _r.resolution_x, _r.resolution_y, _r.fps = int(_w), int(_h), 30; _r.resolution_percentage = 100 if _gpu else 50
_r.use_persistent_data = True; _r.image_settings.file_format = "PNG"; _r.filepath = _out + "/f_"
_c.samples = 128 if _gpu else 40; _c.use_adaptive_sampling = True; _c.adaptive_threshold = .02
_c.use_denoising = True; _c.denoiser = "OPENIMAGEDENOISE"; _c.caustics_reflective = _c.caustics_refractive = False; _c.sample_clamp_indirect = 6
if _gpu:
    _p = bpy.context.preferences.addons["cycles"].preferences
    for _k in ("OPTIX", "CUDA"):
        try: _p.compute_device_type = _k; _p.get_devices()
        except Exception as e: print(_k, e); continue
        _on = [d for d in _p.devices if d.type == _k]
        for d in _p.devices: d.use = d in _on
        if _on: _c.device = "GPU"; _c.denoising_use_gpu = True; print("DEVICE", _k); break
    else: raise SystemExit("Blender sees no GPU")
    _s.frame_start += int(_i); _s.frame_step = int(_n)
else:
    _s.frame_step = max(1, (_s.frame_end - 1) // 2)
bpy.ops.render.render(animation=True)
'''


def sh(cmd):
    return subprocess.run(cmd, shell=True, capture_output=True, text=True)


def shot(s, mode, gpus, w, h):
    t, d, n = time.time(), f"/tmp/f/{s['id']}", max(1, len(gpus)) if mode == "final" else 1
    os.makedirs(d, exist_ok=True)
    open(f"{d}/shot.py", "w").write(HEAD + s["code"] + TAIL)
    ps = [subprocess.Popen(["/tmp/b/blender", "-b", "--python-exit-code", "3", "-P", f"{d}/shot.py", "--", d, str(i), str(n),
                            "GPU" if mode == "final" else "CPU", str(w), str(h)], stdout=open(f"{d}/{i}.log", "w"), stderr=subprocess.STDOUT,
                           env=dict(os.environ, CUDA_VISIBLE_DEVICES=str(i))) for i in range(n)]
    r = {"id": s["id"], "error": ""}
    try:
        codes = [p.wait(timeout=max(1, LIMIT - (time.time() - t))) for p in ps]
    except subprocess.TimeoutExpired:
        [p.kill() for p in ps]
        codes = ["timeout"]
    frames = sorted(glob.glob(f"{d}/f_*.png"))
    want = 3 if mode == "preview" else int(open(f"{d}/total.txt").read()) if os.path.exists(f"{d}/total.txt") else -1
    if any(codes) or len(frames) < want or not frames:
        r["error"] = f"exit {codes}, {len(frames)}/{want} frames: " + open(f"{d}/0.log").read()[-1500:]
    elif mode == "preview":
        ins = " ".join(f"-i {f}" for f in frames[:3])
        r["error"] = sh(f"ffmpeg -y -v error {ins} -filter_complex {'hstack' if h > w else 'vstack'}=3 -q:v 3 {OUT}/{s['id']}.jpg").stderr[-300:]
    else:
        r["error"] = sh(f"ffmpeg -y -v error -framerate 30 -i {d}/f_%04d.png -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p "
                        f"-colorspace bt709 -color_primaries bt709 -color_trc bt709 {OUT}/{s['id']}.mp4").stderr[-300:]
    return {**r, "frames": len(frames), "seconds": round(time.time() - t)}


def main():
    gpus = sh("nvidia-smi -L").stdout.strip().splitlines()
    if CFG["mode"] == "final" and not gpus:
        raise SystemExit("no GPU in this session")
    urllib.request.urlretrieve(URL, "/tmp/b.tar.xz")
    if hashlib.sha256(open("/tmp/b.tar.xz", "rb").read()).hexdigest() != SHA:
        raise SystemExit("Blender download: wrong checksum")
    sh("mkdir -p /tmp/b && tar xf /tmp/b.tar.xz -C /tmp/b --strip-components=1")
    sh(f"apt-get update -qq; apt-get install -y -qq {LIBS}")
    rep = [shot(s, CFG["mode"], gpus, CFG["w"], CFG["h"]) for s in CFG["shots"]]
    json.dump(rep, open(f"{OUT}/report.json", "w"))
    print(json.dumps(rep))


if __name__ == "__main__":
    main()
