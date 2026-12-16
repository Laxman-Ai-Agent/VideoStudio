import pytest
from renumber_topics import numbers, renames


def test_numbers_follow_the_row_order_and_folders_keep_their_title(tmp_path):
    new = numbers(["001_a", "003_c", "002_b"])
    assert new == {"003": "002", "002": "003"}
    for name in ("001_a", "002_b", "003_c", "24__12-DEC-2026__Old"):
        (tmp_path / name).mkdir()
    assert [(a.name, b.name) for a, b in renames(tmp_path, new)] == [("002_b", "003_b"), ("003_c", "002_c")]
    with pytest.raises(ValueError):
        numbers(["001_a", "001_b"])
