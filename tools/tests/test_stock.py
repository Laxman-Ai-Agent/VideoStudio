import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import stock  # noqa: E402


def test_best_file_smallest_1080_in_orientation():
    files = [{"w": 3840, "h": 2160, "link": "4k"}, {"w": 1920, "h": 1080, "link": "hd"},
             {"w": 1280, "h": 720, "link": "720"}, {"w": 1080, "h": 1920, "link": "tall"}]
    assert stock.best_file(files, "16:9")["link"] == "hd"
    assert stock.best_file(files, "9:16")["link"] == "tall"
    assert stock.best_file(files[2:3], "16:9")["link"] == "720"  # nothing >= 1080: the biggest
    assert stock.best_file(files[3:], "16:9") is None


def test_parsers_and_nasa_manifest():
    px = {"videos": [{"id": 7, "url": "p", "duration": 9, "user": {"name": "A"},
                      "video_files": [{"file_type": "video/mp4", "width": 1920, "height": 1080, "link": "L"}]}]}
    assert stock.parse_pexels(px, "16:9")[0]["link"] == "L"
    pb = {"hits": [{"id": 3, "pageURL": "u", "user": "B", "duration": 6,
                    "videos": {"large": {"url": "X", "width": 1920, "height": 1080}, "tiny": {"url": "", "width": 0, "height": 0}}}]}
    assert stock.parse_pixabay(pb, "16:9")[0]["license"] == "Pixabay Content License"
    na = {"collection": {"items": [{"href": "m.json", "data": [{"nasa_id": "a b", "title": "T", "center": "JPL"}]}]}}
    assert stock.parse_nasa(na)[0]["page"].endswith("a%20b")
    assert stock.nasa_file(["http://x~orig.mp4", "http://x~large.mp4", "http://x.srt"]) == "https://x~large.mp4"
    assert stock.nasa_file(["x.jpg"]) is None


def test_log_source_keeps_old_entries(tmp_path):
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets" / "sources.json").write_text('{"photos/a.jpg": {"license": "CC0", "url": "u"}}', "utf-8")
    stock.log_source(tmp_path, "stock/x.mp4", {"license": "Pexels License", "page": "p", "author": "A", "src": "pexels"})
    data = json.loads((tmp_path / "assets" / "sources.json").read_text("utf-8"))
    assert set(data) == {"photos/a.jpg", "stock/x.mp4"}


def test_safe_quotes_spaces_only():  # bug: NASA manifest hrefs with spaces crashed urlopen
    assert stock.safe("https://a.b/video/Mars 2020/x~large.mp4?q=1") == "https://a.b/video/Mars%202020/x~large.mp4?q=1"
    assert stock.safe("https://a.b/x%20y") == "https://a.b/x%20y"


def test_sheet_times_capped_for_long_videos():
    assert stock.sheet_times(20, 5) == [0, 5, 10, 15]
    assert len(stock.sheet_times(1800, 5)) == 30  # a 30 min briefing: 30 frames, not 360
    assert stock.sheet_times(0, 5) == [0.0]


def test_cut_args_seek_before_input_and_mute():
    args = stock.cut_args("https://x/a b.mp4", 42, 49, Path("o.mp4"))
    assert args.index("-ss") < args.index("-i")  # input seek: only the needed bytes are fetched
    assert "-an" in args and "https://x/a%20b.mp4" in args


def test_parse_commons_free_licence_and_orientation():
    def page(i, lic, w, h, artist="<a href='x'>Jane &amp; Co</a>"):
        return {"pageid": i, "index": i, "title": f"File:c{i}.webm", "imageinfo": [{
            "url": f"https://u/c{i}.webm", "descriptionurl": f"https://d/{i}", "width": w, "height": h, "duration": 12.4,
            "extmetadata": {"LicenseShortName": {"value": lic}, "Artist": {"value": artist}}}]}
    data = {"query": {"pages": {"2": page(2, "CC BY-SA 4.0", 1920, 1080), "1": page(1, "Public domain", 1280, 720),
                                "3": page(3, "Fair use", 1920, 1080), "4": page(4, "CC0", 1080, 1920)}}}
    got = stock.parse_commons(data, "16:9")
    assert [g["id"] for g in got] == ["1", "2"]  # search order kept, fair use + tall dropped
    assert got[1]["author"] == "Jane & Co" and got[1]["duration"] == 12
    assert [g["id"] for g in stock.parse_commons(data, "9:16")] == ["4"]


def test_cut_args_user_agent_and_no_zero_seek():  # bug: Wikimedia 429 to ffmpeg's UA, -ss 0 failed on ogg -> empty mp4
    args = stock.cut_args("https://u/a.ogv", 0, 8, Path("o.mp4"))
    assert "-ss" not in args and args[args.index("-user_agent") + 1] == stock.UA
    assert stock.safe(r"C:\x\o.mp4") == r"C:\x\o.mp4"
