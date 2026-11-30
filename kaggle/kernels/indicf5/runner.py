"""Runs on Kaggle GPU (T4). kaggle/indicf5.py fills JOB. Test of ai4bharat/IndicF5 Telugu voice cloning:
reference clip + its exact transcript -> script split into 1-2 sentence chunks -> out/scene_NN.wav +
out/full_test_output.wav (24 kHz mono) + report.json. English (A-Z) words are turned into phonetic Telugu
first (override dict, then ai4bharat XlitEngine), because IndicF5 skips Latin letters."""
import base64
import json
import re
import subprocess
import sys
import time
from pathlib import Path

JOB = {}  # {"ref_b64": "...", "ref_ext": ".flac", "ref_text": "...", "script": "..."}
SR = 24000
SPEED = JOB.get("speed", 1.0)  # F5 copies the reference pace; <1 slows it

t0 = time.time()
if not JOB:
    sys.exit("no job")


def step(msg):
    print(f"[{time.time() - t0:6.0f}s] {msg}", flush=True)


# IndicF5's setup.py pins numpy<=1.26.4, which breaks the Python 3.13 Kaggle image (its libs need numpy 2):
# install it --no-deps, then its deps without that pin
PIP = [sys.executable, "-m", "pip", "install", "-q"]
subprocess.run(PIP + ["--no-deps", "git+https://github.com/ai4bharat/IndicF5.git"], check=True)
subprocess.run(PIP + ["transformers<4.50", "soundfile", "librosa", "accelerate>=0.33.0", "cached_path", "ema_pytorch>=0.5.2",
                      "hydra-core>=1.3.0", "pydub", "torchdiffeq", "vocos", "x_transformers>=1.31.14", "jieba",
                      "pypinyin", "transformers_stream_generator", "tomli"], check=True)
# fairseq-based, often fails to build: the override dict below covers the test script without it
xlit_ok = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "ai4bharat-transliteration"]).returncode == 0
subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv"])
step("installed")

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
import torch  # noqa: E402
from huggingface_hub import login  # noqa: E402

report = {"xlit_installed": xlit_ok, "chunks": []}
try:
    from kaggle_secrets import UserSecretsClient
    login(token=UserSecretsClient().get_secret("HF_TOKEN"))
    report["hf_login"] = "secret"
except Exception as e:  # secret not attached: use the token indicf5.py read from kaggle/hf_token
    report["hf_login"] = f"secret failed: {e}"
    if JOB.get("hf_token"):
        login(token=JOB["hf_token"])
        report["hf_login"] = "hf_token file"
step(f"hf login: {report['hf_login']}")

OVERRIDES = {  # tech / YouTube words + every English word of the test script
    "algorithm": "అల్గారిథమ్", "video": "వీడియో", "science": "సైన్స్", "system": "సిస్టమ్", "ai": "ఏఐ",
    "youtube": "యూట్యూబ్", "channel": "ఛానల్", "subscribe": "సబ్‌స్క్రైబ్", "like": "లైక్", "share": "షేర్",
    "comment": "కామెంట్", "technology": "టెక్నాలజీ", "computer": "కంప్యూటర్", "internet": "ఇంటర్నెట్",
    "data": "డేటా", "software": "సాఫ్ట్‌వేర్", "mobile": "మొబైల్", "app": "యాప్",
    "normal": "నార్మల్", "battle": "బ్యాటిల్", "formation": "ఫార్మేషన్", "deadly": "డెడ్లీ",
    "military": "మిలిటరీ", "trap": "ట్రాప్", "seven": "సెవెన్", "layers": "లేయర్స్", "circular": "సర్క్యులర్",
    "maze": "మేజ్", "impossible": "ఇంపాజిబుల్", "sixteen": "సిక్స్‌టీన్", "years": "ఇయర్స్",
    "strategy": "స్ట్రాటజీ", "enter": "ఎంటర్", "exit": "ఎగ్జిట్", "path": "పాత్", "biggest": "బిగ్గెస్ట్",
    "turning": "టర్నింగ్", "point": "పాయింట్",
    "chess": "చెస్", "noland": "నోలాండ్", "arbaugh": "ఆర్బా", "neuralink": "న్యూరాలింక్", "coin": "కాయిన్",
    "chip": "చిప్", "brain": "బ్రెయిన్", "interface": "ఇంటర్‌ఫేస్", "signals": "సిగ్నల్స్", "threads": "థ్రెడ్స్",
    "neurons": "న్యూరాన్స్", "electric": "ఎలక్ట్రిక్", "screen": "స్క్రీన్", "cursor": "కర్సర్",
    "engineers": "ఇంజనీర్స్", "electrodes": "ఎలక్ట్రోడ్స్", "tech": "టెక్", "the": "ద",
    "dark": "డార్క్", "world": "వరల్డ్", "follow": "ఫాలో",
}
_xlit = None


def to_telugu(word: str) -> str:
    global _xlit
    w = word.lower()
    if w in OVERRIDES:
        return OVERRIDES[w]
    try:
        if _xlit is None:
            from ai4bharat.transliteration import XlitEngine
            _xlit = XlitEngine("te", beam_width=10, rescore=True)
        return _xlit.translit_word(w, topk=1)["te"][0]
    except Exception as e:
        report.setdefault("xlit_errors", []).append(f"{word}: {e}")
        return word


def phonetic(text: str) -> str:
    return re.sub(r"[A-Za-z]+", lambda m: to_telugu(m.group(0)), text)


def chunks(text: str, limit: int = 250, most: int = 3) -> list:
    sents = [s.strip() for s in re.split(r"(?<=[.!?।])\s+", text.strip()) if s.strip()]
    out = []
    for s in sents:  # group sentences so prosody flows across them
        if out and len(out[-1][1]) < most and len(" ".join(out[-1][1] + [s])) <= limit:
            out[-1][1].append(s)
        else:
            out.append((None, [s]))
    return [" ".join(c[1]) for c in out]


ref = Path("/tmp/ref_voice" + JOB["ref_ext"])
ref.write_bytes(base64.b64decode(JOB["ref_b64"]))
ref_text = phonetic(JOB["ref_text"])
out = Path("/kaggle/working/out")
out.mkdir(exist_ok=True)

step("load model")
from transformers import AutoModel  # noqa: E402
model = AutoModel.from_pretrained("ai4bharat/IndicF5", trust_remote_code=True)
dev = "cuda" if torch.cuda.is_available() else "cpu"
try:
    model = model.to(dev)
except Exception as e:
    report["to_device"] = f"failed: {e}"
model.config.speed = SPEED
CHAIN = JOB.get("chain", False)  # ref = voice clip + previous sentence: emotion/pace carry over
if CHAIN:
    model.config.remove_sil = False  # keep natural pauses; no added gaps
step(f"model on {dev}, speed {SPEED}")

parts = []
prev = None  # (audio, phonetic text) of the previous sentence
for i, raw in enumerate(chunks(JOB["script"], most=1 if CHAIN else 3), 1):
    text = phonetic(raw)
    s = time.time()
    r_path, r_text = ref, ref_text
    if CHAIN and prev is not None and len(prev[0]) / SR <= 7.5:  # F5 clips refs past ~15 s
        base, _ = sf.read(ref, dtype="float32")
        sf.write("/tmp/chain_ref.wav", np.concatenate([base, np.zeros(int(SR * 0.25), np.float32), prev[0]]), SR)
        r_path, r_text = "/tmp/chain_ref.wav", ref_text + " " + prev[1]
    audio = model(text, ref_audio_path=str(r_path), ref_text=r_text)
    audio = np.asarray(audio)
    if audio.dtype == np.int16:
        audio = audio.astype(np.float32) / 32768.0
    audio = audio.astype(np.float32).reshape(-1)
    sf.write(out / f"scene_{i:02d}.wav", audio, SR)
    prev = (audio, text)
    gap = 0.0 if CHAIN else 0.55 if raw.endswith(("...", "…")) else 0.4 if raw.endswith(("!", "?")) else 0.3  # pause by punctuation
    parts += [audio, np.zeros(int(SR * gap), np.float32)]
    report["chunks"].append({"file": f"scene_{i:02d}.wav", "input": raw, "phonetic": text,
                             "seconds_audio": round(len(audio) / SR, 2), "seconds_gen": round(time.time() - s, 1)})
    step(f"scene {i}: {len(audio) / SR:.1f} s audio")

sf.write(out / "full_test_output.wav", np.concatenate(parts[:-1]), SR)
report["ref_text_phonetic"] = ref_text
report["total_s"] = round(time.time() - t0, 1)
(out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
step("done")
