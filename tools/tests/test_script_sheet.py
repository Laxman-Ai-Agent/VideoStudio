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
    old = z.CHANNELS["Zumba Fitness"].old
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
