"""Epic manifest (<fmt>/work/epic.json) -> ordinary <fmt>/work/scenes.json: one epic_scene template per SceneItem (kit epic_kit).
Words become scene-relative; pictures are listed in params.names / params.images like every written-sequence kit.

    tools\\.venv\\Scripts\\python.exe -m epic.scenes <fmt folder>      (run from tools/)
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

from epic.manifest import VideoProjectManifest, WordTimestamp

ROOT = Path(__file__).resolve().parents[2]
LAT0, LAT1, LON_C, COS = -2.0, 40.0, 80.0, math.cos(math.radians(22))  # same projection as ep2.js mapCallout (16:9)


def geo_pct(lon: float, lat: float, w: int = 1920, h: int = 1080) -> tuple[float, float]:
    """lon/lat -> (x %, y %) of the frame on the epic map."""
    sy = h / (LAT1 - LAT0)
    sx = sy * COS
    lon0 = LON_C - (w / sx) / 2
    return round((lon - lon0) * sx / w * 100, 2), round((LAT1 - lat) / (LAT1 - LAT0) * 100, 2)


def words_between(words: list[dict], a: float, b: float, keywords: tuple[str, ...] = ()) -> list[WordTimestamp]:
    """Transcript words whose midpoint lies in [a, b); isKeyword when the word starts with a keyword stem."""
    return [WordTimestamp(word=w["text"], start=w["start"], end=w["end"], isKeyword=any(w["text"].startswith(k) for k in keywords))
            for w in words if a <= (w["start"] + w["end"]) / 2 < b]


def scene_params(m: VideoProjectManifest) -> list[dict]:
    rows, prev = [], None
    for s in m.scenes:
        paths = [p for p in (s.primaryImagePath, s.secondaryImagePath, s.tertiaryImagePath) if p]
        ids = [Path(p).stem for p in paths]
        sc = s.model_dump(exclude={"words", "imagePrompt"})
        sc.update(primary=ids[0], secondary=ids[1] if s.secondaryImagePath else None,
                  tertiary=Path(s.tertiaryImagePath).stem if s.tertiaryImagePath else None, prevChapterTitle=prev,
                  words=[{**w.model_dump(), "start": round(w.start - s.startTime, 3), "end": round(w.end - s.startTime, 3)} for w in s.words])
        names = list(dict.fromkeys(ids))
        files = list(dict.fromkeys(paths))
        rows.append({"id": s.sceneId, "start": s.startTime, "end": s.endTime, "narration": " ".join(w.word for w in s.words),
                     "visual_type": "motion_graphic", "query": "epic_scene", "on_screen_text": "", "asset": None,
                     "notes": f"epic_scene {s.layoutType}",
                     "params": {"code": "epic_scene", "kit": "epic_kit", "grade": False, "transition": "cut", "beats": {},
                                "names": names, "images": files, "files": [], "scene": sc}})
        prev = s.chapterTitle
    return rows


def write_scenes(fmt_dir: Path) -> Path:
    m = VideoProjectManifest.model_validate_json((fmt_dir / "work" / "epic.json").read_text("utf-8"))
    out = fmt_dir / "work" / "scenes.json"
    out.write_text(json.dumps({"schema_version": 1, "scenes": scene_params(m)}, ensure_ascii=False, indent=1), "utf-8")
    return out


if __name__ == "__main__":
    print(write_scenes(Path(sys.argv[1]).resolve()))
