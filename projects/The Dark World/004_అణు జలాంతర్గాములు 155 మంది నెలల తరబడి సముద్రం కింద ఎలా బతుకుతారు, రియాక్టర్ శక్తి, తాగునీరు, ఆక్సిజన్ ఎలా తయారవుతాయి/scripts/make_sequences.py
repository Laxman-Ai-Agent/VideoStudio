r"""13 Nuclear_Submarine: written sequences -> 16x9/work/scenes.json (kit tools/templates/sub_kit).

    tools\.venv\Scripts\python.exe "projects/The Dark World/004_అణు జలాంతర్గాములు 155 మంది నెలల తరబడి సముద్రం కింద ఎలా బతుకుతారు, రియాక్టర్ శక్తి, తాగునీరు, ఆక్సిజన్ ఎలా తయారవుతాయి/scripts/make_sequences.py"
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from seqlib import PROJ, TPL, pic_file, pics  # noqa: E402

ROOT = PROJ.parents[2]
SEQ = [(18.9, "ns_l01_hook"), (33.3, "ns_l02_power"), (44.4, "ns_l03_food"), (57.9, "ns_l04_history"), (78.8, "ns_l05_steam"),
       (85.5, "ns_l06_ohio"), (99.0, "ns_l07_silence"), (109.5, "ns_l08_fuel"), (126.8, "ns_l09_ro"), (141.7, "ns_l10_air"),
       (155.7, "ns_l11_chain"), (172.1, "ns_l12_crews"), (193.9, "ns_l13_depth"), (207.3, "ns_l14_secret"), (999.0, "ns_l15_end")]


def main() -> None:
    P = PROJ / "16x9"
    tr = json.loads((P / "work" / "transcript.json").read_text("utf-8"))
    words, total = tr["words"], tr["duration"]
    scenes, start = [], 0.0
    for n, (end, code) in enumerate(SEQ, 1):
        end = min(end, round(total, 2))
        names = pics(code)
        files = [pic_file(k) for k in names]
        miss = [f.name for f in files if not f.exists()]
        if miss:
            print(f"  seq {n} {code}: missing {miss}")
        sw = [w for w in words if start <= (w["start"] + w["end"]) / 2 < end]
        params = {"code": code, "kit": "sub_kit", "grade": False, "transition": "cut", "beats": {}, "names": names,
                  "images": [f.relative_to(ROOT).as_posix() for f in files], "files": []}
        scenes.append({"id": n, "start": round(start, 2), "end": end, "narration": " ".join(w["text"] for w in sw),
                       "visual_type": "motion_graphic", "query": code, "on_screen_text": "", "asset": None,
                       "notes": f"written sequence code ({code})", "params": params})
        start = end
    (P / "work" / "scenes.json").write_text(json.dumps({"schema_version": 1, "scenes": scenes}, ensure_ascii=False, indent=1), "utf-8")
    print(len(scenes), "sequences")


if __name__ == "__main__":
    main()
