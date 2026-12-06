"""Creative direction (2026-11-10): motion in the theme, style memory, distinct look, variety, small captions."""
import re

from pipeline import identity as idt
from pipeline import render as rnd
from pipeline import theme as th
from pipeline.config import TOOLS
from pipeline.contracts import Brand, ScenePlan, ThemeSpec

A = ThemeSpec(name="tech", colors={"background": "#0B1426", "accent": "#22D3EE"},
              fonts={"heading": "Anek Telugu", "body": "Hind Guntur"},
              background={"type": "linear", "pattern": "grid", "texture": "particles"}, text={"shadow": "soft"})
B = ThemeSpec(name="paper", colors={"background": "#F2EEE6", "accent": "#E03A2F"},
              fonts={"heading": "DM Serif Display", "body": "Mandali", "hero": "Bebas Neue"},
              background={"type": "solid", "pattern": "none", "texture": "paper"}, text={"shadow": "none"},
              motion={"text_in": "mask", "camera": "push", "transitions": ["dip", "slide"]})
BT = ["blur", "wipe", "zoom"]
BRAND = Brand(formats={"16:9": {"width": 1920, "height": 1080}}, colors={}, fonts={})


def _plan(types, trans=None):
    return ScenePlan(scenes=[{"id": i + 1, "start": i, "end": i + 1, "narration": "x", "visual_type": t, "query": "q",
                              "on_screen_text": "", "params": {"transition": trans[i]} if trans and i else {}}
                             for i, t in enumerate(types)])


def test_same_look_scores_high_and_a_new_direction_scores_low():
    assert idt.similarity(A, A, BT)[0] == 1.0
    score, shared = idt.similarity(A, B, BT)
    assert score <= idt.MAX_SIMILAR and "heading font" not in shared


def test_previous_videos_are_the_style_memory(tmp_path):
    for name, t in (("01__10-NOV-2026__a", A), ("02__10-NOV-2026__b", B), ("03__10-NOV-2026__c", None)):
        (tmp_path / name / "work").mkdir(parents=True)
        if t:
            (tmp_path / name / "work" / "theme.json").write_text(t.model_dump_json(), "utf-8")
    me = tmp_path / "03__10-NOV-2026__c"
    assert [n for n, _ in idt.previous(me)] == ["02__10-NOV-2026__b", "01__10-NOV-2026__a"]
    assert "Mandali" in idt.memory_md(me, BT)
    assert idt.identity_check(me, A, BT).status == "warn"           # same as 01__10-NOV-2026__a
    assert idt.identity_check(me, A, BT, final=True).status == "fail"
    new = B.model_copy(update={"fonts": {"heading": "Oswald", "body": "Mallanna"}, "colors": {"background": "#2A0E0E",
                       "accent": "#9BE15D"}, "motion": {"text_in": "rise", "camera": "tilt", "transitions": ["circle"]},
                       "background": {"type": "solid", "pattern": "lines", "texture": "smoke"}, "captions": {"style": "pill"}, "text": {"title_style": "italic"}})  # limit 10% (2026-11-29)
    assert idt.identity_check(me, new, BT).status == "ok"


def test_previous_inside_a_group_folder_in_a_channel(tmp_path):
    grp = tmp_path / "The Dark World" / "AI_Doctor"
    (grp / "01__10-NOV-2026__g" / "work").mkdir(parents=True)
    (grp / "01__10-NOV-2026__g" / "work" / "theme.json").write_text(A.model_dump_json(), "utf-8")
    (grp / "02__10-NOV-2026__h").mkdir()
    assert [n for n, _ in idt.previous(grp / "02__10-NOV-2026__h")] == ["01__10-NOV-2026__g"]


def test_previous_sees_projects_in_other_channel_folders(tmp_path):
    """Bug 2026-11-17: after the move, earlier videos sit in channel folders; the look memory must still find them."""
    (tmp_path / "The Dark World" / "01__10-NOV-2026__a" / "work").mkdir(parents=True)
    (tmp_path / "The Dark World" / "01__10-NOV-2026__a" / "work" / "theme.json").write_text(A.model_dump_json(), "utf-8")
    (tmp_path / "Healthdecode" / "02__10-NOV-2026__b" / "work").mkdir(parents=True)
    (tmp_path / "Healthdecode" / "02__10-NOV-2026__b" / "work").joinpath("theme.json").write_text(B.model_dump_json(), "utf-8")
    me = tmp_path / "Healthdecode" / "03__10-NOV-2026__c"
    me.mkdir()
    assert [n for n, _ in idt.previous(me)] == ["02__10-NOV-2026__b", "01__10-NOV-2026__a"]


def test_variety_flags_three_in_a_row():
    ok = _plan(["photo", "photo", "chart", "photo"])
    assert idt.variety_check(ok, rnd.transitions(ok, BRAND.model_copy(update={"transitions": ["dip", "blur"]}))).status == "ok"
    brand = BRAND.model_copy(update={"transitions": ["dip"]})
    bad = idt.variety_check(ok, rnd.transitions(ok, brand), final=True)
    assert bad.status == "fail" and "transition 'dip'" in bad.detail


def test_theme_motion_is_validated_and_drives_transitions(tmp_path):
    (tmp_path / "Hind Guntur").mkdir()
    (tmp_path / "Hind Guntur" / "x.ttf").write_bytes(b"x")
    t = th.build("x", {"preset": "p", "motion": {"text_in": "wobble", "camera": "push", "transitions": ["slide", "spin"]},
                       "direction": {"tone": "calm"}}, {"p": {"colors": {}, "fonts": {"body": "Hind Guntur"}}}, tmp_path)
    assert t.motion == {"text_in": "pop", "camera": "push", "transitions": ["slide"]} and t.direction["tone"] == "calm"
    assert len(t.issues) == 2
    plan = _plan(["photo", "chart", "map"], [None, None, "flash"])
    assert rnd.transitions(plan, BRAND.model_copy(update={"transitions": ["blur"]}), t) == {1: ("", "slide"), 2: ("slide", "flash"),
                                                                                3: ("flash", "")}


def test_captions_are_small():
    css = (TOOLS / "templates" / "_shared" / "studio.css").read_text("utf-8")
    land = float(re.search(r"\.cap-page \{[^}]*?font-size: calc\(var\(--u\) \* ([\d.]+)", css).group(1))
    port = float(re.search(r"\.portrait \.cap-page \{ font-size: calc\(var\(--u\) \* ([\d.]+)", css).group(1))
    # 2026-11-10: first halved (5.2 / 6.4 -> 2.9 / 4.3), then the user asked for bigger again -> 3.6 / 5.2; stay below the old big size
    assert land <= 3.7 and port <= 5.3


def test_title_goes_to_the_calm_part_of_the_picture(tmp_path):
    from PIL import Image, ImageDraw
    from pipeline import textzone
    img = Image.new("RGB", (1600, 900), "#202020")
    d = ImageDraw.Draw(img)
    for x in range(0, 800, 16):  # busy stripes on the left half, the right half stays empty
        d.line([(x, 0), (x, 900)], fill="#F0F0F0", width=6)
    img.save(tmp_path / "p.png")
    z = textzone.pick(tmp_path / "p.png", 1920, 1080)
    assert z["name"] in ("right", "top-right", "bottom-right") and z["tone"] == "dark"
    assert textzone.pick(tmp_path / "missing.png", 1920, 1080) is None


def test_caption_style_is_validated():
    t = th.validate(ThemeSpec(name="x", colors={}, fonts={}, captions={"style": "card"}))
    assert t.captions == {"style": "box", "font": "body"} and any("captions.style" in i for i in t.issues)


def test_title_style_is_validated_and_styled():
    t = th.validate(ThemeSpec(name="x", colors={}, fonts={}, text={"title_style": "wavy"}))
    assert t.text["title_style"] == "plain" and any("title_style" in i for i in t.issues)
    css = (TOOLS / "templates" / "_shared" / "studio.css").read_text("utf-8")
    assert all(f".ts-{s} " in css for s in th.TITLE_STYLES - {"plain"})  # every style has CSS


def test_same_channel_brand_is_not_compared_with_itself(tmp_path):
    Z = A.model_copy(update={"direction": {"brand": "zumba-fitness"}})
    for name in ("01__10-NOV-2026__a", "02__10-NOV-2026__b"):
        (tmp_path / name / "work").mkdir(parents=True)
    (tmp_path / "01__10-NOV-2026__a" / "work" / "theme.json").write_text(Z.model_dump_json(), "utf-8")
    me = tmp_path / "02__10-NOV-2026__b"
    assert idt.identity_check(me, Z, BT, final=True).status == "ok"      # same brand look on purpose
    assert idt.identity_check(me, A, BT, final=True).status == "fail"    # no brand: still a copy


def test_forked_kit_is_caught_by_the_code_fingerprint(tmp_path):
    """User rule 2026-12-06 "100% fresh design": a kit forked from an earlier video (new prefix, colours,
    numbers) is a copy; freshly written code is not."""
    import json
    tpl, root = tmp_path / "tpl", tmp_path / "proj"
    body = [f"  .{{p}}-card{i} {{{{ position: absolute; border-radius: {i}px; box-shadow: 0 0 {i}px #ff0000; }}}}"
            for i in range(40)]

    def video(name, kit, prefix, lines):
        (tpl / kit).mkdir(parents=True)
        (tpl / kit / f"{prefix}.js").write_text("\n".join(x.format(p=prefix) for x in lines), "utf-8")
        (root / name / "work").mkdir(parents=True)
        (root / name / "work" / "scenes.json").write_text(json.dumps({"scenes": [{"params": {"kit": kit}}]}), "utf-8")
        return root / name

    video("01__10-NOV-2026__a", "a_kit", "ak", body)
    fork = video("02__10-NOV-2026__b", "b_kit", "bk", [x.replace("#ff0000", "#00ff00").replace(": 0 0", ": 0 1") for x in body])
    fresh = video("03__10-NOV-2026__c", "c_kit", "ck", [f"  const wave{i} = drawSpiral({{{{ turns: {i}, ink: K.ink }}}});" for i in range(40)])
    assert idt._norm(".ak-card { color: #FF0000; top: 12px }", {"ak"}) == ".k-card { color: #c; top: 0px }"
    bad = idt.code_check(fork, final=True, templates=tpl)
    assert bad.status == "fail" and "01__10-NOV-2026__a" in bad.detail
    assert idt.code_check(fresh, final=True, templates=tpl).status == "ok"
    assert idt.code_check(root / "01__10-NOV-2026__a", templates=tpl).detail.startswith("no earlier videos")
