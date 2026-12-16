r"""No user gemini.json: <fmt>/input/script.txt (exact narration) -> <fmt>/input/script_gemini.json (scenes = sentences,
evenly spread placeholder timings). Then align_mms on audio.mp3 measures the real times (words never change).

    tools\.venv\Scripts\python.exe "projects/Zumba Fitness/<project>/scripts/script_to_json.py" 9x16
"""
import json, re, subprocess, sys
from pathlib import Path

P = Path(__file__).resolve().parent.parent / sys.argv[1]
text = (P / "input" / "script.txt").read_text("utf-8-sig")
sents = [s for s in re.split(r"(?<=[.?!])\s+", text.strip()) if s.strip()]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(P / "audio.mp3")],
                           capture_output=True, text=True).stdout)
n = sum(len(s.split()) for s in sents); step = dur / n; t = 0.0; scenes = []
for i, s in enumerate(sents, 1):
    ws = []
    for w in s.split():
        ws.append({"word": w, "start": round(t, 2), "end": round(t + step, 2)}); t += step
    scenes.append({"scene_id": i, "start": ws[0]["start"], "end": ws[-1]["end"], "text": s, "words": ws})
doc = {"project": P.parent.name, "language": "te", "total_duration": round(dur, 2), "scenes": scenes}
(P / "input" / "script_gemini.json").write_text(json.dumps(doc, ensure_ascii=False, indent=2), "utf-8")
print(len(scenes), "scenes", n, "words", round(dur, 2), "s")
