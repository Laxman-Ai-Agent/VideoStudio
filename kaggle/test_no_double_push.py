"""images.main: when Kaggle does not answer the status question, a run that may be there is never pushed again."""
import hashlib
import json

import images
import pytest


def test_no_push_without_an_answer(tmp_path, monkeypatch):
    job = tmp_path / "j.json"
    job.write_text(json.dumps([{"id": "A1", "prompt": "a clay pot on a table", "out": str(tmp_path)}]), "utf-8")
    calls = []
    monkeypatch.setattr(images, "kg", lambda *a, **k: calls.append(a[1]) or "Connection aborted")
    monkeypatch.setattr(images, "MARKER", tmp_path / "marker")
    monkeypatch.setattr(images.sys, "argv", ["images.py", str(job)])

    class Same:  # any job set counts as the pushed one
        def hexdigest(self): return "k"
    monkeypatch.setattr(hashlib, "sha256", lambda *_: Same())
    images.MARKER.write_text("k", "utf-8")
    with pytest.raises(RuntimeError, match="nothing pushed"):
        images.main()
    assert calls == ["status"]
