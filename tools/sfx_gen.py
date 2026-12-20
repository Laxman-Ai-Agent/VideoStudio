"""Procedural, original sound effects (no samples, no license): python tools/sfx_gen.py [LIBRARY]
Writes the missing ones into <LIBRARY>/sfx/<kind>/ (default _library): swell (soft air, the transition sound), whoosh (soft + fast), pop, impact
(sub drop, used at documentary pauses), click (tech tick). Existing files are never overwritten; the mix
picks a file per cue by scene id, so more files = less repetition."""
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

SR = 48000


def _lowpass(x: np.ndarray, cut: np.ndarray) -> np.ndarray:
    """One-pole lowpass with a cutoff (Hz) per sample: the sweep of a whoosh."""
    a = np.exp(-2 * np.pi * np.clip(cut, 20, SR / 2.2) / SR)
    y, prev = np.empty_like(x), 0.0
    for i in range(len(x)):  # ponytail: python loop, ~40k samples per sound, fine for a one-off generator
        prev = (1 - a[i]) * x[i] + a[i] * prev
        y[i] = prev
    return y


def whoosh(dur: float, peak_at: float, f_lo: float, f_hi: float, seed: int) -> np.ndarray:
    rng, n = np.random.default_rng(seed), int(dur * SR)
    t = np.linspace(0, 1, n)
    env = np.where(t < peak_at, (t / peak_at) ** 2, np.exp(-5 * (t - peak_at) / (1 - peak_at)))
    cut = f_lo + (f_hi - f_lo) * env
    x = rng.standard_normal(n)
    lp = _lowpass(_lowpass(x, cut), cut)  # 2 poles: no hiss above the sweep
    band = lp - _lowpass(lp, cut / 5)  # band around the sweeping cutoff
    mono = band * env
    pan = np.clip(t * 1.4 - 0.2, 0, 1)  # moves left -> right
    return np.stack([mono * np.cos(pan * np.pi / 2), mono * np.sin(pan * np.pi / 2)], 1)


def swell(dur: float, f_top: float, seed: int) -> np.ndarray:
    """Smooth air swell for a transition: low-passed noise under a sin^2 envelope, no attack, no hiss."""
    rng, n = np.random.default_rng(seed), int(dur * SR)
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    cut = 120 + (f_top - 120) * env
    sides = [_lowpass(_lowpass(rng.standard_normal(n), cut), cut) * env for _ in range(2)]  # two noises: wide
    return np.stack(sides, 1)


def tone(dur: float, f0: float, f1: float, decay: float, noise: float, seed: int) -> np.ndarray:
    """Sine with an exponential pitch glide f0 -> f1 and decay (pop, tick, sub drop)."""
    rng, n = np.random.default_rng(seed), int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 12 / dur)
    env = np.exp(-t / decay) * np.minimum(1, t * SR / 48)  # 1 ms attack: no click at the start
    burst = rng.standard_normal(n) * np.exp(-t / 0.004) * noise
    mono = np.sin(2 * np.pi * np.cumsum(f) / SR) * env + burst
    return np.stack([mono, mono], 1)


def sounds() -> dict[str, list[tuple[str, np.ndarray]]]:
    out = {"whoosh": [], "pop": [], "impact": [], "click": []}
    for k, (d, p, lo, hi) in enumerate([(0.9, .55, 250, 1800), (1.1, .6, 180, 1400), (0.8, .5, 300, 2400), (1.0, .65, 220, 1600)]):
        out["whoosh"].append((f"gen_whoosh_soft_{k + 1}.wav", whoosh(d, p, lo, hi, 10 + k)))
    for k, (d, p, lo, hi) in enumerate([(0.38, .7, 400, 3500), (0.45, .75, 350, 3000), (0.32, .7, 500, 4200)]):
        out["whoosh"].append((f"gen_whoosh_fast_{k + 1}.wav", whoosh(d, p, lo, hi, 20 + k)))
    out["swell"] = [(f"gen_swell_{k + 1}.wav", swell(1.6, top, 80 + k)) for k, top in enumerate((700, 600, 800))]
    for k, (f0, f1) in enumerate([(700, 250), (600, 220), (900, 320), (520, 200)]):
        out["pop"].append((f"gen_pop_{k + 2}.wav", tone(0.12, f0, f1, 0.025, 0.15, 30 + k)))
    for k, (f0, f1, d) in enumerate([(95, 32, 1.4), (120, 40, 1.2), (80, 28, 1.6)]):
        out["impact"].append((f"gen_impact_sub_{k + 1}.wav", tone(d, f0, f1, d / 3, 0.35, 40 + k)))
    for k, f0 in enumerate([2800, 3600, 2200]):
        out["click"].append((f"gen_tick_{k + 1}.wav", tone(0.05, f0, f0 * 0.8, 0.008, 0.05, 50 + k)))
    ring = sum(a * np.pad(tone(1.6, f, f, d, 0.02, 60 + i), ((int(o * SR), int((0.14 - o) * SR)), (0, 0)))  # two quick strikes
               for o in (0.0, 0.14) for i, (f, a, d) in enumerate([(1568, 1, .42), (3136, .45, .3), (4710, .22, .16), (2350, .3, .35)]))
    out["bell"] = [("gen_bell_1.wav", ring)]
    press = np.concatenate([tone(0.07, 1900, 700, 0.010, 0.6, 70), tone(0.09, 1300, 500, 0.012, 0.35, 71)])
    out["click"].insert(0, ("gen_button_press.wav", press))
    return out


def write(library: Path) -> list[Path]:
    made = []
    for kind, items in sounds().items():
        d = library / "sfx" / kind
        d.mkdir(parents=True, exist_ok=True)
        for name, a in items:
            if not (d / name).exists():
                a = a / max(np.abs(a).max(), 1e-9) * 0.7  # -3 dBFS peak; the mix sets the real level
                wavfile.write(d / name, SR, (a * 32767).astype(np.int16))
                made.append(d / name)
    return made


if __name__ == "__main__":
    lib = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "_library"
    made = write(lib)
    print(f"{len(made)} new sound(s) in {lib / 'sfx'}" + "".join(f"\n  {f.parent.name}/{f.name}" for f in made))
