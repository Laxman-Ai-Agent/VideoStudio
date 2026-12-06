"""Source check: claim keys, evidence matching, CLAIM/SOURCE/URL/STATUS blocks use their own links (no network)."""
import source_check as sc

PAGES = [{"url": "http://a.org/wow", "status": 200, "text": "On 15 August 1977 the Big Ear telescope saw a 72-second signal."},
         {"url": "http://b.org/other", "status": 200, "text": "Big Ear telescope 72-second signal Ohio radio 1977"}]


def test_keys_drop_item_number_and_urls():
    nums, words = sc.keys("3. Signal lasted 72 seconds http://x.org/1234 NEEDS REVIEW 99")
    assert nums == ["72"] and "Signal" in words and "seconds" in words


def test_evidence_needs_all_numbers():
    assert sc.evidence("Big Ear signal 72-second in 1977", PAGES[:1])
    assert not sc.evidence("Big Ear signal lasted 80 seconds in 1977", PAGES[:1])


def test_claim_block_uses_its_own_links(tmp_path, monkeypatch):
    f = tmp_path / "sources.txt"
    f.write_text("CLAIM: 1977 Big Ear telescope 72-second signal\nSOURCE: Ehman\nURL: http://a.org/wow\n"
                 "STATUS: NEEDS REVIEW (archive page)\n\nURL: http://b.org/other\n", "utf-8")
    monkeypatch.setattr(sc, "fetch", lambda urls: PAGES)
    out = sc.check(f).read_text("utf-8")
    assert "1 of 1" in out and "found: http://a.org/wow" in out and "found: http://b.org" not in out
