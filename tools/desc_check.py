r"""Repetition check for channel descriptions (YouTube "repetitious / inauthentic content" risk).

Compares one video's description with every other description of the same channel (projects/<channel>/*/<fmt>/output/
metadata.json "description") and reports: lines (>= 25 chars) that appear word for word in another video, and the
share of 6-word phrases already used elsewhere. Rule (docs/DARKWORLD_PUBLISHING.md): no shared line, overlap < 10 %.

    tools\.venv\Scripts\python.exe tools\desc_check.py "projects/The Dark World/13__28-NOV-2026__Nuclear_Submarine/16x9/output/metadata.json"
    tools\.venv\Scripts\python.exe tools\desc_check.py --all "projects/The Dark World"
"""
import json
import re
import sys
from pathlib import Path

N = 6


def norm_lines(text: str) -> list[str]:
    out = []
    for line in text.splitlines():
        s = re.sub(r"\s+", " ", re.sub(r"https?://\S+|#\S+|\d+:\d\d", "", line)).strip(" •-–:·").lower()
        if len(s) >= 25:
            out.append(s)
    return out


def shingles(text: str) -> set[tuple[str, ...]]:
    w = re.findall(r"[\wఀ-౿]+", re.sub(r"https?://\S+", "", text.lower()))
    return {tuple(w[i:i + N]) for i in range(len(w) - N + 1)}


def body(text: str) -> str:
    """The description without its fixed parts, the same in every video by design: everything from the warning sign or
    "Photos (" on (disclaimer, 108, AI line, subscribe), and any "... Sources:" / "... Credits:" block wherever it stands."""
    text = re.sub(r"(?mi)^[^\n]*(sources[^\n]{0,12}|credits):[ \r]*\n(?:[^\n]*\S[^\n]*(?:\n|\Z))*", "", text)
    lines = text.splitlines()
    cut = next((i for i, l in enumerate(lines) if l.lstrip().startswith(("⚠", "Photos ("))), len(lines))
    return "\n".join(l for l in lines[:cut] if not l.startswith("Key Topics Covered"))  # fixed heading of the long format


def check(target: Path, others: list[Path]) -> tuple[list[str], float]:
    desc = body(json.loads(target.read_text("utf-8")).get("description", ""))
    seen_lines, seen_sh = set(), set()
    for o in others:
        d = body(json.loads(o.read_text("utf-8")).get("description", ""))
        seen_lines.update(norm_lines(d))
        seen_sh |= shingles(d)
    shared = [l for l in norm_lines(desc) if l in seen_lines]
    sh = shingles(desc)
    return shared, (len(sh & seen_sh) / len(sh) if sh else 0.0)


def channel_files(channel: Path) -> list[Path]:
    return sorted(p for p in channel.glob("*/*/output/metadata.json") if json.loads(p.read_text("utf-8")).get("description"))


def main() -> int:
    if sys.argv[1] == "--all":
        files = channel_files(Path(sys.argv[2]))
        for f in files:
            shared, ov = check(f, [o for o in files if o != f])
            print(f"{ov:6.1%}  {len(shared):2d} shared lines  {f.parent.parent.parent.name}/{f.parent.parent.name}")
        return 0
    f = Path(sys.argv[1]).resolve()
    shared, ov = check(f, [o for o in channel_files(f.parents[3]) if o.resolve() != f])
    for l in shared:
        print("  SHARED:", l[:110])
    ok = not shared and ov < 0.10
    print(f"{'PASS' if ok else 'FAIL'}: {len(shared)} shared lines, {ov:.1%} of 6-word phrases used in other videos (limit 10 %)")
    return 0 if ok else 1


def _demo() -> None:
    a, b = "Welcome to The Dark World channel for science stories\nUnique line about submarines and oxygen here", \
           "Welcome to The Dark World channel for science stories\nTotally different words about TV screens"
    assert len(shingles("కఫం a b c d e")) == 1  # one Telugu word, not split at its vowel sign
    assert body("fresh words\n⚠️ Educational only\nsame footer") == "fresh words"
    assert body("fresh words\nPhotos (Commons)\nCC BY 2.0: A Name") == "fresh words"
    assert body("Key Topics Covered in This Video:\nfresh words\nFact Sources:\nNASA") == "fresh words"
    assert body("one\n\nStudies & Sources:\nNASA\n\nPhoto Credits:\nA Name\n\ntwo").split() == ["one", "two"]
    assert norm_lines(a)[0] in set(norm_lines(b)) and len(shingles(a) & shingles(b)) > 0


if __name__ == "__main__":
    _demo()
    sys.exit(main())
