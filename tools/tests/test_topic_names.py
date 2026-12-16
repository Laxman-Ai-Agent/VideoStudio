from pipeline import topic_names as t


def row(topic, status="VIDEO GENERATED", title="", run="DONE"):
    return [topic, "", "", "", run, "", "", status, "", title]


def test_only_generated_videos_with_another_title_are_renamed():
    rows = [row("001_old", title="New: A | B?"), row("002_Same", title="Same"), row("003_x", status="", title="T"),
            row("004_x"), row("005_x", title="T", run="RUNNING"), row("006_x", status="UPLOADED", title=" Up "), []]
    assert t.wanted(rows) == [("001_old", "001_New: A | B?"), ("006_x", "006_Up")]


def test_folder_name_drops_what_windows_forbids_and_cuts_at_a_word():
    assert t.folder_name("001_Sleep Apnea: why? | really.") == "001_Sleep Apnea why really"
    assert t.folder_name("001_aaa bbb ccc", 12) == "001_aaa bbb" and t.folder_name("001_aaa bbb", 11) == "001_aaa bbb"


class Sheet:
    """Just enough of the Google session: one tab, A..J."""
    def __init__(self, rows):
        self.rows, self.status_code, self.ok = [["Topic / Script", "", "", "", "RUN", "", "", "UPLOAD", "", "LV Title"], *rows], 200, True

    def get(self, *a, **k):
        return self

    def post(self, url, json):
        for d in json["data"]:
            self.rows[int(d["range"].split("!A")[1]) - 1][0] = d["values"][0][0]
        return self

    def json(self):
        return {"values": self.rows}


def test_sheet_and_folder_get_the_title(tmp_path, monkeypatch):
    monkeypatch.setattr(t, "CACHE", tmp_path / "cache")
    monkeypatch.setattr(t, "PROJECTS", tmp_path)
    ch = tmp_path / "Zumba Fitness"
    (ch / "001_old" / "scripts").mkdir(parents=True)
    (ch / "001_old" / "scripts" / "a.py").write_text("P = 'Zumba Fitness/001_old'", "utf-8")
    s = Sheet([row("001_old", title="New: A?"), row("002_no project", title="T")])
    assert len(t.follow_titles(s, "Zumba Fitness", projects_dir=tmp_path)) == 2
    assert [r[0] for r in s.rows[1:]] == ["001_New: A?", "002_T"]
    assert [p.name for p in ch.iterdir()] == ["001_New A"]
    assert (ch / "001_New A" / "scripts" / "a.py").read_text("utf-8") == "P = 'Zumba Fitness/001_New A'"
    assert t.follow_titles(s, "Zumba Fitness", projects_dir=tmp_path) == []  # nothing left, no loop
