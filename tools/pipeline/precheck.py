"""Pre-render check: catch what made renders fail or come out empty, before any frame is drawn.

Errors (render stops): a scene's `images` file missing, a sequence id (shot("L01") / plate("L02"))
not in params.names, scenes vs narration / transcript length off, written scene code
missing, inline JS that does not parse (node --check), names known to break a scene (a top-level
`const top` = window.top, class "tx" = studio.css). Pure file checks, a few seconds.
"""
from __future__ import annotations

import re
import shutil
import subprocess
import tempfile
from collections import Counter
from pathlib import Path

from . import earshot

SLACK = 0.5  # s between the last scene end and the narration length
_ID_CALL = re.compile(r"\b(?:shot|plate|photo|frame|still|img)\(\s*[\"']([A-Z]{1,2}\d{2,3})[\"']")
_BAD_NAME = re.compile(r"^\s*(?:const|let|var)\s+(top|parent|name|status|length|origin|location|self|frames)\b", re.M)
_BAD_CLASS = re.compile(r"class(?:Name)?\s*=\s*[\"'][^\"']*\btx\b|mk\(\s*[\"']\w+[\"']\s*,\s*[\"'](?:[^\"']*\s)?tx\b")


def _inline_js(html: str) -> list[str]:
    return [m for m in re.findall(r"<script>(.*?)</script>", html, re.S) if m.strip()]


def js_errors(code: str, node: str | None = shutil.which("node")) -> str | None:
    """node --check on one inline script; None = parses (or no node on PATH)."""
    if not node:
        return None
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
        f.write(code)
    try:
        r = subprocess.run([node, "--check", f.name], capture_output=True, text=True, timeout=30)
        return None if r.returncode == 0 else (r.stderr.strip().splitlines() or ["syntax error"])[-1][:200]
    finally:
        Path(f.name).unlink(missing_ok=True)


def check_code(html: str, names: list[str]) -> list[str]:
    errs = []
    for k in sorted(set(_ID_CALL.findall(html)) - set(names)):
        errs.append(f"uses picture {k} but params.names has no {k} (empty frame)")
    for script in _inline_js(html):
        if (m := _BAD_NAME.search(script)):
            errs.append(f"top-level `{m.group(0).strip()}` clashes with a window property (scene freezes)")
        if (e := js_errors(script)):
            errs.append(f"JS does not parse: {e}")
    if _BAD_CLASS.search(html):
        errs.append('class "tx" clashes with studio.css (text jumps to the top)')
    return errs


def check(plan, root: Path, templates: Path, audio_len: float | None, transcript_len: float | None) -> list[str]:
    """Every problem as 'scene N: ...' (or a whole-video line). Empty list = safe to render."""
    errs = []  # back-to-back scene times: already enforced by the ScenePlan contract
    for s in plan.scenes:
        tag = f"scene {s.id}"
        p = s.params or {}
        for f in p.get("images", []):
            if f and not (root / f).exists():
                errs.append(f"{tag}: image missing {f}")
        code = p.get("code")
        if code:
            html = templates / code / "index.html"
            if not html.exists():
                errs.append(f"{tag}: written code {code} not in tools/templates")
            else:
                errs += [f"{tag} ({code}): {e}" for e in check_code(html.read_text("utf-8"), p.get("names", []))]
    errs += earshot.problems(plan, root / "_library")
    end = plan.scenes[-1].end if plan.scenes else 0
    for what, n in (("narration audio", audio_len), ("transcript", transcript_len)):
        if n and abs(end - n) > SLACK:
            errs.append(f"scenes end at {end:.2f} s but the {what} is {n:.2f} s")
    return errs


_ANY_T = re.compile(r"\bT\(([\d.]+)\)")
_SHOT_T = re.compile(r"\bt:\s*([\d.]+)")
MAX_STILL = 5.0  # s: user brief 2026-12-06, a visible change every 3-5 s (warning)
HARD_STILL = 8.0  # s: longer than this stops a preview run until fixed or work/pacing.ok


def change_times(scene, templates: Path, bounds: bool = True) -> list[float] | None:
    """Scene-relative times a written sequence brings something new (every T(x) / shot t:), 0 and the end
    included; None for scenes without written code."""
    code = (scene.params or {}).get("code")
    html = templates / str(code) / "index.html" if code else None
    if not html or not html.exists():
        return None
    src = html.read_text("utf-8")
    m = re.search(r"const T = \(x\) => Math\.max\(0, x - ([\d.]+)\)", src)
    off = float(m.group(1)) if m else 0.0
    d = scene.end - scene.start
    times = ({0.0, d} if bounds else set()) | {max(0.0, float(t) - off) for t in _ANY_T.findall(src)} | {float(t) for t in _SHOT_T.findall(src)}
    return sorted(t for t in times if t <= d)


def pacing(plan, templates: Path, max_gap: float = MAX_STILL) -> list[str]:
    """Warnings (not errors): written sequences with a stretch longer than max_gap where no new element
    enters (every T(x) / shot t: is a change). Camera drift alone does not count."""
    warn = []
    for s in plan.scenes:
        times = change_times(s, templates)
        for a, b in zip(times or [], (times or [])[1:]):
            if b - a > max_gap:
                warn.append(f"scene {s.id} ({s.params.get('code')}): nothing new {a:.1f}-{b:.1f} s ({b - a:.1f} s)")
    return warn


# a hook asks, counts or turns: question words, a number (parse_te), or a twist ("not X ... but Y")
HOOK_WORDS = ("?", "ఎందుకు", "ఎలా", "ఏమిటి", "ఎవరు", "ఎక్కడ", "ఏం ", "కాదు", "రాదు", "లేదు", "కానీ", "అసలు",
              "నిజానికి", "ఆశ్చర్య", "రహస్య", "secret", "why", "how")


def hook(plan, templates: Path, words: list | None = None, first: float = 5.0) -> list[str]:
    """Warnings for a weak opening: nothing on screen by 0.5 s, fewer than 3 visual changes in the first
    `first` s (written sequences), no question or number in the narration's first `first` s."""
    from .fact_check import parse_te
    warn, beats = [], set()
    for s in plan.scenes:
        if s.start >= first:
            break
        ct = change_times(s, templates, bounds=False)
        beats |= {round(s.start + t, 1) for t in (ct if ct is not None else [0.0]) if s.start + t < first}
        beats.add(round(s.start, 1) if s.start > 0 else -1)  # a cut is a change; the video start is not
    beats.discard(-1)
    if not any(t <= 0.5 for t in beats):
        warn.append(f"hook: nothing appears before {min(beats, default=first):.1f} s (want <= 0.5 s)")
    if len(beats) < 3:
        warn.append(f"hook: only {len(beats)} visual change(s) in the first {first:.0f} s (want >= 3)")
    text = " ".join(w.text for w in (words or []) if w.start < first)
    if text and not any(q in text.lower() for q in HOOK_WORDS) and not parse_te(text):
        warn.append(f"hook: no question, number or twist in the first {first:.0f} s of narration")
    return warn


MAX_REPEAT = 3  # scenes one picture may appear in (user 2026-12-23: 002 Deep Think showed one photo in 6 scenes); over 2 warns
MIN_DEPTH = 4   # sequences of a 16:9 video with a 2.5D depth shot (WKDepth); the rule existed but the last 34 plans had none
_DEEP = re.compile(r"\b(?:deep|depth)\s*:|[\"'](?:deep|depth)[\"']|WKDepth")  # an option or a way, not a word on screen


def repeats(plan, limit: int = MAX_REPEAT) -> list[str]:
    """Pictures shown in more than `limit` scenes: the video starts to look like a slideshow of the same stills."""
    seen = Counter(f for s in plan.scenes for f in set((s.params or {}).get("images", [])) if f)
    return [f"{Path(f).name} is in {n} scenes (max {limit}): use another still" for f, n in seen.most_common() if n > limit]


def depth_scenes(plan, templates: Path) -> int | None:
    """Written sequences whose own code asks for a depth shot (`deep` / `depth` / WKDepth in index.html; comments
    are ignored). None = the video has no written sequences."""
    pages = [templates / str(c) / "index.html" for s in plan.scenes if (c := (s.params or {}).get("code"))]
    if not pages:
        return None
    code = (re.sub(r"<!--.*?-->|/\*.*?\*/|(?<!:)//[^\n]*", "", h.read_text("utf-8"), flags=re.S) for h in pages if h.exists())
    return sum(bool(_DEEP.search(c)) for c in code)


def mid_popup(plan, lo: float = .10, hi: float = .85) -> bool:
    """A Like / Subscribe / bell pop-up in the middle of the video, not only at the end (user 2026-12-31, all channels)."""
    # ponytail: found by its "bell" sound in params.cues, since every kit draws it differently; a bell for something else also passes
    end = max((s.end for s in plan.scenes), default=0)
    return any(c[1] == "bell" and lo * end <= s.start + float(c[0]) <= hi * end
               for s in plan.scenes for c in (s.params or {}).get("cues", []))


def visuals(plan, templates: Path, wide: bool) -> list[str]:
    """Look rules that stop a preview: repeated pictures, (16:9) too few depth shots, no mid-video Subscribe pop-up."""
    out = repeats(plan)
    n = depth_scenes(plan, templates) if wide else None
    if n is not None and n < (want := min(MIN_DEPTH, len(plan.scenes))):
        out.append(f"{n} sequence(s) with a 2.5D depth shot (want >= {want}): WKDepth on hero photos, see motion.md")
    if not mid_popup(plan):
        out.append('no Like / Subscribe / bell pop-up mid-video: draw a new small one in this kit, with a "bell" cue at 10-85%'
                   " of the video (docs/EDITING_RULES.md 2)")
    return out


def gate(plan, root: Path, templates: Path, audio: Path, transcript_len: float, project: Path | None = None,
         words: list | None = None) -> bool:
    """Check + print for `studio run` before any render; False = stop. Pacing warns over MAX_STILL and, when
    `project` is given (preview runs), stops over HARD_STILL unless work/pacing.ok exists, and on flat visuals
    (repeated pictures, no depth shots, no mid-video pop-up) unless work/visual.ok exists."""
    from .qa import duration
    problems, slow = check(plan, root, templates, duration(audio), transcript_len), pacing(plan, templates)
    for w in hook(plan, templates, words):
        print(f"    {w}")
    print(f"  precheck: {len(problems)} problem(s), {len(slow)} slow stretch(es) > {MAX_STILL:.0f} s")
    for w in slow:  # add a beat (callout, number, plate, camera move) in that sequence
        print(f"    pacing: {w}")
    for w in repeats(plan, MAX_REPEAT - 1):
        print(f"    repeat: {w}")
    if not any(earshot.scene_cues(s.params or {}) for s in plan.scenes):
        print("    sound: no scene has a real sound (params.cues, docs/AUDIO_BGM.md Scene sounds)")
    for e in problems:
        print(f"    {e}")
    if problems:
        print("  STOP: fix the problems above, then run again.")
    frozen = pacing(plan, templates, HARD_STILL) if project and not (project / "work" / "pacing.ok").exists() else []
    if frozen and not problems:
        print(f"  STOP: {len(frozen)} stretch(es) over {HARD_STILL:.0f} s with nothing new: add a beat (callout, number,"
              " plate, cam move) in those sequences, or create work/pacing.ok, then run again.")
    flat = visuals(plan, templates, project.name == "16x9") if project and not (project / "work" / "visual.ok").exists() else []
    if flat and not problems:
        print("  STOP: look rules; fix this, or create work/visual.ok, then run again.")
        for w in flat:
            print(f"    visual: {w}")
    return not problems and not frozen and not flat
