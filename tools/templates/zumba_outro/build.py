r"""The animated Blaze Beats outro (user, 2026-12-30): both reference cards blended. outro.html -> end_16x9.mp4 / end_9x16.mp4.
    tools\.venv\Scripts\python.exe tools\templates\zumba_outro\build.py [--stills]
Put it on a finished video: tools/append.py "<video.mp4>" 16x9 zumba_outro"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile

H = Path(__file__).resolve().parent
ROOT = H.parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from pipeline.assemble import AAC  # noqa: E402
from sfx_gen import SR, swell, tone, whoosh  # noqa: E402

DUR = 7.8


def sound(out: Path) -> None:
    n = int(DUR * SR); mix = np.zeros((n, 2))
    lib = lambda f: (lambda a: (a if a.ndim > 1 else np.stack([a, a], 1)) / 32768)(wavfile.read(ROOT / "_library/sfx" / f)[1].astype(float))  # noqa: E731

    def put(a, at, gain, pan=0.):
        i = int(at * SR); k = min(len(a), n - i); a = a if a.ndim > 1 else np.stack([a, a], 1)
        mix[i:i + k] += a[:k] / max(np.abs(a).max(), 1e-9) * gain * np.array([1 - max(0, pan), 1 + min(0, pan)])
    put(whoosh(.95, .72, 200, 2100, 5), 0, .34)                                  # riser into the portrait
    put(tone(1.3, 120, 38, .34, .15, 41), .66, .62)                              # portrait lands
    put(lib("pop/gen_pop_2.wav"), .68, .3)
    put(whoosh(.5, .5, 400, 2600, 8), 1.12, .16, .4)
    put(tone(.8, 210, 70, .16, .1, 43), 1.5, .4, .3); put(lib("pop/gen_pop_4.wav"), 1.5, .4, .3)   # logo lands
    put(swell(1.0, 2600, 9), 1.8, .26)                                           # letters rise
    put(tone(.5, 2093, 2093, .16, 0, 50), 2.66, .12)                             # the TM mark
    put(whoosh(.5, .5, 500, 3000, 12), 3.3, .17, -.3); put(lib("pop/gen_pop_1.wav"), 3.12, .3, -.2)
    put(whoosh(.5, .5, 600, 3400, 14), 3.62, .13, .3); put(lib("pop/gen_pop_2.wav"), 3.47, .26, .2)   # WhatsApp row
    put(lib("pop/gen_pop_3.wav"), 3.9, .32)
    put(lib("click/gen_button_press.wav"), 4.8, .5)
    for i, f in enumerate((1046.5, 1318.5, 1568, 2093)):                         # closing chime, a C major roll
        for h, a, d in ((1, 1, .62), (2, .34, .4), (3.01, .14, .22)):
            put(tone(1.9, f * h, f * h, d, 0, 60 + i), 4.92 + i * .085, .17 * a, (i - 1.5) * .25)
    mix *= .72 / np.abs(mix).max(); f = int(.3 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
    wavfile.write(out, SR, (mix * 32767).astype(np.int16))


gs = H / "gsap.min.js"
if not gs.exists():
    shutil.copy(next((ROOT / "tools/engines/hyperframes/node_modules").rglob("gsap.min.js")), gs)
if "--stills" in sys.argv:
    sys.exit(subprocess.run(["node", str(H / "shoot.mjs"), "stills", str(ROOT / "work/outro_stills")]).returncode)
wav = H / "end_sfx.wav"; sound(wav)
for name in ("16x9", "9x16"):
    with tempfile.TemporaryDirectory(dir=ROOT / "work") as d:
        subprocess.run(["node", str(H / "shoot.mjs"), name, d], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{d}/%04d.jpg", "-i", str(wav), "-t", str(DUR), "-vf", "scale=in_range=full:out_range=tv,format=yuv420p",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-r", "30", *AAC, "-ar", "48000", "-ac", "2", str(H / f"end_{name}.mp4")], check=True)
    print(f"end_{name}.mp4 done")
