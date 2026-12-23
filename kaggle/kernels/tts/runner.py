"""Runs on Kaggle T4 x2. kaggle/tts.py fills CONFIG: {"voice": "en-Frank_man", "chunks": {key: text}}.
VibeVoice-Realtime-0.5B (MIT) speaks each chunk; Whisper turbo reads it back and the take with the fewest wrong words
is kept (up to TAKES seeds, stops at GOOD). Writes <key>.wav (24 kHz mono) + report_<gpu>.json."""
import difflib
import json
import os
import subprocess
import sys
import time
from pathlib import Path

CONFIG = json.loads(r'''__CONFIG__''')
REPO, SHA = Path("/tmp/VibeVoice"), "__SHA__"
TTS, ASR = "microsoft/VibeVoice-Realtime-0.5B", "openai/whisper-large-v3-turbo"
OUT, TAKES, GOOD, SR = Path("/kaggle/working"), 4, 0.01, 24000
sh = lambda *a, **k: subprocess.run(list(a), check=True, **k)  # noqa: E731


def wrong_words(want: str, got: str) -> tuple[float, list[str]]:
    a, b = want.split(), got.split()
    ops = [o for o in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if o[0] != "equal"]
    n = sum(max(i2 - i1, j2 - j1) for _, i1, i2, j1, j2 in ops)
    return n / max(1, len(a)), [f"{' '.join(a[i1:i2])} -> {' '.join(b[j1:j2])}" for _, i1, i2, j1, j2 in ops]


def worker(gpu: int, count: int) -> None:
    import copy

    import librosa
    import soundfile as sf
    import torch
    from transformers import pipeline
    from vibevoice.modular.modeling_vibevoice_streaming_inference import VibeVoiceStreamingForConditionalGenerationInference
    from vibevoice.processor.vibevoice_streaming_processor import VibeVoiceStreamingProcessor

    proc = VibeVoiceStreamingProcessor.from_pretrained(TTS)
    model = VibeVoiceStreamingForConditionalGenerationInference.from_pretrained(
        TTS, torch_dtype=torch.bfloat16, device_map="cuda", attn_implementation="sdpa")  # T4 has no flash attention 2
    model.eval()
    model.set_ddpm_inference_steps(num_steps=5)
    # presets in the pinned official repo hold transformers objects, weights_only=True refuses them
    preset = torch.load(REPO / "demo/voices/streaming_model" / f"{CONFIG['voice']}.pt", map_location="cuda", weights_only=False)
    asr = pipeline("automatic-speech-recognition", ASR, torch_dtype=torch.float16, device="cuda")
    report = {}
    for key, text in sorted(CONFIG["chunks"].items())[gpu::count]:
        best = None
        for seed in range(TAKES):
            t0 = time.time()
            torch.manual_seed(seed)
            x = proc.process_input_with_cached_prompt(text=text, cached_prompt=preset, padding=True, return_tensors="pt",
                                                      return_attention_mask=True)
            x = {k: v.to("cuda") if torch.is_tensor(v) else v for k, v in x.items()}
            o = model.generate(**x, max_new_tokens=None, cfg_scale=1.5, tokenizer=proc.tokenizer, verbose=False,
                               generation_config={"do_sample": False}, all_prefilled_outputs=copy.deepcopy(preset))
            wav = o.speech_outputs[0].float().cpu().numpy().squeeze()
            heard = asr({"raw": librosa.resample(wav, orig_sr=SR, target_sr=16000), "sampling_rate": 16000},
                        return_timestamps=True, generate_kwargs={"language": "en", "task": "transcribe"})["text"]
            err, diff = wrong_words(asr.tokenizer.normalize(text), asr.tokenizer.normalize(heard))
            print(f"gpu{gpu} {key} seed {seed}: {len(wav) / SR:.1f} s, wrong {err:.3f}, {time.time() - t0:.0f} s {diff}", flush=True)
            if best is None or err < best[0]:
                best = (err, diff, seed, wav, heard)
            if err <= GOOD:
                break
        sf.write(OUT / f"{key}.wav", best[3], SR)
        report[key] = {"wrong": round(best[0], 4), "diff": best[1], "seed": best[2], "heard": best[4]}
        (OUT / f"report_{gpu}.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), "utf-8")


if len(sys.argv) == 3 and sys.argv[1].isdigit():
    worker(int(sys.argv[1]), int(sys.argv[2]))
else:
    sh("git", "clone", "-q", "https://github.com/microsoft/VibeVoice", str(REPO))
    sh("git", "-C", str(REPO), "checkout", "-q", SHA)
    sh(sys.executable, "-m", "pip", "install", "-q", "-e", f"{REPO}[streamingtts]")
    from huggingface_hub import snapshot_download
    snapshot_download(TTS)
    snapshot_download(ASR, allow_patterns=["*.json", "*.txt", "model.safetensors"])
    n = max(1, subprocess.run(["nvidia-smi", "-L"], capture_output=True, text=True).stdout.count("GPU "))
    me = Path("/tmp/worker.py")
    me.write_text(Path(__file__).read_text("utf-8"), "utf-8")
    ps = [subprocess.Popen([sys.executable, str(me), str(i), str(n)], env={**os.environ, "CUDA_VISIBLE_DEVICES": str(i),
                           "TQDM_DISABLE": "1", "PYTHONPATH": str(REPO)}) for i in range(n)]
    if any([p.wait() for p in ps]):
        sys.exit("a worker failed")
