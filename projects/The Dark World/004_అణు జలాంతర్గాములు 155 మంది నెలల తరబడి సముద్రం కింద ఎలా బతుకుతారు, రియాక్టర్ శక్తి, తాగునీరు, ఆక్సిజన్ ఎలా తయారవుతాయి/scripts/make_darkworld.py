r"""13_Nuclear_Submarine: Dark_World_Channel/README.txt (user format 2026-11-14): 16:9 only for this video (no short).

    tools\.venv\Scripts\python.exe projects/The Dark World/004_అణు జలాంతర్గాములు 155 మంది నెలల తరబడి సముద్రం కింద ఎలా బతుకుతారు, రియాక్టర్ శక్తి, తాగునీరు, ఆక్సిజన్ ఎలా తయారవుతాయి/scripts/make_darkworld.py

Thumbnails: the user drops them in DarkWorld/16X9/ (YouTube long) and DarkWorld/9X16/ (YouTube Shorts, Instagram Reels,
Facebook Reels). The first image found there is listed; until then the expected file name is written. Re-run after adding them.
"""
from pathlib import Path

T = Path(__file__).resolve().parent.parent
NAME = "13_Nuclear_Submarine"
DW = T / "Dark_World_Channel"


def thumb(sub: str, default: str) -> Path:
    d = DW / sub
    d.mkdir(parents=True, exist_ok=True)
    found = sorted(p for p in d.iterdir() if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"))
    return found[0] if found else d / default


def main() -> None:
    rows = [
        ("LONG VIDEO (16:9)", [("Video", next((f for f in (T / "16x9/output").glob("*.mp4") if not f.name.startswith("preview_")), T / "16x9/output/final_16x9.mp4")), ("Script", T / "16x9/output/script.txt"),
                               ("Thumbnail (YouTube long video)", next(iter(sorted((T / "16x9/output").glob("*.jpg"))), thumb("16X9", "thumbnail_16x9.png")))]),
    ]
    out = []
    for head, items in rows:
        out.append(head)
        out += [f"{k}: {v.resolve()}" for k, v in items]
        out.append("")
    (DW / "README.txt").write_text("\n".join(out), "utf-8", newline="\r\n")
    print("\n".join(out))
    for _, items in rows:
        for k, v in items:
            print(("OK      " if v.exists() else "MISSING ") + k)


if __name__ == "__main__":
    main()
