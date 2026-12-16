r"""16: <fmt>/input/gemini_corrected.json (align_mms) -> <fmt>/work/{whisper,transcript}.json; marks transcribe/align done (no Whisper).

    tools\.venv\Scripts\python.exe projects/The Dark World/004_అణు జలాంతర్గాములు 155 మంది నెలల తరబడి సముద్రం కింద ఎలా బతుకుతారు, రియాక్టర్ శక్తి, తాగునీరు, ఆక్సిజన్ ఎలా తయారవుతాయి/scripts/make_transcript.py 16x9|9x16
"""
import json, shutil, subprocess, sys
from pathlib import Path

T = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(T.parents[2] / "tools"))
from pipeline.project import run_stage  # noqa: E402
from pipeline.transcribe import MODEL  # noqa: E402

P = T / sys.argv[1]
audio = P / "input" / "audio.mp3"
if not audio.exists():  # pipeline reads input/audio.mp3; the format root keeps the user's copy
    shutil.copy2(P / "audio.mp3", audio)
g = json.loads((P / "input" / "gemini_corrected.json").read_text("utf-8"))
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(audio)],
                           capture_output=True, text=True).stdout)
words = [{"text": w["word"], "start": w["start"], "end": w["end"], "probability": None, "matched": None} for s in g["scenes"] for w in s["words"]]
tr = {"schema_version": 1, "language": "te", "duration": round(dur, 3), "source": "script_aligned",
      "model": "align_mms on input/gemini_corrected.json (no Whisper)", "words": words}
w = P / "work"; w.mkdir(exist_ok=True)
for f in ("whisper.json", "transcript.json"):
    (w / f).write_text(json.dumps(tr, ensure_ascii=False, indent=1), "utf-8")
run_stage(P, "transcribe", [audio], [w / "whisper.json"], lambda: None, extra=MODEL)
run_stage(P, "align", [w / "whisper.json", P / "input" / "script.txt"], [w / "transcript.json"], lambda: None)
print(sys.argv[1], len(words), "words", round(dur, 1), "s")
