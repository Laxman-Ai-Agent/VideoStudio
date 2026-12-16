r"""Repetition check for channel descriptions (YouTube "repetitious / inauthentic content" risk).

Compares one video's description with every other description of the same channel (projects/<channel>/*/<fmt>/output/
metadata.json "description") and reports: lines (>= 25 chars) that appear word for word in another video, and the
share of 6-word phrases already used elsewhere (no shared line, overlap < 10 %), the same opening words; against the last 5
videos also the same headings, order of parts and title build. Rules: pipeline/template_check.py; the sheet sync runs the same
check by itself and leaves the cells empty on a FAIL.

    tools\.venv\Scripts\python.exe tools\desc_check.py "projects/The Dark World/13__28-NOV-2026__Nuclear_Submarine/16x9/output/metadata.json"
    tools\.venv\Scripts\python.exe tools\desc_check.py --all "projects/The Dark World"
"""
import json
import re
import sys
from pathlib import Path

from pipeline.template_check import body, norm_lines, problems, shingles


def load(f: Path) -> tuple[str, str]:
    m = json.loads(f.read_text("utf-8"))
    return m.get("title") or (m.get("title_options") or [""])[0], m.get("description", "")


def check(target: Path, others: list[Path]) -> list[str]:
    fmt = target.parent.parent.name
    return problems(*load(target), [load(o) for o in others if o.parent.parent.name == fmt], short=fmt == "9x16")


def channel_files(channel: Path) -> list[Path]:
    return sorted(p for p in channel.glob("*/*/output/metadata.json") if json.loads(p.read_text("utf-8")).get("description"))


def main() -> int:
    if sys.argv[1] == "--all":
        files = channel_files(Path(sys.argv[2]))
        for i, f in enumerate(files):
            print(f"{'FAIL' if (why := check(f, files[:i])) else 'PASS'}  {f.parents[2].name}/{f.parents[1].name}  {'; '.join(why)[:200]}")
        return 0
    f = Path(sys.argv[1]).resolve()
    why = check(f, [o for o in channel_files(f.parents[3]) if o.resolve() != f])
    for w in why:
        print("  -", w)
    print("FAIL: reads like a template, rewrite it" if why else "PASS")
    return 1 if why else 0


def _demo() -> None:
    a, b = "Welcome to The Dark World channel for science stories\nUnique line about submarines and oxygen here", \
           "Welcome to The Dark World channel for science stories\nTotally different words about TV screens"
    assert len(shingles("కఫం a b c d e")) == 1  # one Telugu word, not split at its vowel sign
    assert body("fresh words\n⚠️ Educational only\nsame footer") == "fresh words"
    assert body("fresh words\nPhotos (Commons)\nCC BY 2.0: A Name") == "fresh words"
    assert body("one\n\nStudies & Sources:\nNASA\n\nPhoto Credits:\nA Name\n\ntwo").split() == ["one", "two"]
    assert norm_lines(a)[0] in set(norm_lines(b)) and len(shingles(a) & shingles(b)) > 0


if __name__ == "__main__":
    _demo()
    sys.exit(main())
