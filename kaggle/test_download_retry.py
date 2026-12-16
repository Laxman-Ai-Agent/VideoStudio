"""images.download: a dropped connection is retried and a cut PNG is fetched again."""
import images


def test_retry_keeps_whole_files_and_drops_cut_ones(tmp_path, monkeypatch):
    whole, calls = b"x" + b"IEND\xaeB`\x82", []

    def kg(*a, **k):
        calls.append(sorted(f.name for f in tmp_path.glob("*.png")))
        if len(calls) == 1:
            (tmp_path / "a.png").write_bytes(whole)
            (tmp_path / "b.png").write_bytes(b"cut")
            raise RuntimeError("connection reset")

    monkeypatch.setattr(images, "kg", kg)
    monkeypatch.setattr(images.time, "sleep", lambda s: None)
    images.download(tmp_path)
    assert calls == [[], ["a.png"]]
