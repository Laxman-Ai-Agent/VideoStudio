"""output/description.txt: the upload text in one file to copy from (user, 2026-12-02).

3 titles, then description, tags, Facebook and Instagram captions, each block under a line. Built from the same
output/metadata.json the sheet reads; the 9x16 file takes the Reel captions from the 16x9 file when it has none.
Written on every sheet sync (only when the text changed), or by hand:

    tools\\.venv\\Scripts\\python.exe -m pipeline.desc_txt "projects/Healthdecode"
"""
import json
import sys
from pathlib import Path

NAME = "description.txt"
OWN_FILES = ("The Dark World", "Healthdecode", "Zumba Fitness", "Dark Room", "The Human Files", "Blind Spot", "Behind The Names")
LINE = "-" * 48


def render(m: dict, captions: dict) -> str:
    titles = (m.get("title_options") or [m.get("title", "")])[:3]
    tags = m.get("tags") or []
    blocks = [("TITLES", "\n".join(f"{i}. {t}" for i, t in enumerate(titles, 1))),
              ("DESCRIPTION", m.get("description", "")),
              ("TAGS", ", ".join(tags) if isinstance(tags, list) else tags)]
    for key, head in (("facebook", "FACEBOOK"), ("instagram", "INSTAGRAM")):
        if text := m.get(key) or captions.get(key):
            blocks.append((f"{head} (post with the 9x16 Reel)", text))
    return f"\n{LINE}\n".join(f"{h}\n{b.strip()}\n" for h, b in blocks)


def write(out: Path) -> bool:
    """Write out/description.txt from out/metadata.json; True when the file changed."""
    meta = out / "metadata.json"
    # These channels use youtube-long-description.txt / youtube-short-description.txt only (user, 2026-12-16)
    if out.parents[2].name in OWN_FILES:
        return False
    if not meta.is_file():
        return False
    m = json.loads(meta.read_text("utf-8"))
    if not m.get("description"):
        return False
    long = out.parent.parent / "16x9" / "output" / "metadata.json"
    captions = json.loads(long.read_text("utf-8")) if long.is_file() and long != meta else {}
    text = render(m, captions)
    f = out / NAME
    if f.is_file() and f.read_text("utf-8") == text:
        return False
    f.write_text(text, "utf-8")
    return True


def main(root: str) -> None:
    for meta in sorted(Path(root).glob("**/output/metadata.json")):
        if write(meta.parent):
            print("wrote", meta.parent / NAME)


if __name__ == "__main__":
    main(sys.argv[1])
