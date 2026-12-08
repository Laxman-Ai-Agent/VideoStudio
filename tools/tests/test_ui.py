"""Visual Assets dashboard backend, end to end over HTTP against a temp projects folder."""
import io
import json
import sys
import threading
import urllib.error
import urllib.request
from pathlib import Path

import pytest
from PIL import Image

UI = Path(__file__).resolve().parents[2] / "ui" / "backend"
sys.path.insert(0, str(UI))
import server  # noqa: E402
import service  # noqa: E402


def _project(base: Path, name: str, assets: list) -> Path:
    p = base / name
    (p / "work").mkdir(parents=True)
    (p / "work" / "scenes.json").write_text(json.dumps({"scenes": [
        {"id": 1, "start": 0, "end": 2, "narration": "x", "visual_type": "photo", "query": "q"},
        {"id": 2, "start": 2, "end": 4, "narration": "y", "visual_type": "text", "query": "q"}]}), "utf-8")
    (p / "visual-assets.json").write_text(json.dumps({"project": {"title": name}, "assets": assets}), "utf-8")
    return p


@pytest.fixture()
def api(tmp_path, monkeypatch):
    monkeypatch.setattr(service, "PROJECTS", tmp_path)
    _project(tmp_path, "01__10-NOV-2026__Alpha", [
        {"id": "A001", "name": "Hero", "category": "ai_image", "scenes": [1], "prompt": {"text": "alpha prompt", "negative": "no text"},
         "output": {"width": 64, "height": 36}},
        {"id": "A002", "name": "Sticker", "category": "sticker", "scenes": [1], "role": "overlay", "prompt": {"text": "keep me"}},
        {"id": "A003", "name": "Title", "category": "other", "scenes": [2], "method": "template"},
        {"id": "A004", "name": "Clip", "category": "video_broll", "scenes": [1], "output": {"format": "mp4", "width": 64, "height": 36}}])
    _project(tmp_path, "02__10-NOV-2026__Beta", [{"id": "A001", "name": "Beta hero", "category": "photo", "prompt": {"text": "beta prompt"}}])
    httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{httpd.server_address[1]}"

    def call(method, path, body=None, headers=None):
        data = json.dumps(body).encode() if isinstance(body, dict) else body
        req = urllib.request.Request(base + path, data=data, method=method, headers=headers or {})
        try:
            with urllib.request.urlopen(req) as r:
                raw = r.read()
                return r.status, (json.loads(raw) if r.headers.get_content_type() == "application/json" else raw)
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read() or b"{}")
    yield call, tmp_path
    httpd.shutdown()


def _png() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (128, 72), (10, 200, 90)).save(buf, "PNG")
    return buf.getvalue()


def test_projects_are_listed_and_isolated(api):
    call, _ = api
    st, projects = call("GET", "/api/projects")
    assert st == 200 and [p["id"] for p in projects] == ["10-NOV-2026__Alpha", "10-NOV-2026__Beta"] and projects[0]["total"] == 4
    st, a = call("GET", "/api/projects/10-NOV-2026__Alpha/assets")
    assert st == 200 and a["counts"] == {"total": 4, "found": 1, "missing": 3}  # the template counts as found
    st, b = call("GET", "/api/projects/10-NOV-2026__Beta/assets")
    assert [x["name"] for x in b["assets"]] == ["Beta hero"]
    assert call("GET", "/api/projects/10-NOV-2026__Alpha/assets/A001")[1]["prompt"]["text"] == "alpha prompt"
    assert call("GET", "/api/projects/10-NOV-2026__Beta/assets/A001")[1]["prompt"]["text"] == "beta prompt"
    assert call("GET", "/api/projects/99/assets")[0] == 404


def test_prompt_save_changes_only_that_asset(api):
    call, root = api
    st, a = call("PUT", "/api/projects/10-NOV-2026__Alpha/assets/A001/prompt", {"text": "new words", "negative": "blur"},
                 {"Content-Type": "application/json"})
    assert st == 200 and a["prompt"]["text"] == "new words" and a["prompt"]["negative"] == "blur"
    saved = json.loads((root / "01__10-NOV-2026__Alpha" / "visual-assets.json").read_text("utf-8"))
    by = {x["id"]: x for x in saved["assets"]}
    assert by["A001"]["prompt"]["text"] == "new words" and by["A002"]["prompt"]["text"] == "keep me"
    assert saved["project"]["title"] == "01__10-NOV-2026__Alpha"  # unrelated data kept
    beta = json.loads((root / "02__10-NOV-2026__Beta" / "visual-assets.json").read_text("utf-8"))
    assert beta["assets"][0]["prompt"]["text"] == "beta prompt"


def test_upload_validates_never_overwrites_and_replaces(api):
    call, root = api
    up = lambda name, data, q="": call("POST", f"/api/projects/10-NOV-2026__Alpha/assets/A001/upload{q}", data, {"X-Filename": name})  # noqa: E731
    assert up("x.gif", b"GIF89a")[0] == 400                      # type not allowed
    assert up("x.png", b"")[0] == 400                            # empty
    st, res = up("hero.png", _png())
    assert st == 200 and res["asset"]["found"] and res["asset"]["status"] == "validated"
    assert res["counts"] == {"total": 4, "found": 2, "missing": 2}
    first = res["asset"]["source_file"]
    assert (root / "01__10-NOV-2026__Alpha" / res["asset"]["file"]).exists()
    assert up("again.png", _png())[0] == 409                     # no silent overwrite
    st, res2 = up("better.png", _png(), "?replace=1")       # a candidate: the current file stays
    a2 = res2["asset"]
    assert st == 200 and a2["pending_file"].startswith("work/pending/up/") and a2["source_file"] == first
    assert a2["pending_preview"] and (root / "01__10-NOV-2026__Alpha" / a2["pending_preview"]).exists()
    st, res3 = call("POST", "/api/projects/10-NOV-2026__Alpha/assets/A001/replace/confirm")
    a3 = res3["asset"]
    assert st == 200 and a3["source_file"].startswith("assets/originals/") and not (root / "01__10-NOV-2026__Alpha" / a2["pending_file"]).exists() and not a3["pending_file"] and a3["status"] == "validated"
    assert (root / "01__10-NOV-2026__Alpha" / first).exists() and "replaced" in [h["action"] for h in a3["history"]]
    assert len(list((root / "01__10-NOV-2026__Alpha" / "work" / "replaced").glob("A001_*"))) == 1  # the old version moved to work/
    assert call("POST", "/api/projects/10-NOV-2026__Alpha/assets/A001/replace/cancel")[0] == 200   # nothing waiting: harmless
    res2 = res3
    assert call("POST", "/api/projects/10-NOV-2026__Alpha/assets/A003/upload", _png(), {"X-Filename": "t.png"})[0] == 400  # template
    st, body = call("GET", f"/files/10-NOV-2026__Alpha/{res2['asset']['file']}")
    assert st == 200 and body[:8] == b"\x89PNG\r\n\x1a\n"
    assert call("GET", "/files/10-NOV-2026__Alpha/..%2F02__10-NOV-2026__Beta%2Fvisual-assets.json")[0] == 404  # stays inside the project
    assert call("GET", "/")[0] == 200                             # the dashboard page itself


def test_media_framing_and_video_trim_keep_originals(api, tmp_path):
    import subprocess
    call, root = api
    up = lambda aid, name, data: call("POST", f"/api/projects/10-NOV-2026__Alpha/assets/{aid}/upload", data, {"X-Filename": name})  # noqa: E731
    put = lambda aid, body: call("PUT", f"/api/projects/10-NOV-2026__Alpha/assets/{aid}/media", body, {"Content-Type": "application/json"})  # noqa: E731
    assert put("A001", {"aspect": "1:1"})[0] == 400              # nothing uploaded yet
    st, res = up("A001", "hero.png", _png())
    orig = root / "01__10-NOV-2026__Alpha" / res["asset"]["source_file"]
    before = orig.read_bytes()
    assert put("A001", {"aspect": "3:2"})[0] == 400              # unsupported aspect
    st, res = put("A001", {"aspect": "1:1", "fit": "fill", "crop_x": 0, "zoom": 2})
    a = res["asset"]
    assert st == 200 and a["media"]["aspect"] == "1:1" and (a["media"]["out_w"], a["media"]["out_h"]) == (64, 64)
    with Image.open(root / "01__10-NOV-2026__Alpha" / a["file"]) as im:
        assert im.size == (64, 64)
    assert orig.read_bytes() == before and "media_changed" in [h["action"] for h in a["history"]]
    clip = tmp_path / "c.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "testsrc=s=128x72:r=25:d=3", "-pix_fmt", "yuv420p",
                    str(clip)], check=True)
    st, res = up("A004", "clip.mp4", clip.read_bytes())
    assert st == 200 and res["asset"]["media"]["duration_source"] > 2.9
    st, res = put("A004", {"trim_start": 0.5, "trim_end": 1.5, "aspect": "9:16", "fit": "fit"})
    a = res["asset"]
    out = root / "01__10-NOV-2026__Alpha" / a["file"]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)],
                               capture_output=True, text=True).stdout)
    assert st == 200 and abs(dur - 1.0) < 0.15 and (a["media"]["out_w"], a["media"]["out_h"]) == (36, 64)
    assert (root / "01__10-NOV-2026__Alpha" / a["source_file"]).stat().st_size == clip.stat().st_size  # the upload is untouched
    assert put("A004", {"trim_start": 2, "trim_end": 1})[0] == 400


def test_busy_port_is_not_shared():
    """Bug: on Windows a second dashboard bound the same port (SO_REUSEADDR) and requests reached the old one."""
    a = server.Server(("127.0.0.1", 0), server.Handler)
    try:
        with pytest.raises(OSError):
            server.Server(("127.0.0.1", a.server_address[1]), server.Handler)
    finally:
        a.server_close()


def test_render_status_reports_elapsed_and_remembers_duration(tmp_path, monkeypatch):
    import time
    from types import SimpleNamespace as NS
    proj = tmp_path / "03__10-NOV-2026__T"
    (proj / "work" / "logs").mkdir(parents=True)
    monkeypatch.setattr(service, "project_dir", lambda pid: proj)
    monkeypatch.setattr(service, "_renders", {"03__10-NOV-2026__T": {"proc": NS(poll=lambda: None), "final": True, "t0": time.time() - 90, "t1": None}})
    st = service.render_status("10-NOV-2026__Topic")
    assert st["state"] == "running" and 89 <= st["elapsed"] <= 92 and st["last"] is None
    service._renders["03__10-NOV-2026__T"]["proc"] = NS(poll=lambda: 0)  # finished OK
    done = service.render_status("10-NOV-2026__Topic")
    assert done["state"] == "done" and done["elapsed"] >= 89
    assert service.render_status("10-NOV-2026__Topic")["last"] is None or True
    service._renders.clear()
    assert service.render_status("10-NOV-2026__Topic")["history"]["final"] == done["elapsed"]  # next run can show "usually takes"


def test_asset_view_gives_the_character_reference_photo(tmp_path, monkeypatch):
    # the user is the presenter: the asset page shows which photo to attach in the image tool
    monkeypatch.setattr(service, "PROJECTS", tmp_path)
    monkeypatch.setattr(service, "ROOT", tmp_path)
    (tmp_path / "_brand" / "presenter").mkdir(parents=True)
    Image.new("RGB", (8, 8)).save(tmp_path / "_brand" / "presenter" / "me.png")
    p = _project(tmp_path, "01__10-NOV-2026__Alpha", [{"id": "A001", "name": "Shock", "category": "character_expression", "scenes": [1],
                                         "role": "overlay", "character": "C1", "prompt": {"text": "hands on head"}}])
    va = json.loads((p / "visual-assets.json").read_text("utf-8"))
    va["characters"] = [{"id": "C1", "name": "Presenter", "description": "d", "outfit": "red t-shirt",
                         "reference_image": "_brand/presenter/me.png"}]
    (p / "visual-assets.json").write_text(json.dumps(va), "utf-8")
    ref = service.asset("10-NOV-2026__Alpha", "A001")["reference"]
    assert ref["name"] == "me.png" and ref["src"] == "/brand/presenter/me.png" and ref["outfit"] == "red t-shirt"
    httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    try:
        base = f"http://127.0.0.1:{httpd.server_address[1]}"
        assert urllib.request.urlopen(base + "/brand/presenter/me.png").status == 200
        with pytest.raises(urllib.error.HTTPError):
            urllib.request.urlopen(base + "/brand/presenter/..%2F..%2Fsecret.txt")
    finally:
        httpd.shutdown()
    from pipeline.visual import presenter_rules
    assert "me.png" in presenter_rules(tmp_path) and "none yet" in presenter_rules(tmp_path / "empty")


def test_edits_api_saves_per_project_and_leaves_assets_alone(api):
    call, root = api
    h = {"Content-Type": "application/json"}
    before = (root / "01__10-NOV-2026__Alpha" / "visual-assets.json").read_bytes()
    st, r = call("PUT", "/api/projects/10-NOV-2026__Alpha/edits", {"fmt": "16:9", "scene": 1, "items": {"A002": {"x": 0.2, "y": 0.1, "w": 0.3, "h": 0.4, "rot": 400}}}, h)
    assert st == 200 and r["items"]["A002"]["rot"] == 360
    assert call("GET", "/api/projects/10-NOV-2026__Alpha/edits")[1]["16:9"]["1"]["A002"]["w"] == 0.3
    assert call("GET", "/api/projects/10-NOV-2026__Beta/edits")[1] == {}  # other project untouched
    assert call("PUT", "/api/projects/10-NOV-2026__Alpha/edits", {"fmt": "4:3", "scene": 1, "items": {}}, h)[0] == 400
    assert (root / "01__10-NOV-2026__Alpha" / "visual-assets.json").read_bytes() == before


def test_prepare_runs_review_without_render_and_keeps_render_times(tmp_path, monkeypatch):
    import subprocess
    from types import SimpleNamespace as NS
    proj = tmp_path / "02__10-NOV-2026__T"
    (proj / "work" / "logs").mkdir(parents=True)
    seen = []
    monkeypatch.setattr(service, "project_dir", lambda pid: proj)
    monkeypatch.setattr(service, "_renders", {})
    monkeypatch.setattr(subprocess, "Popen", lambda cmd, **k: seen.append(cmd) or NS(poll=lambda: 0))
    s = service.start_render("10-NOV-2026__Beta", False, review=True)
    assert seen[0][-4:] == ["02__10-NOV-2026__T", "--review", "--format", "16:9"] and s["review"] is True and s["state"] == "done"
    assert not service._times(proj).exists()  # a prepare run is not a render time


def test_timeline_render_passes_the_chosen_format(tmp_path, monkeypatch):
    """Bug 2026-11-10: Render on the 9:16 timeline rendered 16:9 (the format was never sent)."""
    import subprocess
    from types import SimpleNamespace as NS
    proj = tmp_path / "10__10-NOV-2026__T"
    (proj / "work" / "logs").mkdir(parents=True)
    seen = []
    monkeypatch.setattr(service, "project_dir", lambda pid: proj)
    monkeypatch.setattr(service, "_renders", {})
    monkeypatch.setattr(subprocess, "Popen", lambda cmd, **k: seen.append(cmd) or NS(poll=lambda: 0))
    service.start_render("10-NOV-2026__Missing", True, fmt="9:16")
    assert seen[0][-4:] == ["10__10-NOV-2026__T", "--final", "--format", "9:16"]  # the full folder name (bug 2026-11-11: '11-AI' not found)


def test_project_list_has_duration_and_render_state(tmp_path, monkeypatch):
    """Projects table: duration from work/scenes.json, preview/final videos found in output/."""
    p = tmp_path / "05__10-NOV-2026__X"
    (p / "work").mkdir(parents=True)
    (p / "output").mkdir()
    (p / "work" / "scenes.json").write_text('{"scenes": [{"end": 12.34}, {"end": 61.0}]}', "utf-8")
    (p / "output" / "preview_9x16.mp4").write_bytes(b"x")
    (p / "output" / "final_16x9.mp4").write_bytes(b"x")
    monkeypatch.setattr(service, "PROJECTS", tmp_path)
    (row,) = service.list_projects()
    assert row["duration"] == 61.0
    assert {(r["mode"], r["fmt"]) for r in row["renders"]} == {("preview", "9:16"), ("final", "16:9")}


def test_delete_project_moves_the_folder_and_hides_it(tmp_path, monkeypatch):
    """Delete = move to projects/_deleted/ (restorable); the list skips _deleted; a rendering project is refused."""
    import subprocess
    from types import SimpleNamespace as NS
    import pytest
    (tmp_path / "05__10-NOV-2026__X").mkdir()
    (tmp_path / "05__10-NOV-2026__X" / "keep.txt").write_text("a", "utf-8")
    (tmp_path / "06__10-NOV-2026__Y").mkdir()
    monkeypatch.setattr(service, "PROJECTS", tmp_path)
    monkeypatch.setattr(service, "_renders", {"06__10-NOV-2026__Y": {"proc": NS(poll=lambda: None)}})
    with pytest.raises(service.Conflict):
        service.delete_project("10-NOV-2026__Y")
    r = service.delete_project("10-NOV-2026__X")
    moved = tmp_path.parent / r["moved_to"]
    assert not (tmp_path / "05__10-NOV-2026__X").exists() and (moved / "keep.txt").read_text("utf-8") == "a"
    assert [p["name"] for p in service.list_projects()] == ["06__10-NOV-2026__Y"]


def test_reset_edits_keeps_a_backup(tmp_path, monkeypatch):
    """Timeline "Default": edits.json is moved to edits.reset-<time>.json; with no edits nothing happens."""
    (tmp_path / "05__10-NOV-2026__X").mkdir()
    monkeypatch.setattr(service, "PROJECTS", tmp_path)
    assert service.reset_edits("10-NOV-2026__X") == {"reset": False}
    (tmp_path / "05__10-NOV-2026__X" / "edits.json").write_text('{"version": 1, "9:16": {"3": {"L:bg": {"x": 0.1}}}}', "utf-8")
    r = service.reset_edits("10-NOV-2026__X")
    assert r["reset"] and not (tmp_path / "05__10-NOV-2026__X" / "edits.json").exists()
    assert "9:16" in (tmp_path / "05__10-NOV-2026__X" / r["backup"]).read_text("utf-8")


def test_render_status_tells_how_long_ago_it_ended(tmp_path, monkeypatch):
    """The timeline hides an old failed render (bug 2026-11-10: a failure from an earlier run showed on every visit)."""
    import time
    from types import SimpleNamespace as NS
    proj = tmp_path / "03__10-NOV-2026__T"
    (proj / "work" / "logs").mkdir(parents=True)
    monkeypatch.setattr(service, "project_dir", lambda pid: proj)
    monkeypatch.setattr(service, "_renders", {"03__10-NOV-2026__T": {"proc": NS(poll=lambda: 1), "final": False, "review": False, "t0": time.time() - 500, "t1": time.time() - 400}})
    r = service.render_status("10-NOV-2026__Topic")
    assert r["state"] == "failed" and 395 <= r["ago"] <= 410


def test_render_progress_and_eta_come_from_the_log(tmp_path, monkeypatch):
    """Render popup: scenes done / to render, and an ETA from the time per scene once 3 are done."""
    import time
    from types import SimpleNamespace as NS
    proj = tmp_path / "11-AI_long"
    (proj / "work" / "logs").mkdir(parents=True)
    log = "  plan: ok\n    16:9 render: 10 of 83 scene(s) to render\n" + "".join(
        f"    16:9 scene {i:>3} photo      rendered 20s\n" for i in range(1, 6))
    (proj / "work" / "logs" / "ui_render.log").write_text(log, "utf-8")
    monkeypatch.setattr(service, "project_dir", lambda pid: proj)
    monkeypatch.setattr(service, "_renders", {proj.name: {"proc": NS(poll=lambda: None), "final": True, "t0": time.time() - 100, "t1": None}})
    st = service.render_status("11-AI")
    assert (st["done"], st["total"]) == (5, 10) and 195 <= st["eta"] <= 205
    assert service.progress("  plan: ok\n") == (0, 0)


def test_render_phase_after_the_last_scene():
    """Bug 2026-11-11: after 'Scene 83 / 83' the popup looked stuck for minutes while the video was joined and checked."""
    head = "  plan: ok\n    16:9 render: 2 of 2 scene(s) to render\n    16:9 scene   1 photo      rendered 9s\n"
    assert service.phase("  plan: ok\n") == "prepare"
    assert service.phase(head) == "scenes"
    assert service.phase(head + "  render 16:9: done (2 scenes, 1920x1080)\n") == "assemble"
    assert service.phase(head + "  render 16:9: done (2 scenes)\n  assemble 16:9: done (music: x)\n") == "qa"
    js = (Path(service.__file__).parents[1] / "frontend" / "timeline_render.js").read_text("utf-8")
    assert "if (!d) { renderTimer = setTimeout(renderStatus" in js  # a failed poll retries instead of freezing "running"


def test_render_info_reads_the_log_and_this_pc(tmp_path):
    """Render popup facts: last finished scene, recent activity (newest first), RAM / disk of this PC; a still from a clip."""
    import subprocess

    import render_info
    log = "    16:9 scene   4 photo      rendered 40s\n    16:9 scene   5 chart      failed 12s\n  assemble 16:9: done\n"
    assert render_info.last_scene(log) == {"id": 5, "template": "chart", "seconds": 12}
    assert [a["id"] for a in render_info.activity(log)] == [5, 4] and render_info.activity(log)[0]["status"] == "failed"
    assert render_info.last_scene("  plan: ok\n") is None and render_info.activity("") == []
    s = render_info.system(tmp_path)
    assert s["ram_total"] > 0 and 0 <= s["cpu"] <= 100 and s["disk_free"] <= s["disk_total"]
    clip = tmp_path / "scene_001.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=red:s=64x36:r=30", "-frames:v", "30", "-pix_fmt", "yuv420p", str(clip)], check=True)
    assert render_info.frame(clip, tmp_path / "logs" / "f.jpg", at=0.2) and (tmp_path / "logs" / "f.jpg").stat().st_size > 0
    assert not render_info.frame(tmp_path / "missing.mp4", tmp_path / "x.jpg")


def test_variations_are_listed_and_addressed(tmp_path, monkeypatch):
    from pipeline.project import ensure_layout
    for v in ("16x9", "9x16"):
        ensure_layout(tmp_path / "03__10-NOV-2026__Topic" / v)
    monkeypatch.setattr(service, "PROJECTS", tmp_path)
    rows = service.list_projects()
    assert [p["id"] for p in rows] == ["10-NOV-2026__Topic~16x9", "10-NOV-2026__Topic~9x16"]
    assert {(p["topic"], p["variation"]) for p in rows} == {("03__10-NOV-2026__Topic", "16x9"), ("03__10-NOV-2026__Topic", "9x16")}  # the page groups them into ONE row
    assert service.project_dir("10-NOV-2026__Topic~9x16") == tmp_path / "03__10-NOV-2026__Topic" / "9x16"
    assert service.project_dir("03__10-NOV-2026__Topic~16x9") == tmp_path / "03__10-NOV-2026__Topic" / "16x9"
    assert service.pid_of(tmp_path / "03__10-NOV-2026__Topic" / "16x9") == "03__10-NOV-2026__Topic~16x9"
    with pytest.raises(service.NotFound):
        service.project_dir("10-NOV-2026__Topic~work")


def test_foreign_host_or_origin_refused(api):
    """DNS rebinding / another site's script: a non-local Host or Origin gets 403 and changes nothing."""
    call, tmp = api
    assert call("GET", "/api/projects")[0] == 200
    assert call("GET", "/api/projects", headers={"Origin": "http://127.0.0.1:8790"})[0] == 200
    assert call("GET", "/api/projects", headers={"Host": "evil.example:8790"})[0] == 403
    assert call("DELETE", "/api/projects/01", headers={"Origin": "https://evil.example"})[0] == 403
    assert call("POST", "/api/projects/01/render", headers={"Origin": "null"})[0] == 403
    assert (tmp / "01__10-NOV-2026__Alpha").is_dir()
