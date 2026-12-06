"""studio.py sub-commands besides `run`: per-video theme, `assets`, `theme` (split out of studio.py, 450-line rule)."""
import json
from pathlib import Path

from pipeline import assets, pending
from pipeline.config import BRAND, LIBRARY, ROOT
from pipeline.contracts import Brand, Resolved, ScenePlan, Transcript
from pipeline.ingest import AmbiguousInput, ingest, ingest_shared
from pipeline.project import atomic_write, is_variation, project_key, run_stage, upload_target

NEEDS_USER = 2  # exit code: stopped at a point where the user or Claude must act


def make_theme(p: Path, force: bool = False):
    """theme stage: work/theme.json from the project's text (+ project theme.json overrides)."""
    from pipeline import theme as th
    from pipeline.contracts import ThemeSpec
    w, manual = p / "work", p / "theme.json"
    if is_variation(p) and not manual.exists():
        manual = p.parent / "theme.json"  # one look for every variation of the topic
    out = w / "theme.json"
    inputs = [f for f in (w / "transcript.json", w / "scenes.json", manual, *sorted((p / "input").glob("script.*")),
                          *sorted(th.PRESETS.glob("*.json"))) if f.exists()]
    fonts = ",".join(sorted(d.name for d in th.FONTS.iterdir() if d.is_dir())) if th.FONTS.is_dir() else ""

    def build():
        override = json.loads(manual.read_text("utf-8")) if manual.exists() else None
        spec = th.build(th.theme_text(p), override)
        if "viz" not in spec.motion:  # chart / number / map looks unlike the last videos (pipeline/viz.py)
            from pipeline import identity, viz
            spec.motion["viz"] = viz.pick((p.parent if is_variation(p) else p).name,
                                          [t.motion for _, t in identity.previous(p, viz.LOOKBACK)])
        atomic_write(out, spec.model_dump_json(indent=2))

    run_stage(p, "theme", inputs, [out], build, force=force, extra=fonts)
    return ThemeSpec.model_validate_json(out.read_text("utf-8"))


def transcript_words(p: Path) -> list:
    f = p / "work" / "transcript.json"
    return Transcript.model_validate_json(f.read_text("utf-8")).words if f.exists() else []


def print_assets(va, p: Path) -> None:
    from pipeline import visual
    sm = va.summary
    print(f"  visual assets: {sm['total']} listed, {sm['found']} ready, {len(sm['to_generate'])} to generate"
          + (f", {len(sm['failed'])} failed {sm['failed']}" if sm["failed"] else "") + f" -> {visual.path(p)}")
    pending.write(va, p)


def assets_command(project: Path) -> int:
    """After uploading generated files (drop/A012.png): match them by id, process, validate, update
    visual-assets.json. Never renders."""
    from pipeline import visual
    from pipeline.resolve import fetch_asset
    if is_variation(project):
        for src, dest in ingest_shared(project.parent):
            print(f"  ingest (shared drop): {src.name} -> {dest.relative_to(project.parent).as_posix()}")
    drop = [f for f in (project / "drop").iterdir() if f.is_file()] if (project / "drop").is_dir() else []
    if drop:
        try:
            print(f"  ingest: moved {len(ingest(project))} file(s)")
        except AmbiguousInput as e:
            print(f"  STOP: {e}")
            return NEEDS_USER
    va = visual.load(project)
    scenes_json, resolved_json = project / "work" / "scenes.json", project / "work" / "resolved.json"
    if va is None or not scenes_json.exists():
        print(f"  no {visual.FILE} yet: run `studio.cmd run {project_key(project) or project.name}` first")
        return NEEDS_USER
    plan = ScenePlan.model_validate_json(scenes_json.read_text("utf-8"))
    resolved = Resolved.model_validate_json(resolved_json.read_text("utf-8")) if resolved_json.exists() else None
    va = visual.sync(va, project, plan, ROOT, resolved, fetch=lambda a: fetch_asset(a, LIBRARY, ROOT),
                     remove_bg=visual.rembg_remover(), words=transcript_words(project))
    visual.save(project, va)
    print_assets(va, project)
    for a in va.assets:
        if a.status not in visual.FOUND:
            print(f"    {a.id}  {a.category:<20} {a.status:<12} {a.name}")
        elif a.validation.get("status") == "warn":
            print(f"    {a.id}  {a.category:<20} warn         {'; '.join(a.validation.get('checks', [])[-2:])}")
    print(f"  upload: save each file as {upload_target(project, 'A012.png').name} (its asset id) in {upload_target(project, 'x').parent}, "
          "or upload it in the dashboard, then run this again.")
    return 0


def theme_command(project: Path, preset: str | None, auto: bool) -> int:
    """Show, pin or re-pick the video's theme. Never renders."""
    from pipeline import theme as th
    manual = project / "theme.json"
    if preset or auto:
        if preset and preset not in th.presets():
            print(f"  unknown preset {preset!r}. Presets: {', '.join(th.presets())}")
            return 1
        cur = json.loads(manual.read_text("utf-8")) if manual.exists() else {}
        cur.pop("preset", None)
        if preset:
            cur["preset"] = preset
        atomic_write(manual, json.dumps(cur, ensure_ascii=False, indent=2))
    t = make_theme(project, force=True)
    print(f"{project.name}: theme {t.name!r} ({t.category}), source {t.source}")
    if t.scores:
        print("  keyword hits: " + ", ".join(f"{k} {v:.0f}" for k, v in sorted(t.scores.items(), key=lambda x: -x[1]) if v))
    print(f"  fonts: heading {t.fonts['heading']}, body {t.fonts['body']}, script {t.fonts['script']}")
    print(f"  colours: " + ", ".join(f"{k} {v}" for k, v in t.colors.items()))
    print(f"  background: {t.background['type']} {t.background['colors']}, pattern {t.background['pattern']}, "
          f"texture {t.background['texture']}")
    print(f"  motion: {t.motion or 'default (pop, drift, brand transitions)'}")
    if t.direction:
        print(f"  direction: {t.direction}")
    from pipeline import identity
    bt = Brand.model_validate_json((BRAND / "brand.json").read_text("utf-8")).transitions
    for name, prev in identity.previous(project):
        score, shared = identity.similarity(t, prev, bt)
        print(f"  vs {name}: {score:.0%} alike" + (f" (shared: {', '.join(shared)})" if shared else ""))
    print(f"  {identity.identity_check(project, t, bt).detail}")
    print(f"  fresh design: {identity.code_check(project, t).detail}")
    for i in t.issues:
        print(f"  fallback: {i}")
    print(f"  saved: {project / 'work' / 'theme.json'}  (overrides: {manual})")
    return 0
