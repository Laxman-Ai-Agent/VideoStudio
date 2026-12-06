"""thumb_auto: still choice by prompt words, readable highlight colour, Chrome draws the options."""
import json

import pytest
from PIL import Image

import thumb_auto


def test_best_still_prefers_matching_unused_prompts(tmp_path):
    a, b = tmp_path / "L01.png", tmp_path / "L02.png"
    prompts = {"L01": "a doctor in a clinic", "L02": "glowing knee bone cutaway"}
    assert thumb_auto.best_still("knee cutaway with glowing bone", [a, b], prompts, set()) == b
    assert thumb_auto.best_still("knee cutaway", [a, b], prompts, {b}) == a  # used once: next option takes another


def test_highlight_colour_is_bright():
    assert thumb_auto.bright("#FFD400") and not thumb_auto.bright("#BE123C") and not thumb_auto.bright("bad")
    html = thumb_auto.page({"main": "పొర కాదు, ఎముక!", "highlight": "ఎముక", "sub": "x"},
                           "bg.png", {"colors": {"accent": "#BE123C", "highlight": "#0EA5E9"}}, 1280, 720, "")
    assert '<span class="hi">ఎముక</span>' in html and ".hi{color:#0EA5E9" in html


@pytest.mark.skipif(thumb_auto.CHROME is None, reason="Chrome not installed")
def test_options_drawn_and_user_thumbnail_kept(tmp_path):
    f = tmp_path / "proj" / "16x9"
    (f / "output").mkdir(parents=True)
    ai = tmp_path / "proj" / "assets" / "ai"
    ai.mkdir(parents=True)
    Image.new("RGB", (640, 360), "navy").save(ai / "L01.png")
    (f / "output" / "metadata.json").write_text(json.dumps({"thumbnail_text": [{"main": "నొప్పి ఎముక నుండి!"}]}), "utf-8")
    Image.new("RGB", (10, 10)).save(f / "output" / "mine.jpg")  # the user's own thumbnail
    (made,) = thumb_auto.make(f)
    assert Image.open(made).size == (1280, 720) and (f / "output" / "mine.jpg").stat().st_size < 1000
