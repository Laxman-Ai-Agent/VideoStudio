import json

from pipeline import desc_txt


def test_short_takes_reel_captions_from_long(tmp_path):
    long_out, short_out = tmp_path / "16x9" / "output", tmp_path / "9x16" / "output"
    long_out.mkdir(parents=True), short_out.mkdir(parents=True)
    (long_out / "metadata.json").write_text(json.dumps({"description": "L", "facebook": "FB", "instagram": "IG"}), "utf-8")
    (short_out / "metadata.json").write_text(json.dumps(
        {"title_options": ["a", "b", "c", "d"], "description": "S", "tags": ["x", "y"]}), "utf-8")
    assert desc_txt.write(short_out)
    text = (short_out / desc_txt.NAME).read_text("utf-8")
    assert "1. a\n2. b\n3. c\n" in text and "4. d" not in text
    assert "x, y" in text and "FB" in text and "IG" in text and text.count(desc_txt.LINE) == 4
    assert not desc_txt.write(short_out)  # unchanged text: file not rewritten
