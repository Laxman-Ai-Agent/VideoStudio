"""epic extension (Mythology series): prompt rules, manifest validation, scenes.json conversion, SFX cues."""
import numpy as np
import pytest
from pydantic import ValidationError

from epic.manifest import DNA, FOOTER, SceneItem, VideoProjectManifest, check_prompt, prompt
from epic.scenes import geo_pct, scene_params, words_between
from epic.sfx import CUES, SR, lay_cues


def good():
    return prompt("Low-angle epic wide shot", ["RAMA"], "Rama draws his bow", "a forest clearing", "volumetric golden sunbeams")


def scene(n, a, b, **kw):
    base = dict(sceneId=n, startTime=a, endTime=b, durationInSeconds=round(b - a, 3), language="te", chapterTitle="c",
                layoutType="fullscreen_parallax", cameraMotion="zoom_in_slow", atmosphereEffect="none", primaryImagePath="p/assets/ai/E01.png",
                sfxCue="none", imagePrompt=good())
    return SceneItem(**{**base, **kw})


def test_prompt_follows_rules():
    p = good()
    assert check_prompt(p) == [] and p.endswith(FOOTER) and DNA["RAMA"] in p


def test_prompt_rule_breaks():
    assert any("footer" in x for x in check_prompt("Wide shot of a forest"))
    assert any('"or"' in x for x in check_prompt(good().replace("draws his bow", "holding a sword or mace")))
    assert any("DNA" in x for x in check_prompt("Wide shot of Ravana on a throne. " + FOOTER))
    assert any("framing" in x for x in check_prompt(good(), "floating_card_left"))
    assert check_prompt(prompt("Medium shot", ["SITA"], "Sita sits", "a garden", "moonlight", "floating_card_left"), "floating_card_left") == []


def test_manifest_validation():
    with pytest.raises(ValidationError):
        scene(1, 0, 3, layoutType="split_screen_vertical")  # no secondary image
    with pytest.raises(ValidationError):
        scene(1, 0, 3, layoutType="map_callout")  # no map data
    with pytest.raises(ValidationError):
        VideoProjectManifest(projectId="x", seriesName="Ramayana", episodeNumber=1, language="te", audioTrackPath="a", bgmTrackPath="b",
                             totalDurationInSeconds=7, scenes=[scene(1, 0, 3), scene(2, 3.5, 7)])  # gap


def test_scene_params_relative_words_and_chapter_swap():
    words = [{"text": "జటాయువు", "start": 3.2, "end": 3.8}, {"text": "కనిపిస్తాడు", "start": 3.9, "end": 4.5}, {"text": "x", "start": 1, "end": 1.4}]
    s2 = scene(2, 3, 6, chapterTitle="d", layoutType="split_screen_diagonal", secondaryImagePath="p/assets/ai/E05.png",
               words=words_between(words, 3, 6, ("జటాయువ",)))
    m = VideoProjectManifest(projectId="x", seriesName="Ramayana", episodeNumber=1, language="te", audioTrackPath="a", bgmTrackPath="b",
                             totalDurationInSeconds=6, scenes=[scene(1, 0, 3, words=words_between(words, 0, 3)), s2])
    rows = scene_params(m)
    sc = rows[1]["params"]["scene"]
    assert rows[1]["params"]["names"] == ["E01", "E05"] and sc["secondary"] == "E05"
    assert sc["words"][0] == {"word": "జటాయువు", "start": .2, "end": .8, "isKeyword": True} and not sc["words"][1]["isKeyword"]
    assert sc["prevChapterTitle"] == "c" and rows[0]["params"]["scene"]["prevChapterTitle"] is None
    assert rows[0]["narration"] == "x"


def test_geo_pct_puts_lanka_south_of_panchavati():
    (x1, y1), (x2, y2) = geo_pct(73.8, 20.0), geo_pct(80.7, 7.9)
    assert 0 < x1 < x2 < 100 and 0 < y1 < y2 < 100


def test_sfx_cues_are_laid_at_scene_starts():
    bed = np.zeros((2, SR * 4))
    out = lay_cues(bed, [(1.0, "war_drum_hit"), (2.0, "unknown")])
    assert out.shape == bed.shape and np.abs(out[:, :SR]).max() == 0 and np.abs(out[:, SR:SR * 2]).max() > .1
    assert all(np.isfinite(f(SR)).all() and len(f(SR)) > SR // 2 for f in CUES.values())


def test_scene_cues_play_at_their_exact_time(tmp_path):
    from pipeline.assemble import sfx_cues
    d = tmp_path / "sfx" / "bell"
    d.mkdir(parents=True)
    (d / "b.wav").write_bytes(b"x")
    assert sfx_cues([(1, 10.0, "motion_graphic", {"cues": [[2.5, "bell"], [3, "missing"]]})], tmp_path) == [(12.5, d / "b.wav")]
