"""Scene sounds from Earshot (door/creak, rain/window, step/gravel ...), for `params.cues` in scenes.json.

A cue is [seconds in the scene, "family/name"] or [seconds, "family/name", length]: with a length it is an
ambience bed (quiet, faded in and out), without one a single event. Ids: `_library/earshot/sounds.txt` (922).
Earshot runs in its own venv (`_library/earshot/.venv`, install line in docs/COMMANDS.md); wavs are cached in
`_library/sfx/scene` and `_library/sfx/bed`, so each sound is rendered once.
"""
from __future__ import annotations

import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path

TAKES = 3  # different takes per sound, picked by scene id
PEAK_ON_CUE = re.compile(r"(riser?|whoosh|swish|swoosh|sweep|swell)(_|/)")  # movement: its loudest moment lands on the cue


def is_id(kind) -> bool:
    return "/" in str(kind)


def exe(library: Path) -> Path:
    v = library / "earshot" / ".venv"
    return next((f for f in (v / "Scripts" / "earshot.exe", v / "bin" / "earshot") if f.exists()), v / "missing")


def _run(library: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run([str(exe(library)), *args], capture_output=True, text=True, encoding="utf-8",
                          errors="replace", timeout=180, env={**os.environ, "EARSHOT_THREADS": "2"})


def catalogue(library: Path) -> set[str]:
    f = library / "earshot" / "sounds.txt"
    return set(re.findall(r"^(\w+/\w+)\s", f.read_text("utf-8"), re.M)) if f.exists() else set()


def wav(library: Path, sid: int, kind: str, length: float | None = None) -> Path:
    name, take = kind.replace("/", "-"), sid % TAKES + 1
    if length:
        return library / "sfx" / "bed" / f"{name}_{float(length):g}s_{take}.wav"
    return library / "sfx" / "scene" / f"{name}_{take}.wav"


def scene_cues(params: dict) -> list[tuple[float, str, float | None]]:
    return [(float(c[0]), c[1], float(c[2]) if len(c) > 2 else None) for c in params.get("cues", []) if is_id(c[1])]


def problems(plan, library: Path) -> list[str]:
    """Precheck lines: Earshot not installed, an id it does not have, a cue outside its scene."""
    cues = [(s, c) for s in plan.scenes for c in scene_cues(s.params or {})]
    if not cues:
        return []
    known = catalogue(library)
    if not known or not exe(library).exists():
        return ["params.cues use Earshot sounds but it is not installed (docs/COMMANDS.md, Earshot line)"]
    errs = [f"scene {s.id}: no Earshot sound {k} (ids: _library/earshot/sounds.txt)" for s, (_, k, _) in cues if k not in known]
    return errs + [f"scene {s.id}: sound {k} at {t:g} s is outside the scene" for s, (t, k, _) in cues
                   if not 0 <= t <= s.end - s.start]


def ensure(plan, library: Path) -> int:
    """Render the wavs the plan needs and does not have yet. A failed one is reported and left out of the mix."""
    todo = {f: (s.id, k, n) for s in plan.scenes for _, k, n in scene_cues(s.params or {})
            if not (f := wav(library, s.id, k, n)).exists()}

    def make(item) -> bool:
        f, (sid, kind, length) = item
        f.parent.mkdir(parents=True, exist_ok=True)
        tmp = f.with_name(f"{f.stem}.tmp.wav")
        extra = ["--dur", f"{length:g}", "--no-loop"] if length else []
        try:
            r = _run(library, "make", "--sound", kind, "--seed", str(sid % TAKES + 1), *extra, "-o", str(tmp))
            err = (r.stderr or r.stdout).strip()[-200:]
        except subprocess.TimeoutExpired:
            err = "timed out"
        if not tmp.exists():
            print(f"    earshot: {kind} failed, left out of the mix: {err}")
            return False
        tmp.replace(f)
        return True

    with ThreadPoolExecutor(3) as ex:
        return sum(ex.map(make, todo.items()))


@lru_cache(maxsize=None)
def _peak(f: Path) -> float:
    import numpy as np
    from scipy.io import wavfile
    sr, a = wavfile.read(f)
    a = np.abs(a.astype("float64"))
    return float((a.max(axis=1) if a.ndim > 1 else a).argmax()) / sr


def cues(sid: int, start: float, params: dict, library: Path) -> list[tuple[float, Path]]:
    """[(video time, wav)] of one scene; a wav that could not be made is skipped."""
    out = []
    for t, kind, length in scene_cues(params):
        f = wav(library, sid, kind, length)
        if f.exists():
            lead = _peak(f) if not length and PEAK_ON_CUE.search(kind) else 0.0
            out.append((max(0.0, start + t - lead), f))
    return out


def without_sounds(params: dict) -> dict:
    """params for the picture build: sounds are mixed later, so changing one never re-renders the scene."""
    if not any(is_id(c[1]) for c in params.get("cues", [])):
        return params
    rest = [c for c in params["cues"] if not is_id(c[1])]
    return {**{k: v for k, v in params.items() if k != "cues"}, **({"cues": rest} if rest else {})}
