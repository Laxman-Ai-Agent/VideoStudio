"""Pre-render check and the sequence SFX cues (soft swell at sequence cuts, pops at numbers)."""
from pipeline import precheck
from pipeline.assemble import code_beats, sfx_cues
from pipeline.contracts import ScenePlan

SEQ = """<script src="kit.js"></script><script>
  const T = (x) => Math.max(0, x - 1.0);
  shot("L01", { t: 0 }); plate("L02", [0, 0, 1, 1], T(2.0));
  num(0, 10, T(3.5), { x: 1 }); stamp("RISK", 1, 2, T(6.0));
</script>"""


def _plan(scenes):
    return ScenePlan.model_validate({"scenes": scenes})


def _scene(i, a, b, **params):
    return {"id": i, "start": a, "end": b, "visual_type": "motion_graphic", "query": "q", "narration": "n", "params": params}


def test_code_checks_ids_reserved_names_and_syntax():
    assert precheck.check_code(SEQ, ["L01", "L02"]) == []
    errs = precheck.check_code(SEQ, ["L01"])
    assert errs == ["uses picture L02 but params.names has no L02 (empty frame)"]
    assert "window property" in precheck.check_code("<script>\nconst top = 1;\n</script>", [])[0]
    assert "studio.css" in precheck.check_code('<div class="big tx">a</div>', [])[0]
    if precheck.shutil.which("node"):
        assert "parse" in precheck.check_code("<script>const a = ;</script>", [])[0]


def test_plan_timing_images_and_lengths(tmp_path):
    tpl = tmp_path / "templates"
    (tpl / "ok_l01").mkdir(parents=True)
    (tpl / "ok_l01" / "index.html").write_text(SEQ, "utf-8")
    (tmp_path / "a.png").write_bytes(b"x")
    good = _plan([_scene(1, 0, 5, code="ok_l01", names=["L01", "L02"], images=["a.png"]), _scene(2, 5, 10)])
    assert precheck.check(good, tmp_path, tpl, 10.2, 10.0) == []
    bad = _plan([_scene(1, 0, 5, code="gone", images=["b.png"]), _scene(2, 5, 10)])
    errs = precheck.check(bad, tmp_path, tpl, 12.0, None)
    assert any("image missing b.png" in e for e in errs) and any("not in tools/templates" in e for e in errs)
    assert any("narration audio is 12.00" in e for e in errs)


def test_sequence_cuts_whoosh_and_numbers_pop(tmp_path):
    lib, tpl = tmp_path / "lib", tmp_path / "tpl"
    for k in ("whoosh", "pop", "impact"):
        (lib / "sfx" / k).mkdir(parents=True)
        (lib / "sfx" / k / f"{k}.wav").write_bytes(b"x")
    (tpl / "s2").mkdir(parents=True)
    (tpl / "s2" / "index.html").write_text(SEQ, "utf-8")
    assert code_beats(SEQ) == [2.5, 5.0]  # T offset 1.0 removed; plate is not a beat
    scenes = [(1, 0.0, "s1", {"code": "s1"}), (2, 10.0, "s2", {"code": "s2"})]
    cues = [(round(t, 2), f.parent.name) for t, f in sfx_cues(scenes, lib, tpl)]
    assert cues == [(9.85, "whoosh"), (12.5, "pop")]  # the pop 2.5 s later is inside POP_GAP
    off = [(1, 0.0, "s1", {}), (2, 10.0, "s2", {"code": "s2", "pops": False, "sfx": "none"})]
    assert sfx_cues(off, lib, tpl) == []
    paused = [(round(t, 2), f.parent.name) for t, f in sfx_cues(off, lib, tpl, pauses=[(3.0, 6.0)])]
    assert paused == [(3.05, "impact")]  # a sub drop opens each documentary pause


def test_transition_sound_is_soft_and_rare(tmp_path):
    for k in ("whoosh", "swell"):
        (tmp_path / "sfx" / k).mkdir(parents=True)
        (tmp_path / "sfx" / k / f"{k}.wav").write_bytes(b"x")
    scenes = [(i, 10.0 * i, "t", {"code": "c"}) for i in range(5)]  # a cut every 10 s
    cues = [(round(t, 2), f.parent.name) for t, f in sfx_cues(scenes, tmp_path)]
    assert cues == [(9.2, "swell"), (29.2, "swell")]


def test_sfx_gen_makes_original_sounds_once(tmp_path):
    import sfx_gen
    from scipy.io import wavfile
    made = sfx_gen.write(tmp_path)
    assert {f.parent.name for f in made} == {"swell", "whoosh", "pop", "impact", "click", "bell"} and len(made) == 22
    sr, a = wavfile.read(made[0])
    assert sr == 48000 and a.shape[1] == 2 and 0.5 < abs(a).max() / 32767 < 0.75
    assert sfx_gen.write(tmp_path) == []  # never overwrites


def test_pacing_flags_long_stretches_without_a_new_element(tmp_path):
    (tmp_path / "s1").mkdir()
    (tmp_path / "s1" / "index.html").write_text(SEQ, "utf-8")  # changes at 0, 1.0, 2.5, 5.0 (T offset 1)
    plan = _plan([_scene(1, 0, 12, code="s1")])
    assert precheck.pacing(plan, tmp_path) == ["scene 1 (s1): nothing new 5.0-12.0 s (7.0 s)"]
    assert precheck.pacing(plan, tmp_path, max_gap=8) == []


def test_gate_stops_preview_on_long_static_stretch_until_ok(tmp_path, monkeypatch):
    (tmp_path / "s1").mkdir()
    (tmp_path / "s1" / "index.html").write_text(SEQ, "utf-8")  # nothing new 5.0-14.0 s
    plan = _plan([_scene(1, 0, 14, code="s1", cues=[[5, "bell"]], names=["L01", "L02"])])
    monkeypatch.setattr("pipeline.qa.duration", lambda f: 14.0)
    proj = tmp_path / "p"
    (proj / "work").mkdir(parents=True)
    assert precheck.gate(plan, tmp_path, tmp_path, tmp_path / "a.mp3", 14.0) is True  # final: warning only
    assert precheck.gate(plan, tmp_path, tmp_path, tmp_path / "a.mp3", 14.0, proj) is False
    (proj / "work" / "pacing.ok").write_text("fine", "utf-8")
    assert precheck.gate(plan, tmp_path, tmp_path, tmp_path / "a.mp3", 14.0, proj) is True


def test_hook_wants_an_early_picture_beats_and_a_question_number_or_twist(tmp_path):
    from types import SimpleNamespace as W
    (tmp_path / "s1").mkdir()
    (tmp_path / "s1" / "index.html").write_text(SEQ, "utf-8")  # shot at 0, changes at 1.0 / 2.5 / 5.0
    plan = _plan([_scene(1, 0, 14, code="s1")])
    flat = [W(text="మోకాలు", start=0.2), W(text="నొప్పి", start=0.8)]
    assert precheck.hook(plan, tmp_path, flat) == ["hook: no question, number or twist in the first 5 s of narration"]
    assert precheck.hook(plan, tmp_path, flat + [W(text="ఎందుకు?", start=1.5)]) == []
    assert precheck.hook(plan, tmp_path, [W(text="పొర", start=0.2), W(text="కాదు", start=0.6)]) == []
    late = _plan([_scene(1, 0, 14)])  # a plain scene: on screen at 0 but no beats inside
    assert precheck.hook(late, tmp_path, []) == ["hook: only 1 visual change(s) in the first 5 s (want >= 3)"]


def test_gate_stops_flat_videos_with_repeated_pictures_or_no_depth_shots(tmp_path, monkeypatch):
    monkeypatch.setattr("pipeline.qa.duration", lambda f: 20.0)
    (tmp_path / "a.png").write_bytes(b"x")
    for name, js in (("flat", 'shot("L01", { t: 0 }); say("the deep sea"); // deep: later'), ("deep", 'shot("L01", { t: 0, deep: 1 });')):
        (tmp_path / name).mkdir()
        (tmp_path / name / "index.html").write_text(f"<script>{js}</script>", "utf-8")
    plan = lambda code, n: _plan([_scene(i + 1, i * 5, i * 5 + 5, code=code, names=["L01"], images=["a.png"] if i < n else [],
                                          cues=[[1, "bell"]] if i == 1 else []) for i in range(4)])
    assert precheck.repeats(plan("deep", 3)) == []
    assert "a.png is in 4 scenes" in precheck.repeats(plan("deep", 4))[0]
    assert precheck.depth_scenes(plan("flat", 1), tmp_path) == 0  # neither a comment nor words on screen
    assert precheck.depth_scenes(_plan([_scene(1, 0, 5)]), tmp_path) is None  # stock scenes: rule does not apply
    long, short = tmp_path / "16x9", tmp_path / "9x16"
    for p in (long, short):
        (p / "work").mkdir(parents=True)
    run = lambda pl, p: precheck.gate(pl, tmp_path, tmp_path, tmp_path / "a.mp3", 20.0, p)
    assert run(plan("deep", 3), long) is True
    assert run(plan("flat", 3), long) is False and run(plan("flat", 3), short) is True  # depth: long videos only
    assert run(plan("deep", 4), short) is False and run(plan("deep", 4), None) is True  # finals are not stopped
    (long / "work" / "visual.ok").write_text("fine", "utf-8")
    assert run(plan("flat", 4), long) is True


def test_every_video_needs_a_subscribe_popup_in_the_middle_not_only_at_the_end(tmp_path):
    plan = lambda *at: _plan([_scene(i + 1, i * 25, i * 25 + 25, code="x", cues=[[t - i * 25, "bell"] for t in at if t // 25 == i]) for i in range(4)])
    assert precheck.mid_popup(plan(50)) and precheck.mid_popup(plan(40, 97))
    assert not precheck.mid_popup(plan()) and not precheck.mid_popup(plan(2, 97))
    assert any("pop-up" in w for w in precheck.visuals(plan(97), tmp_path, wide=False))
    assert not precheck.visuals(plan(50, 97), tmp_path, wide=False)
