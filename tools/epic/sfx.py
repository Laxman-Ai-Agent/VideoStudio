"""Epic SFX cues (TransitionAndSFXManager, sound side): six cues synthesised in numpy (no samples, no licences) and laid on a
music bed at each scene's start (sfxCue of <fmt>/work/epic.json). The pipeline's assemble stage then ducks the whole bed under the
narration (sidechain), so cues stay under the voice.

    from epic.sfx import CUES, lay_cues          CUES[name](sr) -> mono float array"""
from __future__ import annotations

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100


def _env(n: int, a: float, r: float, sr: int) -> np.ndarray:
    e = np.ones(n)
    na, nr = max(1, int(a * sr)), max(1, int(r * sr))
    e[:na] = np.linspace(0, 1, na) ** 2
    e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def _noise(n: int, seed: int) -> np.ndarray:
    return np.random.default_rng(seed).standard_normal(n)


def _band(x: np.ndarray, lo: float, hi: float, sr: int) -> np.ndarray:
    return sosfilt(butter(2, [lo, hi], "bandpass", fs=sr, output="sos"), x)


def whoosh(sr: int = SR, heavy: bool = False) -> np.ndarray:
    d = 1.1 if heavy else .7
    n = int(d * sr)
    t = np.linspace(0, 1, n)
    out = np.zeros(n)
    for i, f in enumerate(np.linspace(300, 2400 if heavy else 3200, 12)):  # rising band sweep
        seg = slice(int(i * n / 12), int((i + 1) * n / 12))
        out[seg] = _band(_noise(n, 3 + i), f * .7, f * 1.3, sr)[seg]
    out *= np.sin(np.pi * t) ** 1.5
    if heavy:
        out += .6 * np.sin(2 * np.pi * (55 - 20 * t) * t * d) * np.exp(-3 * t)
    return out / (np.abs(out).max() + 1e-9) * (.9 if heavy else .55)


def drum(sr: int = SR) -> np.ndarray:
    n = int(1.4 * sr)
    t = np.arange(n) / sr
    body = np.sin(2 * np.pi * (48 + 60 * np.exp(-t * 18)) * t) * np.exp(-t * 3.2)
    slap = _band(_noise(n, 7), 120, 900, sr) * np.exp(-t * 28) * .6
    x = body + slap
    return x / np.abs(x).max()


def bow(sr: int = SR) -> np.ndarray:
    n = int(.9 * sr)
    t = np.arange(n) / sr
    x = sum(np.sin(2 * np.pi * f * t * (1 + .02 * np.exp(-t * 9))) / (k + 1) for k, f in enumerate((110, 220, 330, 495)))
    x = x * np.exp(-t * 6) + _band(_noise(n, 9), 2000, 6000, sr) * np.exp(-t * 40) * .4
    return x / np.abs(x).max() * .7


def clash(sr: int = SR) -> np.ndarray:
    n = int(1.6 * sr)
    t = np.arange(n) / sr
    x = sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t * (2.5 + k)) for k, f in enumerate((1870, 2430, 3150, 4210, 5530)))
    x = x + _band(_noise(n, 11), 3000, 9000, sr) * np.exp(-t * 30) * 2
    return x / np.abs(x).max() * .6


def chime(sr: int = SR) -> np.ndarray:
    n = int(3.0 * sr)
    t = np.arange(n) / sr
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (1.1 + .4 * k)) / (k + 1) for k, f in enumerate((1174.7, 1760, 2349.3, 2959.9)))
    return x / np.abs(x).max() * .5 * _env(n, .005, 1.0, sr)


CUES = {"whoosh_soft": lambda sr=SR: whoosh(sr), "whoosh_heavy": lambda sr=SR: whoosh(sr, True), "war_drum_hit": drum,
        "bow_twang": bow, "sword_clash": clash, "divine_chime": chime}
LEAD = {"whoosh_soft": .35, "whoosh_heavy": .55}  # whooshes peak on the cut, so they start before it


def lay_cues(bed: np.ndarray, cues: list[tuple[float, str]], sr: int = SR, gain: float = .8) -> np.ndarray:
    """bed: (2, n) stereo float; cues: [(scene start s, sfxCue)]. Returns a new array with the cues mixed in (centre)."""
    out = bed.copy()
    for t, name in cues:
        if name not in CUES:
            continue
        x = CUES[name](sr) * gain
        i = max(0, int((t - LEAD.get(name, 0)) * sr))
        x = x[: max(0, out.shape[1] - i)]
        out[:, i:i + len(x)] += x * .7071
    return out
