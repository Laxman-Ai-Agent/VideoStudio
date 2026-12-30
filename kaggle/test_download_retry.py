"""images.download: cut PNGs are removed before the fetch, whole files stay. fetch_output.fetch: a short file never counts as done."""
import sys
import types

import images


def test_cut_files_go_whole_files_stay(tmp_path, monkeypatch):
    (tmp_path / "a.png").write_bytes(b"x" + b"IEND\xaeB`\x82")
    (tmp_path / "b.png").write_bytes(b"cut")
    seen = []
    monkeypatch.setattr(images.subprocess, "run", lambda *a, **k: seen.append(sorted(f.name for f in tmp_path.glob("*.png"))) or types.SimpleNamespace(returncode=0))
    images.download(tmp_path)
    assert seen == [["a.png"]]


def test_short_body_is_not_done(tmp_path, monkeypatch):
    class Reply:
        headers = {"Content-Length": "10"}
        __enter__ = lambda s: s  # noqa: E731
        __exit__ = lambda s, *a: None  # noqa: E731
        raise_for_status = lambda s: None  # noqa: E731
        iter_content = lambda s, n: [b"12345"]  # noqa: E731

    for name in ("kaggle.api", "kaggle.api.kaggle_api_extended"):
        monkeypatch.setitem(sys.modules, name, types.SimpleNamespace(ApiListKernelSessionOutputRequest=None, KaggleApi=None))
    monkeypatch.setitem(sys.modules, "kaggle", types.SimpleNamespace(api=None))
    fake = types.SimpleNamespace(get=lambda *a, **k: Reply(), RequestException=OSError)
    monkeypatch.setitem(sys.modules, "requests", fake)
    monkeypatch.setenv("KAGGLE_API_TOKEN", "")
    monkeypatch.delitem(sys.modules, "fetch_output", raising=False)
    import fetch_output
    assert fetch_output.fetch("a.png", "u", tmp_path) is False
    assert not (tmp_path / "a.png").exists()
    # the name check never reads the disk (30 Dec: folders made by parallel threads made good names "unsafe")
    import pytest
    with monkeypatch.context() as m:
        m.setattr(fetch_output.Path, "resolve", lambda *a, **k: pytest.fail("resolve() races with mkdir"))
        assert fetch_output.fetch("out/b.png", "u", tmp_path / "new") is False
        with pytest.raises(ValueError):
            fetch_output.fetch("../b.png", "u", tmp_path)
