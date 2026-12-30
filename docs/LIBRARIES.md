# Library registry

One responsibility per library. Check this table before adding anything. Add the row in the same commit as the dependency.

Evaluation checklist for a new library: license (MIT/Apache/BSD ok; AGPL/custom needs review) · release or commit in the last 6 months · works on Windows + CPU · dependency weight · not duplicating a row below · 5-minute trial in a scratch folder.

| Library | Version | License | Owner module | Responsibility | Why |
|---|---|---|---|---|---|
| pydantic | 2.14.3 | MIT | contracts | validate every file passed between modules | standard, stops bad data at stage boundaries |
| pytest (dev) | 8.4.2 | MIT | tests | test runner | standard |
| hyperframes | 0.9.19 | Apache-2.0 | engines/hyperframes | HTML/GSAP compositions -> MP4; `inspect` = layout check (pipeline/layout.py) | open license, built for agent workflows, uses system Chrome |
| faster-whisper | 1.2.1 | MIT | transcribe | Whisper large-v3 int8 on CPU, word timestamps | 4x faster than openai-whisper on CPU, no torch |
| ctranslate2 (via faster-whisper) | 4.8.5 | MIT | transcribe | inference backend | pulled by faster-whisper |
| transformers (group `match`, optional; torch 2.8.0 shared with `align`) | 4.57.6 | Apache-2.0 | clipmatch | CLIP `openai/clip-vit-base-patch32` (~600 MB in `tools/models/huggingface`, first load ~4 min): image / text vectors to match drop/ files with scene queries, locally | cosine scores: matches 0.21-0.25, unrelated 0.13-0.18 on Whisk pictures; pulls huggingface-hub 0.36, tokenizers, safetensors |
| Depth-Anything-V2-Small model (via transformers above, no new library) | depth-anything/Depth-Anything-V2-Small-hf | Apache-2.0 (Small only; Base/Large are CC-BY-NC) | pipeline/depth.py, tools/depth.py | depth maps for 2.5D parallax of stills (WKDepth), CPU ~1-2 s a picture, ~100 MB in tools/models/huggingface | transformers + torch were already installed for clipmatch / align_mms |
| FluidSynth (binary, not pip) | 2.6.4 win10-x64 (GitHub FluidSynth/fluidsynth release) | LGPL-2.1 (called as a separate exe) | tools/midi_bgm.py | render per-video MIDI music to WAV | user BGM rules 2026-12-18: no bare synth tones; in `_library/fluidsynth/` (gitignored, re-download on a new machine) |
| GeneralUser GS SoundFont | 2.0.3 (github mrbumpy409/GeneralUser-GS, 32 MB) | free for private + commercial music | tools/midi_bgm.py | instruments for FluidSynth (e-piano 4, pads 88-95, strings 48) | licence allows profit from recordings; `_library/soundfonts/` |
| Earshot (own venv, not in uv.lock) | 1.0.0, commit 613c867 (github Leonxlnx/earshot; the PyPI name is another project) | MIT; rendered sounds free for commercial use, sources CC0 / public domain | tools/pipeline/earshot.py | real scene sounds (doors, steps, rain, wind, risers) for `params.cues` | user 2026-12-30; `_library/earshot/` (gitignored), CPU, no models installed |
| torch + torchaudio (group `align`, optional) | 2.8.0 | BSD | align_mms | MMS_FA forced aligner: word timings for a given text (`torchaudio.pipelines.MMS_FA`, model 1.26 GB in `tools/models/torch`) | measured sentence starts within 0.05 s of the audio pauses on 07 (Whisper ~0.5 s early); 2.8 still has `forced_align`. MODEL IS CC-BY-NC 4.0: user's own experiments only (user's choice, 2026-11-09) |
| uroman (group `align`) | 1.3.1.1 | Apache-2.0 | align_mms | romanise Telugu for the aligner's a-z vocabulary | the romaniser MMS was trained with; pure Python |
| av / PyAV (via faster-whisper) | 15.1.0 | BSD-3 | transcribe | audio decode | pinned `15.*`: av 19 dropped `metadata_errors`, faster-whisper 1.2.1 crashes. Unpin when faster-whisper fixes it |
| GSAP (bundled by hyperframes) | 3.15.0 | GSAP standard license (free, incl. commercial) | templates | template animation timelines | ships inside hyperframes (`dist/vendor/npm/gsap@3.15.0`), copied into each scene build; no CDN, no extra install |
| esbuild (via hyperframes) | 0.28.2 | MIT | engines/hyperframes | bundler HyperFrames needs | install script approved in package.json `allowScripts` |
| rembg | 2.0.87 | MIT | prepare | subject cut-out for fake parallax (CPU) | standard, CPU-only works; model `silueta` (43 MB) in `tools/models/rembg` via `U2NET_HOME`, override with env `STUDIO_REMBG_MODEL` |
| Pillow (via rembg) | 13.0.0 | MIT-CMU | prepare | mask math, blur, PNG write for the layers (never Telugu text; ASCII handles of the channel watermarks, pipeline/watermark.py) | already pulled by rembg |
| numpy (via rembg / onnxruntime) | 2.5.4 | BSD-3 | grade | colour correction maths of stills (exposure, S-curve, split toning) with Pillow; clips graded by ffmpeg `eq` + `colorbalance` | already installed; no new library (2026-11-11) |
| scipy, scikit-image, pymatting, numba, pooch (via rembg) | locked in uv.lock | BSD/MIT | prepare | rembg internals | not used directly |
| scipy (via rembg) | locked in uv.lock | BSD-3 | project music scripts, thumb.py, sfx_gen.py (wav write) | thumbnail watermark fill; Butterworth filters (sfx_gen; per-video music now uses tools/midi_bgm.py + FluidSynth) | already installed; no new library (2026-11-29) |
| onnxruntime (via faster-whisper) | 1.31.1 | MIT | transcribe, prepare | inference for VAD and rembg | already installed, rembg needs no extra |
| remotion, @remotion/bundler, @remotion/renderer | 4.0.541 | Remotion License: free for individuals and companies of up to 3 people; bigger companies need a paid company license (remotion.dev/license) | engines/remotion | second render engine (React -> MP4) | isolated in `tools/engines/remotion` with its own lockfile; renders with system Chrome (`chromeMode: chrome-for-testing`), no browser download |
| @remotion/cli | 4.0.541 | Remotion License (as above) | engines/remotion | Remotion Studio (`remotion.cmd`, `studio.mjs`) for previewing Remotion templates | dev preview only; render.mjs does not use it |
| react, react-dom | 19.3.1 | MIT | engines/remotion | Remotion components | required by Remotion |
| @remotion/three, @remotion/media-utils, @remotion/motion-blur | 4.0.541 | Remotion License (as above) | engines/remotion | ThreeCanvas 3D peaks, voice-amplitude glow (useAudioData/visualizeAudio), CameraMotionBlur on fast moves | EDITING_RULES 11 (user, 2026-12-18); always same version as remotion |
| three, @types/three | 0.187.0 | MIT | engines/remotion | 3D scenes inside ThreeCanvas | peer of @remotion/three |
| @react-three/fiber | 9.8.2 | MIT | engines/remotion | React renderer for three (ThreeCanvas needs it) | peer of @remotion/three, pinned |
| flubber, @types/flubber | 0.4.2 / 0.4.0 | MIT | engines/remotion | SVG path morphing driven by spring() | EDITING_RULES 11; 2-3 wow moments per video |
| google-auth (+ cryptography, pyasn1; requests already installed) | 2.62.2 | Apache-2.0 | upload_sheet | service-account login + HTTP session for the Google Sheets API (upload-path sheet) | official Google auth library; no extra Sheets client needed, the API is two REST calls |
| esbuild (via @remotion/bundler) | 0.28.1 | MIT | engines/remotion | bundler internals | own copy, never shared with HyperFrames |

## External tools (system-wide)
| Tool | Version | Used for |
|---|---|---|
| Python | 3.12.10 | pipeline runtime |
| Node.js | 24.19.0 | render engines |
| FFmpeg / FFprobe | 9.0.2 | cut, mix, loudness, encode, probe |
| Git | 2.55.0 | version control |
| Google Chrome | system | HyperFrames rendering, storyboard + asset contact sheet screenshots (headless) |
| uv | system | Python env + lockfile |

## Data
| Data | Version | License | Owner | Used for |
|---|---|---|---|---|
| Natural Earth admin-0 countries 10m, India point of view (`ne_10m_admin_0_countries_ind`) + admin-1 states 50m | natural-earth-vector master, 2026-11-07 | public domain | templates/map (`map.js`, built by `make_data.py`, simplified to 0.04°/0.02°) | offline map outlines, no tiles or API key |
| 24 Telugu font families from Google Fonts (`_brand/fonts/<Family>/`, catalog in `_brand/fonts/README.md`) | google/fonts main, 2026-11-07 | SIL OFL 1.1 (free, commercial ok, `OFL.txt` kept per family) | render (`font_css`) | brand fonts loaded by @font-face, no Windows install; git-ignored like the rest of `_brand/` |
| 13 English font families (Poppins, Montserrat, Inter, Oswald, Bebas Neue, Anton, Archivo Black, Playfair Display, DM Serif Display, Instrument Serif, Caveat, Pacifico, Bangers) | google/fonts main, 2026-11-08 | SIL OFL 1.1 (`OFL.txt` per family) | render (`font_css`) | same folder-per-family store as the Telugu fonts; catalog in `_brand/fonts/README.md` |
| lottie-web (SVG player, vendored in `tools/templates/lottie/lottie.min.js`) | 5.13.0 | MIT | templates/lottie | plays Lottie JSON frame-exactly from the GSAP timeline | standard player, one file, no npm install |
| three.js UMD build + GLTFLoader (vendored in `tools/templates/moon_kit/three.min.js`, `GLTFLoader.js`) | 0.147.0 | MIT | templates/moon_kit | 3D scenes (Moon globe, rover glTF, flight paths) rendered per frame from the GSAP timeline | last release with a global UMD build + examples/js loaders (plain script tags, no bundler); user OK 2026-11-15 |
| Lucide icons (`lucide-static`, only icons/*.svg + tags.json in `_library/icons/lucide`, not in git) | 1.88.0 | ISC | tools/icons.py | line icons for written scenes (medical, science, tech); `icons.py pack KIT names` puts only the named icons into the video's kit (`WKViz.icon`) | 2500+ consistent stroke icons, recolourable (currentColor) and drawable (stroke draw-on); one icon set, Simple Icons stays for brand logos only |

## Free online sources (no key, no cost)
| Source | Used for | License of what we fetch |
|---|---|---|
| Wikidata + Wikimedia Commons (`providers.entity`) | exact person photo (P18) / brand logo (P154) from `params.entity` | per file (CC BY / CC BY-SA / public domain), kept in credits |
| Simple Icons CDN (`providers.simple_icon`) | brand icon fallback for logo scenes, rendered to a transparent PNG | CC0 data; trademarks stay with their owners |
| Google animated Noto emoji (`providers.noto_lottie`) | Lottie icons from `params.lottie` emoji | CC BY 4.0, credited |
| kaggle (+ six) | 2.2.5 (1.17.0) | Apache-2.0 (MIT) | kaggle/ (own venv, optional) | Kaggle API: datasets, GPU notebooks, outputs | official CLI; lets Claude run GPU jobs without a browser; `six` is an undeclared dependency |
| spandrel + Real-ESRGAN x2plus weights (Kaggle GPU kernel only, never local) | 0.4.1 + v0.2.1 | MIT + BSD-3-Clause (weights commercial OK) | kaggle/kernels/images/runner.py (UPSCALE) | AI stills x2 (1344x768 -> 2688x1536) after Z-Image, sharper full-screen photos and zooms | spandrel loads ESRGAN weights with plain torch (basicsr breaks on new torchvision); UPSCALE = 1 turns it off |
| insightface + onnxruntime (Kaggle CPU kernel only, never local) | 0.7.3 + 1.20.1 | MIT code; MODELS buffalo_l + inswapper_128 are NON-COMMERCIAL research only | kaggle/faceswap.py (kernels/faceswap) | Mythology epic test: paste locked master portraits onto AI stills (character consistency) | user's choice 2026-12-02 to test it on the Ramayana sample; commercial / monetised upload needs another swap model or none |
| Sonic (git clone, Kaggle GPU kernel only) + diffusers / transformers / huggingface_hub + GFPGAN via spandrel + facexlib | main @ run time, 0.29.0 / 4.43.2 / 0.25.2, spandrel 0.4.2 + facexlib 0.3.0 (GFPGAN v1.4 weights; gfpgan/basicsr sdists do not build on Kaggle Py 3.13) | Sonic CC BY-NC-SA 4.0 = NON-COMMERCIAL (SVD-XT community licence); GFPGAN Apache-2.0, spandrel + facexlib MIT | kaggle/lipsync.py (kernels/lipsync) | talking presenter from one portrait + narration (head motion, blinks, lips); GFPGAN 2x face restore | user's choice 2026-12-10 (Point Nemo 9x16 test); monetised use needs a commercial Sonic licence or Hallo2 (MIT) |
| VibeVoice-Realtime-0.5B (git clone, Kaggle GPU kernel only) + whisper-large-v3-turbo via transformers | commit 16fb2cb + weights @ run time | MIT (Microsoft's model card calls it a research model and advises more testing before commercial use); Whisper turbo MIT | kaggle/tts.py (kernels/tts) | English narration with preset voices, words checked by Whisper | user's choice 2026-12-23 (Frank, Deep Think 003 + 004); output carries an inaudible watermark |
| Blender (official linux-x64 build, Kaggle kernels only, never local) | 4.5.18 LTS (sha256 pinned) | GPL-3.0 (called as a separate program; the renders are ours, commercial OK) | kaggle/blender.py (kernels/blender) | 3D hero shots: bpy script -> Cycles -> MP4 clip | user 2026-12-23; real glass, metal, depth of field that stills and three.js cannot give |

## Planned (add when the phase starts, not before)
| Library | Phase | Responsibility |
|---|---|---|
| D3 | 4+ | richer charts, only if the plain-DOM chart template falls short |
