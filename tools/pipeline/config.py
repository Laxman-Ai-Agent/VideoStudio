"""Paths and environment. Every cache points at E: so the nearly-full C: drive never fills up."""
import os
from pathlib import Path

TOOLS = Path(__file__).resolve().parent.parent
ROOT = TOOLS.parent
PROJECTS = ROOT / "projects"
CHANNELS = ("The Dark World", "Healthdecode", "Dark Room", "The Human Files", "Blind Spot", "Behind The Names")  # channel folders inside projects/ that hold moved projects
LIBRARY = ROOT / "_library"
BRAND = ROOT / "_brand"
CACHE = TOOLS / ".cache"
MODELS = TOOLS / "models"
ENGINES = TOOLS / "engines"
FIXTURE = TOOLS / "tests" / "fixtures" / "sample_30s"

# Sub-folders every project gets (see docs/ARCHITECTURE.md, "Project layout").
# Only the folders the user touches by hand; everything else is created when a file is written.
PROJECT_DIRS = ["input", "drop", "work"]  # work/ is written everywhere; assets/ and output/ appear with their first file

# Tools that would otherwise write big caches to C:. Child processes inherit these.
CACHE_ENV = {
    "HF_HOME": MODELS / "huggingface",               # Whisper and other Hugging Face models
    "TORCH_HOME": MODELS / "torch",                  # MMS forced-aligner model (align_mms)
    "UV_CACHE_DIR": CACHE / "uv",
    "PIP_CACHE_DIR": CACHE / "pip",
    "npm_config_cache": CACHE / "npm",
    "HYPERFRAMES_CACHE_DIR": CACHE / "hyperframes",
    "HYPERFRAMES_EXTRACT_CACHE_DIR": CACHE / "hyperframes-extract",  # render frame cache
    "HYPERFRAMES_FONT_CACHE_DIR": CACHE / "hyperframes-fonts",
    "TEMP": CACHE / "tmp",
    "TMP": CACHE / "tmp",
}


def setup_env() -> None:
    for key, path in CACHE_ENV.items():
        path.mkdir(parents=True, exist_ok=True)
        os.environ[key] = str(path)

# Upload-path sheet (Google Sheet "Video_Upload_Path"): filled after every final and by `studio.cmd sheet`.
SHEET_ID = "1kiKduIc6uF2qPiBXFTxvQiVQqCvalPuJ1eXIWqWaGXo"
SHEET_TABS = {"The Dark World": "Dark_World", "Healthdecode": "Health_Decode"}  # channel folder -> tab
SHEET_KEY = TOOLS / ".secrets" / "google_sheet_key.json"  # service-account key; the sheet is shared with its email
SHEET_SKIP = {"01__10-NOV-2026__AI_Doctor"}  # projects the user removed from the sheet (2026-11-17)
