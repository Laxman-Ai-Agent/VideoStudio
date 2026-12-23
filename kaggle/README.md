# kaggle/: run heavy GPU stages on Kaggle (optional add-on)

Everything Kaggle-related lives in this folder. The main pipeline (`tools/`, `studio.cmd`) does not depend on it.
To remove: delete this folder and the `kaggle/` lines in `.gitignore`.

## Flow (audio only, no Gemini JSON)
1. Kaggle GPU: Whisper large-v3 transcribes the audio (Telugu + English).
2. Claude fixes the words (English words in English script, Telugu in Telugu, meaning fits the content) and
   writes a Gemini-style JSON (`scenes -> words`).
3. Local `pipeline.align_mms` fixes the word timings against the audio.
Without Kaggle: the user gives audio + Gemini JSON and only step 3 runs.

## Setup (done once)
- Token: Kaggle -> Settings -> API -> create token; save the token text as `kaggle/access_token` (no extension).
  Git-ignored. Never paste it in chat or code.
- CLI: `uv venv .venv --python 3.12` then `uv pip install --python .venv/Scripts/python.exe -r requirements.lock.txt`
  (kaggle 2.2.5 needs `six`, which it does not declare).
- Use: `kaggle\kg.cmd <kaggle args>`, e.g. `kaggle\kg.cmd kernels list --mine`.

## Models (no uploads from this PC: home upload is ~2 MB/s, Kaggle downloads 3 GB in seconds)
- `kernels/whisper-model/`: CPU-only private kernel `laxmand7221/videostudio-whisper-model`. It downloads
  faster-whisper large-v3 (same pinned snapshot as the local cache) into its output. GPU kernels list it in
  `kernel_sources`, so the model is mounted under `/kaggle/input/` and GPU time never downloads it.
  Re-run: `kg.cmd kernels push -p kaggle\kernels\whisper-model` (CPU, no GPU quota).

## Transcribe on Kaggle GPU
`kaggle\run.cmd 07 [08 ...]` (tools venv python): audio -> 16 kHz mono FLAC -> private dataset `videostudio-audio`
-> GPU kernel `videostudio-transcribe` (runs the local `tools/pipeline/transcribe.py` code, CUDA float16)
-> `projects/NN/work/whisper.json`, checkpointed as stage `transcribe` (same key as `studio run`, so studio
does not re-transcribe locally; finished projects are skipped here without using the GPU). Several projects = one run.
Kernel pins faster-whisper 1.2.1 + av 15.1.0 (Kaggle's newer av breaks it) and preloads pip CUDA 12 cuBLAS/cuDNN
(the Kaggle image has no libcublas.so.12). First test (07 audio, 77 s): 121 s on a T4, ~140 s GPU session,
~170 s wall clock; local CPU was ~10 min. Scratch files: `kaggle/.work/` (git-ignored).
Resume: a rerun with the same files reuses the last Kaggle run (`.work/last_push.json`): still running -> wait,
finished -> download only; no second upload or GPU run. Failed or cancelled runs are pushed again. Test: `kaggle/test_run.py`.

## Images on Kaggle GPU (Z-Image-Turbo, test 2026-11-10)
`kaggle\images.cmd 01 A010 A023 A024 --out kaggle\.work\zimage-test` (no `--out`: writes `projects/NN/work/generated/<id>.png`
for `studio.cmd assets NN`). Model: Tongyi-MAI/Z-Image-Turbo, Apache-2.0 (commercial use OK), 9 steps, guidance 0.
Kernel `kernels/images` downloads the weights from Hugging Face inside the GPU run (~155 s); never mount weights from
other kernels' outputs (reading ~20 GB from mounted outputs took 25+ min). T4 has no fast bf16, and plain fp16 gives
black/NaN images; `fp16_fix` in the runner divides the inputs of `to_v` and `w3` in every block by 256 (each branch ends
in an RMSNorm, so the result is unchanged) -> fp16 works: ~43 s per 1344x768 image, peak 15.1 GB of the T4's 15.6 GB.
(bf16 split over both T4s with accelerate also worked: ~255 s per image.) Text encoder needs `torch.no_grad()` (else OOM).
Both T4s generate in parallel (2nd transformer copied GPU-to-GPU, no extra CPU RAM): ~40 s per image per GPU,
so ~20 s per image overall. Per run: ~160 s download + ~145 s load (setup ~5 min), then ~20 s per image. Free test
prompts: `kaggle\images.cmd kaggle\.worknimals.json` ([{id, prompt, aspect_ratio}], images to `.work/animals/`). Several projects in ONE run: `kaggle\zumba_batch.py OUT.json <proj>/work/kaggle_x.json ...` then `images.cmd OUT.json` (each item's `out` routes it to its project's assets/ai). Resume key = runner code + jobs (`.work/images_last_push.json`).

## GPU quota rules
- Long `QUEUED`: check `kaggle\kg.cmd quota` first (weekly GPU hours, refresh time). Quota fine = Kaggle's shared T4 x2 queue (the only GPU shape now; P100 retired). Waits seen: 10 min to 3.8 h, 2026-12-07 over 5 h. Re-pushing loses the place in the queue.
- Fail fast: the kernel checks inputs before installing or loading anything (a failed test cost ~27 s of GPU).
- Models come from the CPU model kernel (no download on GPU time); pip installs take ~15 s.
- One batch run for many audio files; skip files already done (content hash); save per file.

## Face swap on Kaggle CPU (Mythology epic test, 2026-12-02)
`kaggle\faceswap.cmd <project folder>`: `work/faceswap.json` (or `<fmt>/work/faceswap.json`) = `[{"target": "E01", "masters": ["M01", "M02"]}]`.
Uploads dataset `videostudio-faceswap` (masters from `assets/masters`, stills from `assets/ai`), runs CPU kernel `kernels/faceswap`
(no GPU quota, so it never waits behind a GPU job): InsightFace buffalo_l finds the faces, each master goes to the face most like it
(ArcFace cosine, greedy), inswapper_128 pastes it. Output `assets/ai_fs/<id>.png` + `report.json` (similarity before / after); originals stay.
Models are NON-COMMERCIAL research licences (docs/LIBRARIES.md): test only, not for monetised uploads.

## Qwen-Image-2512 vs Z-Image-Turbo (comparison 2026-12-02)
Same 7 Mythology prompts (J12, K01-K12), 1344x768, seed 42; page `kaggle/.work/compare/compare.html`. Qwen (`kernels/qwen`: GGUF Q4_K_M + Lightning 8-step LoRA,
fp32 activations with scaled fp16 GGUF matmuls, no NaN) needed the transformer split over both T4s (blocks 0-29 cuda:0, 30-59 cuda:1; one GPU hit OOM at 15.0 GB):
~138 s per image, one at a time, ~1312 s run (setup ~345 s). Z-Image-Turbo: ~38 s per image per GPU, both GPUs in parallel (~535 s run).
Look: Qwen follows the prompt better (details such as the tear drop, Ravana's arms/swords, Sita, crowd) and is sharper; Z-Image is softer, more filmic, misses small details.

## Lip-sync presenter on Kaggle T4 (Point Nemo test, 2026-12-10)
`kaggle\lipsync.cmd <project folder> [9x16]`: needs `<fmt>/work/lipsync/image.png` (3:4 head+shoulders crop, face big) + `audio.wav` (16 kHz mono).
Kernel `kernels/lipsync`: Sonic (SVD-XT, fp16, min_resolution 576, 25 steps, RIFE to 25 fps) then GFPGAN v1.4 2x (weight 0.5).
Output `<fmt>/work/lipsync/out/` sonic_raw.mp4 + sonic_gfpgan.mp4 + report.json. Sonic is NON-COMMERCIAL (CC BY-NC-SA 4.0).
Single photo needs Sonic-type models; MuseTalk / LatentSync only re-mouth an existing video (a still stays frozen).

## English narration (VibeVoice, 2026-12-23)
`kaggle\tts.cmd <script folder> [...] [--voice Frank]`: 16x9/script.txt + 9x16/short.txt -> script.mp3 / short.mp3 + `<voice>/01.wav` + report.json.
Pieces of ~900 characters, up to 4 seeds each, Whisper turbo picks the take with the fewest wrong words. An existing mp3 is skipped (delete it to redo).
003 + 004 (15 min of audio): ~10-15 min on T4 x2. Pauses over 0.8 s are shortened; documentary pauses come later in the pipeline.
Voices: Frank, Carter, Davis, Mike, Emma, Grace (US), Samuel (Indian English). English only.

## Blender hero shots (2026-12-23)
`kaggle\blender.cmd <project folder> B01 [B02] [--final] [--fmt 9:16]`. Kernel `kernels/blender` downloads the official Blender 4.5 LTS (checksum pinned,
setup ~40 s). Preview = CPU kernel, 3 frames at half size (~105 s a frame, no GPU quota). Final = both T4s with OptiX, 128 samples + OIDN: ~28 s a frame
per GPU, 150 frames in 2120 s. One shot failing does not stop the other. A rerun joins the pushed job. Test: `kaggle/test_blender.py`.
