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
from pathlib import Path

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
    end = plan.scenes[-1].end if plan.scenes else 0
    for what, n in (("narration audio", audio_len), ("transcript", transcript_len)):
        if n and abs(end - n) > SLACK:
            errs.append(f"scenes end at {end:.2f} s but the {what} is {n:.2f} s")
    return errs


_ANY_T = re.compile(r"\bT\(([\d.]+)\)")
_SHOT_T = re.compile(r"\bt:\s*([\d.]+)")
MAX_STILL = 5.0  # s: user brief 2026-12-06, a visible change every 3-5 s (warning)
HARD_STILL = 8.0  # s: longer than this stops a preview run until fixed or work/pacing.ok


def pacing(plan, templates: Path, max_gap: float = MAX_STILL) -> list[str]:
    """Warnings (not errors): written sequences with a stretch longer than max_gap where no new element
    enters (every T(x) / shot t: is a change). Camera drift alone does not count."""
    warn = []
    for s in plan.scenes:
        code = (s.params or {}).get("code")
        html = templates / str(code) / "index.html" if code else None
        if not html or not html.exists():
            continue
        src = html.read_text("utf-8")
        m = re.search(r"const T = \(x\) => Math\.max\(0, x - ([\d.]+)\)", src)
        off = float(m.group(1)) if m else 0.0
        times = sorted({0.0, s.end - s.start} | {max(0.0, float(t) - off) for t in _ANY_T.findall(src)}
                       | {float(t) for t in _SHOT_T.findall(src)})
        times = [t for t in times if t <= s.end - s.start]
        gaps = [(a, b) for a, b in zip(times, times[1:]) if b - a > max_gap]
        for a, b in gaps:
            warn.append(f"scene {s.id} ({code}): nothing new {a:.1f}-{b:.1f} s ({b - a:.1f} s)")
    return warn


def gate(plan, root: Path, templates: Path, audio: Path, transcript_len: float, project: Path | None = None) -> bool:
    """Check + print for `studio run` before any render; False = stop. Pacing warns over MAX_STILL and, when
    `project` is given (preview runs), stops over HARD_STILL unless work/pacing.ok exists."""
    from .qa import duration
    problems, slow = check(plan, root, templates, duration(audio), transcript_len), pacing(plan, templates)
    print(f"  precheck: {len(problems)} problem(s), {len(slow)} slow stretch(es) > {MAX_STILL:.0f} s")
    for w in slow:  # add a beat (callout, number, plate, camera move) in that sequence
        print(f"    pacing: {w}")
    for e in problems:
        print(f"    {e}")
    if problems:
        print("  STOP: fix the problems above, then run again.")
    frozen = pacing(plan, templates, HARD_STILL) if project and not (project / "work" / "pacing.ok").exists() else []
    if frozen and not problems:
        print(f"  STOP: {len(frozen)} stretch(es) over {HARD_STILL:.0f} s with nothing new: add a beat (callout, number,"
              " plate, cam move) in those sequences, or create work/pacing.ok, then run again.")
    return not problems and not frozen
