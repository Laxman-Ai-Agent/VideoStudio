"""assemble stage: concat scene clips + narration (+ ducked music + transition SFX), two-pass
loudnorm of the final mix to -14 LUFS."""
import json
import math
import re
import subprocess
from pathlib import Path

from .project import atomic_write

LUFS, TRUE_PEAK, LRA = -14.0, -1.5, 11.0
CHANNEL_LUFS = {"Deep Think": -16.0}  # user, 2026-12-22: this channel's voice stays soft
# linear loudnorm cannot limit and AAC adds overshoot (05 final measured -0.9 dBTP vs QA max -1.0):
# a brick-wall limiter at -2 dBFS after loudnorm keeps the encoded true peak under the QA limit
# twice: one pass let a single peak through (Zumba 008, 6.2 s: +1.2 dBTP)
_LIMIT = "alimiter=limit=0.794:level=false"
PEAK_GUARD = f"{_LIMIT},{_LIMIT}"
MUSIC_UNDER, SFX_UNDER, POP_UNDER = 15.0, 10.0, 20.0  # LU below the narration before ducking
IMPACT_UNDER = 12.0  # sub drop at a documentary pause: felt, under the music swell (tools/sfx_gen.py makes them)
# user 2026-12-03: music was inaudible at 18 LU + ratio 8; now low but heard under speech
DUCK = "sidechaincompress=threshold=0.05:ratio=3:attack=30:release=500"
# docs/AUDIO_BGM.md: music never fights the voice - highs cut at 2.2 kHz, a -4 dB dip at 1.5 kHz (speech band)
MUSIC_EQ = "lowpass=f=6000,equalizer=f=1500:t=q:w=1.5:g=-4"
SWELL = 4.0  # x music level in a documentary pause (+12 dB = narration level; user 2026-12-12: text without voice -> strong music)
POP_GAP = 8.0  # s: at most one data pop per 8 s, none near a cut (user 2026-12-20: repeated sounds disturb)
WHOOSH_GAP = 20.0  # s: a cut gets the soft transition swell only when the last one is this far back
AUDIO_EXT = {".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac"}
SFX_LEAD = 0.15  # a whoosh starts slightly before the cut
SWELL_LEAD = 0.8  # the soft swell is 1.6 s long and peaks in its middle: on the cut
GRAPHIC = {"headline", "chart"}  # cuts into these get a whoosh unless the scene says otherwise


def concat_line(clip: Path) -> str:
    """ffmpeg concat list entry; an apostrophe in the folder name (McDonald's) would end the quote."""
    return "file '" + clip.resolve().as_posix().replace("'", r"'\''") + "'\n"


def _loudnorm_json(args: list[str]) -> dict:
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args, "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr)
    if not m:
        raise RuntimeError(f"loudnorm measure failed: {p.stderr[-300:]}")
    return json.loads(m.group(0))


def target(path: Path) -> float:
    """Final-mix loudness for the channel folder a file sits in."""
    return next((v for k, v in CHANNEL_LUFS.items() if k in Path(path).resolve().parts), LUFS)


def _probe_json(lufs: float = LUFS) -> str:
    return f"loudnorm=I={lufs}:TP={TRUE_PEAK}:LRA={LRA}:print_format=json"


def measure(audio: Path) -> dict:
    """loudnorm pass 1 on one file (audio only, fast)."""
    return _loudnorm_json(["-i", str(audio), "-af", _probe_json()])


def loudness(audio: Path) -> float | None:
    """Integrated LUFS, None when too short/quiet to gate (e.g. a 0.3 s click)."""
    v = float(measure(audio)["input_i"])
    return v if math.isfinite(v) and v > -70 else None


def loudnorm_filter(m: dict, lufs: float = LUFS) -> str:
    return (f"loudnorm=I={lufs}:TP={TRUE_PEAK}:LRA={LRA}:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
            f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
            ":linear=true")


def pick_music(library: Path, mood: str, own=()) -> Path | None:
    """A video's own track (first existing path in `own`), else the first audio file (by name) in
    _library/music/<mood>/. No mood/folder/file = no music."""
    for f in own:
        if Path(f).is_file():
            return Path(f)
    d = library / "music" / mood
    if not mood or not d.is_dir():
        return None
    return next((f for f in sorted(d.iterdir()) if f.suffix.lower() in AUDIO_EXT), None)


_BEAT = re.compile(r"\b(?:num|callout|stamp)\([^;\n]*?\bT\(([\d.]+)\)")
_T0 = re.compile(r"const T = \(x\) => Math\.max\(0, x - ([\d.]+)\)")


def code_beats(html: str) -> list[float]:
    """Scene-relative times a written sequence shows a number / callout / stamp (its T(x) minus the T offset)."""
    off = float(m.group(1)) if (m := _T0.search(html)) else 0.0
    return sorted({round(max(0.0, float(t) - off), 2) for t in _BEAT.findall(html)})


def sfx_cues(scenes: list[tuple[int, float, str, dict]], library: Path,
             templates: Path | None = None, pauses: list[tuple[float, float]] = ()) -> list[tuple[float, Path]]:
    """(id, start, template, params) per scene -> [(time, file)]. Cuts into a graphic scene, a written
    sequence (params.code) or with a wipe/zoom transition get a soft swell (sfx/swell, else
    sfx/whoosh), at most one per WHOOSH_GAP s; `params.sfx` = "whoosh" |
    "click" | "none" overrides. Inside written sequences a soft pop marks each number / callout / stamp
    (`params.pops` = false turns them off). A sub drop (sfx/impact) opens each documentary pause.
    Missing sfx folders = no sfx."""
    def pick(kind: str, n: int) -> Path | None:
        d = library / "sfx" / kind
        files = sorted(f for f in d.iterdir() if f.suffix.lower() in AUDIO_EXT) if d.is_dir() else []
        return files[n % len(files)] if files else None

    cues, cuts, swept = [], [start for _, start, _, _ in scenes[1:]], -WHOOSH_GAP
    for sid, start, template, params in scenes[1:]:
        kind = params.get("sfx") or ("whoosh" if template in GRAPHIC or params.get("code")
                                     or params.get("transition") in ("wipe", "zoom", "whip", "leak") else "none")
        if kind == "whoosh" and not params.get("sfx") and start - swept < WHOOSH_GAP:
            continue
        soft = pick("swell", sid) if kind == "whoosh" else None
        if kind != "none" and (f := soft or pick(kind, sid)):
            cues.append((max(0.0, start - (SWELL_LEAD if soft else SFX_LEAD if kind == "whoosh" else 0)), f))
            swept = start if kind == "whoosh" else swept
    for k, (a, _) in enumerate(pauses):
        if f := pick("impact", k):
            cues.append((a + 0.05, f))
    for sid, start, _, params in scenes:  # exact cues of a written scene: params.cues = [[seconds in the scene, "click" | "bell" | "impact" ...]]
        cues += [(start + float(t), f) for t, kind in params.get("cues", []) if (f := pick(kind, 0))]
    last = -POP_GAP
    for sid, start, _, params in scenes:
        html = templates / str(params.get("code")) / "index.html" if templates and params.get("code") else None
        if not html or not html.exists() or params.get("pops") is False:
            continue
        for i, t in enumerate(code_beats(html.read_text("utf-8"))):
            at = start + t
            if at - last >= POP_GAP and all(abs(at - c) > 0.6 for c in cuts) and (f := pick("pop", sid + i)):
                cues.append((at, f))
                last = at
    return sorted(cues, key=lambda c: c[0])


def _gain(target: float, f: Path) -> float:
    lf = loudness(f)
    return round(target - lf, 2) if lf is not None else -12.0


def swell_expr(windows: list[tuple[float, float]], gain: float = SWELL, ramp: float = 0.6) -> str:
    """ffmpeg volume expression: 1 outside, `gain` inside each window, linear ramps at both ends."""
    g = [f"clip(min((t-{a})/{ramp},({b}-t)/{ramp}),0,1)" for a, b in windows]
    m = g[0]
    for x in g[1:]:
        m = f"max({m},{x})"
    return f"1+{gain - 1:.3f}*{m}"


def mix_graph(narration_lufs: float | None, length: float, music: Path | None,
              sfx: list[tuple[float, Path]], swell: list[tuple[float, float]] = ()) -> tuple[list[str], str]:
    """Extra ffmpeg inputs (after 0 = video, 1 = narration) and a filter graph ending in [mix]."""
    base = narration_lufs if narration_lufs is not None else LUFS
    inputs, parts, mixin = [], [], ["[nar]"]
    parts.append("[1:a]aresample=48000,asplit=2[nar][key]" if music else "[1:a]aresample=48000[nar]")
    if music:
        inputs += ["-stream_loop", "-1", "-i", str(music)]
        fade = max(0.0, length - 3)
        parts.append(f"[2:a]aresample=48000,atrim=0:{length:.3f},{MUSIC_EQ},volume={_gain(base - MUSIC_UNDER, music)}dB,"
                     f"afade=t=in:d=2,afade=t=out:st={fade:.3f}:d=3[m0]")
        parts.append(f"[m0][key]{DUCK}" + (f",volume='{swell_expr(list(swell))}':eval=frame" if swell else "") + "[mus]")
        mixin.append("[mus]")
    first = 2 + (1 if music else 0)
    for i, (t, f) in enumerate(sfx):
        inputs += ["-i", str(f)]
        under = {"pop": POP_UNDER, "impact": IMPACT_UNDER, "swell": 18.0, "click": 4.0, "bell": 7.0}.get(f.parent.name, SFX_UNDER)
        parts.append(f"[{first + i}:a]aresample=48000,volume={_gain(base - under, f)}dB,"
                     f"adelay={int(t * 1000)}:all=1[s{i}]")
        mixin.append(f"[s{i}]")
    if len(mixin) > 1:
        parts.append("".join(mixin) + f"amix=inputs={len(mixin)}:duration=longest:normalize=0[mx]")
    else:
        parts.append("[nar]anull[mx]")
    parts.append(f"[mx]apad,atrim=0:{length:.3f}[mix]")
    return inputs, ";".join(parts)


def peak_db(audio: Path) -> float:
    """Sample peak in dBFS."""
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(audio), "-af", "astats=measure_perchannel=none",
                        "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return max(float(x) for x in re.findall(r"Peak level dB: (\S+)", p.stderr))


def clean_mix(cmd: list[str], wav: Path, tries: int = 3) -> None:
    """Run the audio mix until its peak respects the limiter. ffmpeg now and then writes a one-sample click past
    alimiter (Human Files 006 preview: +2.4 dBTP at 177.2 s, gone on the same command run again)."""
    for _ in range(tries):
        p = subprocess.run([*cmd, str(wav)], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if p.returncode:
            raise RuntimeError(f"audio mix failed: {p.stderr.strip()[-400:]}")
        if peak_db(wav) < -1.5:
            return
    raise RuntimeError(f"audio mix peaks at {peak_db(wav):.1f} dBFS after {tries} tries")


def assemble(clips: list[Path], audio: Path, out: Path, fps: int, frames: int,
             music: Path | None = None, sfx: list[tuple[float, Path]] = (),
             swell: list[tuple[float, float]] = ()) -> None:
    """Video = clips back to back (re-encoded once, so mixed sources can't break concat), length
    fixed to `frames`; audio = narration (+ music ducked under it + sfx), loudnorm on the mix."""
    length, lufs = frames / fps, target(out)
    lst = out.with_suffix(".concat.txt")
    atomic_write(lst, "".join(concat_line(c) for c in clips))
    tmp = out.with_name(out.stem + ".tmp.mp4")
    extra, graph = mix_graph(loudness(audio) if (music or sfx) else None, length, music, list(sfx), list(swell))
    wav = out.with_name(out.stem + ".mix.wav")  # audio first: a bad mix is redone in seconds, before the video encode
    srcs = ["-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(audio), *extra]
    try:
        m = _loudnorm_json(srcs + ["-filter_complex", graph + f";[mix]{_probe_json(lufs)}[o]", "-map", "[o]"])
        clean_mix(["ffmpeg", "-y", "-v", "error", *srcs, "-filter_complex",
                   graph + f";[mix]{loudnorm_filter(m, lufs)},{PEAK_GUARD},aresample=48000[a]",
                   "-map", "[a]", "-c:a", "pcm_f32le"], wav)
        p = subprocess.run(["ffmpeg", "-y", "-v", "error", *srcs[:6], "-i", str(wav),
                            "-map", "0:v:0", "-map", "1:a:0", "-frames:v", str(frames), "-r", str(fps),
                            "-t", f"{length:.4f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",  # 16: closer to the clips than 18, same time; medium 16 is no better
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                            str(tmp)], capture_output=True, text=True, encoding="utf-8", errors="replace")
    finally:
        lst.unlink(missing_ok=True)
        wav.unlink(missing_ok=True)
    if p.returncode:
        tmp.unlink(missing_ok=True)
        raise RuntimeError(f"assemble failed: {p.stderr.strip()[-400:]}")
    tmp.replace(out)
