"""identity: how alike two videos look (style memory) and repetition inside one video.

Style memory = the work/theme.json of every earlier project (fonts, palette, backgrounds, motion and the
creative `direction`). Nothing extra is stored, so no project data is ever discarded. Used by the plan
brief (what to stay away from), `studio.cmd theme NN` and QA (identity + variety checks).
User rule 2026-11-10: a new video is at most 10% alike the previous videos; variety inside a video.
Design fingerprint (user 2026-12-06, "100% fresh design"): the video's own motion code (kit + scene files)
compared line by line with the earlier videos' code, so a forked kit (same cards, layouts, motion) is caught.
"""
import colorsys
import json
import re
from pathlib import Path

from .config import CHANNELS, TOOLS
from .contracts import QACheck, ScenePlan, ThemeSpec
from .project import project_dirs, project_order
from .theme import MOTION_DEFAULT, _rgb

MAX_SIMILAR = 0.10  # max share of look features in common with any previous video (user 2026-11-29: 30% -> 10%)
LOOKBACK = 3        # previous videos compared (project folder order)
RUN = 3             # same transition this many cuts in a row = repetitive


def motion(t: ThemeSpec, brand_transitions=()) -> dict:
    """What the video really used: missing motion values = the defaults render applied."""
    m = {**MOTION_DEFAULT, **t.motion}
    m["transitions"] = list(m.get("transitions") or brand_transitions)
    return m


def _colour_close(a: str, b: str) -> float:
    """1 = same hue family (or both near-grey of similar lightness), 0 = clearly different."""
    try:
        (h1, l1, s1), (h2, l2, s2) = (colorsys.rgb_to_hls(*_rgb(x)) for x in (a, b))
    except ValueError:
        return 0.0
    grey1, grey2 = s1 < 0.15, s2 < 0.15
    if grey1 or grey2:
        return max(0.0, 1 - abs(l1 - l2) / 0.3) if grey1 == grey2 else 0.0
    d = min(abs(h1 - h2), 1 - abs(h1 - h2)) * 360
    return max(0.0, 1 - d / 40) * max(0.0, 1 - abs(l1 - l2) / 0.5)


def similarity(a: ThemeSpec, b: ThemeSpec, brand_transitions=()) -> tuple[float, list[str]]:
    """0..1 share of look features in common + the names of the shared ones."""
    ma, mb = motion(a, brand_transitions), motion(b, brand_transitions)
    eq = lambda x, y: 1.0 if x == y else 0.0  # noqa: E731
    ta, tb = set(ma["transitions"]), set(mb["transitions"])
    hero = lambda t: t.fonts.get("hero") or t.fonts.get("heading")  # noqa: E731
    parts = {  # weights sum to 1
        "heading font": (0.18, eq(a.fonts.get("heading"), b.fonts.get("heading"))),
        "body font": (0.10, eq(a.fonts.get("body"), b.fonts.get("body"))),
        "hero font / title style": (0.05, eq(hero(a), hero(b)) * 0.5
                                    + 0.5 * eq(a.text.get("title_style", "plain"), b.text.get("title_style", "plain"))),
        "accent colour": (0.15, _colour_close(a.colors.get("accent", ""), b.colors.get("accent", ""))),
        "background colour": (0.10, _colour_close(a.colors.get("background", ""), b.colors.get("background", ""))),
        "background style": (0.10, sum(eq(a.background.get(k), b.background.get(k))
                                       for k in ("type", "pattern", "texture")) / 3),
        "text animation": (0.12, eq(ma["text_in"], mb["text_in"])),
        "camera move": (0.05, eq(ma["camera"], mb["camera"])),
        "transitions": (0.10, len(ta & tb) / len(ta | tb) if ta | tb else 1.0),
        "caption style": (0.05, eq(a.captions.get("style", "box"), b.captions.get("style", "box"))),
    }
    return round(sum(w * v for w, v in parts.values()), 2), [k for k, (_, v) in parts.items() if v >= 0.5]


def _earlier(project: Path) -> tuple[Path, list[Path]]:
    """(topic folder, earlier topic folders newest first). Variations of one topic (03_Topic/16x9, /9x16)
    share a look on purpose: they are compared with earlier topics only."""
    if re.match(r"^\d+x\d+$", project.name):
        project = project.parent
    root = project.parent  # projects/ itself, or a channel / group folder inside it
    if root.name in CHANNELS:
        root = root.parent
    elif root.parent.name in CHANNELS:
        root = root.parent.parent
    me = project_order(project)
    earlier = [x for x in project_dirs(root) if me and project_order(x) and project_order(x) < me]
    return project, sorted(earlier, key=project_order, reverse=True)


def previous(project: Path, n: int = LOOKBACK) -> list[tuple[str, ThemeSpec]]:
    """The n projects before this one (folder name order) that have a theme, newest first."""
    out = []
    for d in _earlier(project)[1]:
        f = next((g for g in [d / "work" / "theme.json", *sorted(d.glob("*x*/work/theme.json"))] if g.exists()), None)
        if f:
            try:
                out.append((d.name, ThemeSpec.model_validate_json(f.read_text("utf-8"))))
            except ValueError:
                continue
        if len(out) >= n:
            break
    return out


def describe(t: ThemeSpec, brand_transitions=()) -> str:
    """One line of style memory for a video."""
    m, d = motion(t, brand_transitions), t.direction
    look = f"{d.get('look', '')} | " if d.get("look") else ""
    return (f"{look}theme {t.name}; fonts {t.fonts.get('heading')} / {t.fonts.get('body')} / hero {t.fonts.get('hero')}; "
            f"bg {t.colors.get('background')} {t.background.get('type')} {t.background.get('pattern')} "
            f"{t.background.get('texture')}; accent {t.colors.get('accent')}; captions {t.captions.get('style', 'box')}; "
            f"text_in {m['text_in']}; camera {m['camera']}; transitions {m['transitions']}")


def memory_md(project: Path, brand_transitions=()) -> str:
    rows = [f"- {name}: {describe(t, brand_transitions)}" for name, t in previous(project)]
    return "\n".join(rows) or "(no earlier videos)"


def identity_check(project: Path, theme: ThemeSpec, brand_transitions=(), final: bool = False) -> QACheck:
    brand = theme.direction.get("brand")  # one channel brand look on purpose (e.g. Zumba Fitness): not compared with itself
    rows = [(name, *similarity(theme, t, brand_transitions)) for name, t in previous(project)
            if not brand or t.direction.get("brand") != brand]
    worst = max(rows, key=lambda r: r[1], default=None)
    if worst is None or worst[1] <= MAX_SIMILAR:
        detail = f"max {worst[1]:.0%} alike {worst[0]}" if worst else "no earlier videos"
        return QACheck(name="identity", status="ok", detail=detail + f" (limit {MAX_SIMILAR:.0%})")
    return QACheck(name="identity", status="fail" if final else "warn",
                   detail=f"{worst[1]:.0%} alike {worst[0]} (limit {MAX_SIMILAR:.0%}); shared: {', '.join(worst[2])}")


def variety_check(plan: ScenePlan, trans: dict[int, tuple[str, str]], final: bool = False) -> QACheck:
    """The same (non-cut) transition RUN cuts in a row. Visual type runs are already refused by ScenePlan."""
    outs = [(s.id, trans.get(s.id, ("", ""))[1]) for s in plan.scenes[:-1]]
    issues, run = [], 1
    for (_, prev), (sid, cur) in zip(outs, outs[1:]):
        run = run + 1 if cur and cur == prev else 1
        if run == RUN:
            issues.append(f"transition {cur!r} {RUN}x in a row (at scene {sid})")
    return QACheck(name="variety", status=("fail" if final else "warn") if issues else "ok",
                   detail="; ".join(issues) or f"no transition {RUN}x in a row")


def _norm(line: str, prefixes: set[str]) -> str:
    """One code line with what a fork changes cheaply (class prefix, colours, numbers, spacing) taken out."""
    s = line.strip().lower()
    for p in prefixes:
        s = re.sub(rf"\b{re.escape(p)}(?=[-_.(])", "k", s)
    s = re.sub(r"#[0-9a-f]{3,8}\b", "#c", s)
    return re.sub(r"\s+", " ", re.sub(r"\d+(\.\d+)?", "0", s))


def code_lines(topic: Path, templates: Path = TOOLS / "templates") -> set[str]:
    """Design fingerprint of a video: normalized lines (>= 30 chars) of its motion kit(s) and scene code.
    Shared libraries (viz_lib, studio.js) are left out: they are meant to be shared."""
    scenes = []
    for f in [topic / "work" / "scenes.json", *sorted(topic.glob("*x*/work/scenes.json"))]:
        if f.exists():
            try:
                scenes += json.loads(f.read_text("utf-8")).get("scenes", [])
            except ValueError:
                continue
    kits = {s.get("params", {}).get("kit") for s in scenes} - {None, ""}
    kit_files = [x for k in sorted(kits) for x in sorted((templates / k).glob("*.js"))]
    codes = {s.get("params", {}).get("code") for s in scenes} - {None, ""}
    files = kit_files + [templates / c / "index.html" for c in sorted(codes) if (templates / c / "index.html").exists()]
    prefixes = {re.sub(r"\d+$", "", x.stem) for x in kit_files}
    lines = {_norm(ln, prefixes) for x in files for ln in x.read_text("utf-8", errors="ignore").splitlines()}
    return {ln for ln in lines if len(ln) >= 30}


def code_check(project: Path, theme: ThemeSpec | None = None, final: bool = False,
               templates: Path = TOOLS / "templates") -> QACheck:
    """Share of this video's motion code already in one of the last LOOKBACK videos (forked kits score 30-60%,
    fresh ones 2-8% on the 2026-12 projects). Same channel brand (theme.direction.brand) is not compared."""
    topic, earlier = _earlier(project)
    mine = code_lines(topic, templates)
    if not mine:
        return QACheck(name="fresh design", status="ok", detail="no written motion code")
    brand, rows = (theme.direction.get("brand") if theme else None), []
    for d in earlier:
        if brand and _brand(d) == brand:
            continue
        theirs = code_lines(d, templates)
        if theirs:
            rows.append((d.name, len(mine & theirs) / len(mine)))
        if len(rows) >= LOOKBACK:
            break
    worst = max(rows, key=lambda r: r[1], default=None)
    if worst is None or worst[1] <= MAX_SIMILAR:
        detail = f"max {worst[1]:.0%} code reused from {worst[0]}" if worst else "no earlier videos"
        return QACheck(name="fresh design", status="ok", detail=detail + f" (limit {MAX_SIMILAR:.0%})")
    return QACheck(name="fresh design", status="fail" if final else "warn",
                   detail=f"{worst[1]:.0%} of the motion code (kit + scenes) copied from {worst[0]} "
                          f"(limit {MAX_SIMILAR:.0%}): write a new kit, do not fork")


def _brand(d: Path):
    f = next((g for g in [d / "work" / "theme.json", *sorted(d.glob("*x*/work/theme.json"))] if g.exists()), None)
    try:
        return json.loads(f.read_text("utf-8")).get("direction", {}).get("brand") if f else None
    except ValueError:
        return None
