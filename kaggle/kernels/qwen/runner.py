"""TEST (2026-11-30): Qwen-Image-2512 on Kaggle T4 x2, to compare with Z-Image-Turbo (kernels/images).
T4 has no FP8 and no fast bf16, and the bf16 transformer is 41 GB: so the transformer is unsloth's GGUF Q4_K_M
(13.3 GB, fp16 compute, cuda:0) + the lightx2v Lightning 8-step LoRA (no CFG). The text encoder (Qwen2.5-VL 7B,
bf16, 16.6 GB) is split over both T4s, encodes every prompt, then is freed; the VAE decodes on cuda:1 in fp32.
Writes out/<id>.png + report.json."""
import gc
import json
import math
import os
import subprocess
import sys
import time
from pathlib import Path

JOBS = []  # [{"id": "L03", "prompt": "...", "width": 1344, "height": 768}]
DIFFUSERS = "0.42.1"
REPO, REV = "Qwen/Qwen-Image-2512", "25468b98e3276ca6700de15c6628e51b7de54a26"
GGUF_REPO, GGUF_REV, GGUF = "unsloth/Qwen-Image-2512-GGUF", "899597deea5b6e8593a021684b4571e06b59ebea", "qwen-image-2512-Q4_K_M.gguf"
LORA_REPO, LORA_REV = "lightx2v/Qwen-Image-2512-Lightning", "4609161e308ce82018a42c2a0c9b107e865bb751"
LORA = "Qwen-Image-2512-Lightning-8steps-V1.0-bf16.safetensors"
STEPS, SEED = 8, 42

t0 = time.time()
if not JOBS:
    sys.exit("no jobs")
os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")
# ponytail: gguf / peft unpinned for this test; pin the versions report.json shows if Qwen gets adopted
subprocess.run([sys.executable, "-m", "pip", "install", "-q", f"diffusers=={DIFFUSERS}", "huggingface_hub", "gguf", "peft"], check=True)
# Kaggle ships torchao 0.10; peft refuses it when injecting the LoRA (needs >0.16) and nothing here uses it
subprocess.run([sys.executable, "-m", "pip", "uninstall", "-y", "-q", "torchao"])
subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv"])
import numpy as np  # noqa: E402
import torch  # noqa: E402
from huggingface_hub import hf_hub_download, snapshot_download  # noqa: E402
from importlib.metadata import version  # noqa: E402
from PIL import Image  # noqa: E402

out = Path("/kaggle/working/out")
out.mkdir(exist_ok=True)
GPUS = torch.cuda.device_count()
DEV, VAE_DEV = "cuda:0", ("cuda:1" if GPUS > 1 else "cuda:0")
report = {"gpus": GPUS, "versions": {p: version(p) for p in ("diffusers", "transformers", "gguf", "peft", "torch")},
          "gguf": GGUF, "lora": LORA, "steps": STEPS, "images": {}}


def step(msg):
    print(f"[{time.time() - t0:6.0f}s] {msg}", flush=True)


def mem():
    return [round(torch.cuda.memory_allocated(i) / 1e9, 1) for i in range(GPUS)]

MODE = {"fp32": False}  # flips to True (pure fp32 matmuls, ~3-4x slower) if the scaled fp16 path still gives NaN


def patch_gguf_linear() -> None:
    """Qwen-Image overflows fp16 (residual stream has huge outlier channels; v4 gave NaN/black for every image).
    The model runs in fp32; only the GGUF matmuls use T4's fp16 tensor cores, with exact rescaling:
    each input channel k is divided by c_k (its amax / 64, at least 1) and the matching weight column multiplied by
    c_k, so W.x is unchanged but no fp16 input overflows; an output past fp16 is redone with W / 1024, times 1024 in fp32."""
    import torch.nn.functional as F
    from diffusers.quantizers.gguf import utils as gu

    def forward(self, x):
        w = gu.dequantize_gguf_tensor(self.weight).float()
        xf = x.float()
        if MODE["fp32"]:
            y = F.linear(xf, w)
        else:
            c = (xf.detach().abs().reshape(-1, xf.shape[-1]).amax(0) / 64).clamp(min=1)
            xh, wh = (xf / c).half(), w.mul_(c).half()
            del w
            y = F.linear(xh, wh).float()
            if not torch.isfinite(y).all():  # output past fp16: shrink the weight, scale back in fp32
                y = F.linear(xh, wh / 1024).float() * 1024
        if self.bias is not None:
            y = y + self.bias.float()
        return y.to(x.dtype)

    gu.GGUFLinear.forward = forward


def split_over_gpus(tr) -> None:
    """fp32 activations + the non-quantized fp32 leftovers do not fit one T4 (OOM, 15.0 GB after load): blocks 0-29 and
    the embeddings stay on cuda:0, blocks 30-59 go to cuda:1; hooks move tensors to each module's GPU (speed is not the
    point of this comparison; the VAE shares cuda:1)."""
    def move(o, dev):
        if torch.is_tensor(o):
            return o.to(dev)
        if isinstance(o, (tuple, list)):
            return type(o)(move(x, dev) for x in o)
        if isinstance(o, dict):
            return {k: move(v, dev) for k, v in o.items()}
        return o

    def hook(m, a, k, dev=None):
        return move(a, m._dev), move(k, m._dev)
    n = len(tr.transformer_blocks)
    for name, m in tr.named_children():
        if name == "transformer_blocks":
            for i, b in enumerate(m):
                b._dev = DEV if i < n // 2 else VAE_DEV
                b.to(b._dev)
                b.register_forward_pre_hook(hook, with_kwargs=True)
        else:
            m._dev = DEV
            m.to(DEV)
            m.register_forward_pre_hook(hook, with_kwargs=True)
    for n_, pr in tr.named_parameters(recurse=False):
        pr.data = pr.data.to(DEV)


@torch.no_grad()
def run() -> None:
    from diffusers import (FlowMatchEulerDiscreteScheduler, GGUFQuantizationConfig, QwenImagePipeline,
                           QwenImageTransformer2DModel)
    from transformers import Qwen2_5_VLForConditionalGeneration
    d = snapshot_download(REPO, revision=REV, local_dir="/tmp/qwen", allow_patterns=[
        "model_index.json", "scheduler/*", "text_encoder/*", "tokenizer/*", "transformer/config.json", "vae/*"])
    g = hf_hub_download(GGUF_REPO, GGUF, revision=GGUF_REV, local_dir="/tmp/qwen_gguf")
    lora = hf_hub_download(LORA_REPO, LORA, revision=LORA_REV, local_dir="/tmp/qwen_lora")
    report["download_s"] = round(time.time() - t0, 1)
    step(f"downloaded {report['download_s']} s")

    t = time.time()
    te = Qwen2_5_VLForConditionalGeneration.from_pretrained(f"{d}/text_encoder", torch_dtype=torch.bfloat16,
                                                            device_map="balanced")
    # Lightning scheduler config (Qwen-Image-Lightning README)
    sched = FlowMatchEulerDiscreteScheduler.from_config({
        "base_image_seq_len": 256, "base_shift": math.log(3), "invert_sigmas": False, "max_image_seq_len": 8192,
        "max_shift": math.log(3), "num_train_timesteps": 1000, "shift": 1.0, "shift_terminal": None,
        "stochastic_sampling": False, "time_shift_type": "exponential", "use_beta_sigmas": False,
        "use_dynamic_shifting": True, "use_exponential_sigmas": False, "use_karras_sigmas": False})
    pipe = QwenImagePipeline.from_pretrained(d, transformer=None, text_encoder=te, scheduler=sched,
                                             torch_dtype=torch.float16)
    embeds = {}
    for j in JOBS:  # all prompts first, then free the text encoder (both T4s)
        pe, pm = pipe.encode_prompt(prompt=j["prompt"], device=DEV)
        embeds[j["id"]] = (pe.to("cpu", torch.float32), None if pm is None else pm.cpu())  # None = all-ones mask
    pipe.text_encoder = None
    del te
    gc.collect()
    torch.cuda.empty_cache()
    report["encode_s"] = round(time.time() - t, 1)
    step(f"prompts encoded {report['encode_s']} s, GPU {mem()} GB")

    t = time.time()
    tr = QwenImageTransformer2DModel.from_single_file(
        g, quantization_config=GGUFQuantizationConfig(compute_dtype=torch.float32), torch_dtype=torch.float32,
        config=d, subfolder="transformer")
    patch_gguf_linear()
    pipe.transformer = tr
    pipe.load_lora_weights(lora)
    split_over_gpus(tr)
    pipe.vae.to(VAE_DEV, dtype=torch.float32)
    pipe.vae.enable_tiling()
    report["load_s"] = round(time.time() - t, 1)
    step(f"ready {report['load_s']} s, GPU {mem()} GB")

    for j in JOBS:
        t = time.time()
        torch.cuda.reset_peak_memory_stats(DEV)
        try:
            pe, pm = embeds[j["id"]]
            img = generate(pipe, pe, pm, j)
            if not np.isfinite(img).all() or img.max() < 0.02:
                if MODE["fp32"]:
                    raise FloatingPointError("NaN/black image")
                MODE["fp32"] = True  # scaled fp16 failed: this and every later image in plain fp32
                step(f"{j['id']} NaN with scaled fp16 -> fp32")
                img = generate(pipe, pe, pm, j)
            if not np.isfinite(img).all() or img.max() < 0.02:
                raise FloatingPointError("NaN/black image")
            Image.fromarray((img * 255).round().clip(0, 255).astype("uint8")).save(out / f"{j['id']}.png")
            report["images"][j["id"]] = {"s": round(time.time() - t, 1), "w": j["width"], "h": j["height"],
                                         "fp32": MODE["fp32"],
                                         "peak_gpu_gb": round(torch.cuda.max_memory_allocated(DEV) / 1e9, 1)}
        except Exception as e:  # one bad image must not stop the others
            report["images"][j["id"]] = {"error": f"{type(e).__name__}: {e}"[:300]}
        step(f"{j['id']} {report['images'][j['id']]}")


def generate(pipe, pe, pm, j):
    lat = pipe(prompt_embeds=pe.to(DEV), prompt_embeds_mask=None if pm is None else pm.to(DEV), true_cfg_scale=1.0,
                       num_inference_steps=STEPS, width=j["width"], height=j["height"], output_type="latent",
                       generator=torch.Generator(DEV).manual_seed(SEED)).images
    return decode(pipe, lat.to(VAE_DEV), j["width"], j["height"])


def decode(pipe, lat, w, h):
    """The pipeline's own decode step, run on the VAE's GPU (cuda:0 is full with the transformer)."""
    vae = pipe.vae
    lat = pipe._unpack_latents(lat, h, w, pipe.vae_scale_factor).to(vae.dtype)
    mean = torch.tensor(vae.config.latents_mean).view(1, vae.config.z_dim, 1, 1, 1).to(lat.device, lat.dtype)
    std = torch.tensor(vae.config.latents_std).view(1, vae.config.z_dim, 1, 1, 1).to(lat.device, lat.dtype)
    img = vae.decode(lat * std + mean, return_dict=False)[0][:, :, 0]
    return pipe.image_processor.postprocess(img, output_type="np")[0]


try:
    run()
except Exception as e:  # report.json must exist even on failure
    import traceback
    traceback.print_exc()
    report["error"] = f"{type(e).__name__}: {e}"[:500]
report["total_s"] = round(time.time() - t0, 1)
(out / "report.json").write_text(json.dumps(report, indent=1))
print(json.dumps(report, indent=1))
