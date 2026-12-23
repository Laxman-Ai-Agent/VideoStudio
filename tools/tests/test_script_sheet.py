import json

from pipeline import script_sheet as z


class Sheet:
    def __init__(self, rows):
        self.rows, self.posts = rows, []

    def get(self, url):
        return type("R", (), {"ok": True, "json": lambda _: {"values": self.rows}})()

    def post(self, url, json):
        self.posts += json["data"]
        return type("R", (), {"ok": True})()


def project(root, name, finals=("16x9", "9x16")):
    p = root / "Zumba Fitness" / name
    for fmt in ("16x9", "9x16"):
        out = p / fmt / "output"
        out.mkdir(parents=True)
        (out / "metadata.json").write_text(json.dumps({k: f"{fmt} {k}" for k in (
            "title", "description", "facebook_long", "facebook", "instagram")} | {"tags": ["a", "b"]}), "utf-8")
        if fmt in finals:
            (out / "v.mp4").write_bytes(b"")
    return p


HEAD = [""] * 9 + z.HEADERS


def test_deep_think_fills_its_own_tab_from_metadata(tmp_path):
    project(tmp_path, "001_x").parent.rename(tmp_path / "Deep Think")
    s = Sheet([HEAD, ["001_x"]])
    z.sync(s, tmp_path)
    assert [d["range"] for d in s.posts] == [f"Deep-Think!{c}2" for c in "JKLMNOPQR"]


def test_fills_empty_cells_only_and_files_match_the_row(tmp_path):
    p = project(tmp_path, "009_x")
    s = Sheet([HEAD, ["008_y"], ["009_x"] + [""] * 8 + ["my own title"]])
    z.sync(s, tmp_path)
    assert [d["range"] for d in s.posts] == [f"Zumba-Fitness!{c}3" for c in "KLMNOPQR"]
    d = p / "upload_texts"
    assert {f.name for f in d.iterdir()} == set(z.NAMES)
    assert "my own title" in (d / "youtube-long.txt").read_text("utf-8")
    both = (d / "facebook-instagram-short.txt").read_text("utf-8")
    assert "9x16 facebook\n" in both and "9x16 instagram\n" in both


def test_format_without_final_waits(tmp_path):
    p = project(tmp_path, "009_x", finals=("9x16",))
    s = Sheet([HEAD, ["009_x"]])
    z.sync(s, tmp_path)
    assert [d["range"][-2] for d in s.posts] == list("MNOQR")
    assert not (p / "upload_texts" / "youtube-long.txt").exists()


def test_moved_columns_write_nothing(tmp_path, capsys):
    project(tmp_path, "009_x")
    s = Sheet([["A"], ["009_x"]])
    z.sync(s, tmp_path)
    assert not s.posts and "not updated" in capsys.readouterr().out


def test_old_project_order():
    old = {"04": "005"}
    assert z.topic("04__26-NOV-2026__Zumba_Interval_Lactate", old) == "005" and z.topic("008_x", old) == "008"


def test_dark_world_texts_from_its_upload_files(tmp_path):
    p = tmp_path / "The Dark World" / "049_Burj"
    out = p / "16x9" / "output"
    out.mkdir(parents=True)
    (out / "v.mp4").write_bytes(b"")
    (out / "youtube-long-description.txt").write_text(
        "### TITLES\n1. Best\n2. Other\n\n### THUMBNAIL TEXT (2 Lines)\nx\n\n### DESCRIPTION\nD1\n\nD2\n\n### TAGS\na, b\n\n"
        f"### PINNED COMMENT\npin\n\n{z.LINE}\nFACEBOOK LONG VIDEO CAPTION (16x9)\nFB text\n", "utf-8")
    s = Sheet([HEAD, ["049_x"]])
    z.sync(s, tmp_path)
    assert [d["range"] for d in s.posts] == [f"Dark-World!{c}2" for c in "JKLP"]  # no Short final: its cells wait
    assert [d["values"][0][0] for d in s.posts] == ["Best", "D1\n\nD2", "a, b", "FB text"]
    assert "D1\n\nD2" in (p / "upload_texts" / "youtube-long.txt").read_text("utf-8")
    assert not (p / "upload_texts" / "youtube-short.txt").exists()


def test_rows_move_under_their_status_group():
    from pipeline.script_sheet import moves

    def row(name, status, run="DONE"):
        return [name, "", "", "", run, "", "", status]
    rows = [row("a", "UPLOADED"), row("b", "VIDEO GENERATED"), row("c", ""), row("d", "VIDEO GENERATED"), row("e", "AUDIO GENERATED"),
            row("f", "UPLOADED"), []]
    now = [r[0] if r else "" for r in rows]
    for at, to in moves(rows):
        assert at > to  # only upwards: the sheet's destination index is then the final place
        now.insert(to, now.pop(at))
    assert now == ["a", "f", "b", "d", "c", "e", ""]
    assert moves([*rows, row("g", "", "START")]) == []  # a script run is waiting or working


def test_template_texts_are_not_filled(tmp_path, capsys):
    p = project(tmp_path, "009_x")
    meta = p / "16x9" / "output" / "metadata.json"
    d = json.loads(meta.read_text("utf-8"))
    old = "Why does the heart skip a beat at night?\n\nKey Topics:\n- one thing\n- two things\n\nMyths:\n- a\n- b\n\nChapters:\n0:00 Start\n0:20 Go"
    new = "Where do kidney stones really come from?\n\nKey Topics:\n- other thing\n- new things\n\nMyths:\n- c\n- d\n\nChapters:\n0:00 Stone\n0:30 End"
    meta.write_text(json.dumps(d | {"title": "Kidney stones", "description": new}), "utf-8")
    s = Sheet([HEAD, ["008_y"] + [""] * 8 + ["Heart beats", old], ["009_x"]])
    z.sync(s, tmp_path)
    assert [x["range"][-2] for x in s.posts] == list("MNOQR")  # the Short is fine and goes in
    assert "same headings" in capsys.readouterr().out and not (p / "upload_texts" / "youtube-long.txt").exists()
    fresh = new.replace("Key Topics:", "From salt to stone:").replace("Myths:", "Heard these?").split("\n\n")
    meta.write_text(json.dumps(d | {"title": "Kidney stones", "description": "\n\n".join([fresh[0], fresh[3], *fresh[1:3]])}), "utf-8")
    s.posts.clear()
    z.sync(s, tmp_path)
    assert [x["range"][-2] for x in s.posts][:2] == ["J", "K"]


def test_template_check_titles_and_fixed_parts():
    from pipeline.template_check import body, problems
    old = [(f"{w} ఎందుకు వస్తుంది? | {w} కారణం ఏంటి?", f"{w} text number {i}") for i, w in enumerate(("TB", "Asthma", "BP", "Stroke"))]
    assert len(problems("COPD ఎందుకు వస్తుంది? | COPD లక్షణాలు ఏంటి?", "fresh words", old)) == 2
    assert problems("పొగ Lungs ని ఎలా మారుస్తుంది", "fresh words", old) == []
    assert body("one\n\nStudies & Sources:\nNASA\n\n⚠️ Educational only\nfooter\n\ntwo").split() == ["one", "two"]


def test_repeated_caption_is_held_back_alone(tmp_path, capsys):
    p = project(tmp_path, "009_x")
    meta = p / "9x16" / "output" / "metadata.json"
    cta = "Show this reel to your gym friend today"
    meta.write_text(json.dumps(json.loads(meta.read_text("utf-8")) | {"facebook": f"New hook here\n{cta}", "instagram": "Fresh words\n@handle Follow"}), "utf-8")
    s = Sheet([HEAD, ["008_y"] + [""] * 15 + [f"Old hook\n{cta}", "Other words\n@handle Follow"], ["009_x"]])
    z.sync(s, tmp_path)
    assert [d["range"][-2] for d in s.posts] == list("JKLMNOPR")
    assert "FB SV CAPTIONS texts NOT filled" in capsys.readouterr().out


def test_ai_tells():
    from pipeline.template_check import ai_tells, caption_problems
    robot = "Wow!\n🔹 Repair: chip fixed\n🔹 Signal: one day\n🔹 Record: old songs\n✅ a\n✅ b"
    assert len(ai_tells(robot)) == 2 and caption_problems(robot, [])
    assert ai_tells("యొక్క పని ఊహించుకోండి") and not ai_tells("ఒక్కసారి ఊహించుకోండి, signal రావడానికి రోజు పడుతుంది.")
    assert not ai_tells("Chapters:\n0:00 A: b\n0:10 C: d\n0:20 E: f\n\nపాడైన chip ని భూమి నుంచే బాగు చేశారు.")
