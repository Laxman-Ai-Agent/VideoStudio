"""Gap check: for each written sequence, list stretches where nothing new appears (times are in narration seconds)."""
import re, sys
from pathlib import Path
for num in ("009", "010"):
    S = next(Path('projects/Zumba Fitness').glob(num + '_*')) / 'scripts/make_sequences.py'
    src = S.read_text('utf-8')
    for code, start, about, js in re.findall(r'\("(\w+)", ([\d.]+), "([^"]*)", r\'\'\'(.*?)\'\'\'\)', src, re.S):
        ts = sorted({float(t) for t in re.findall(r'\bT\(([\d.]+)\)', js)} | {float(start)})
        ts = [t for t in ts if t >= float(start) - .01]
        gaps = [(round(a, 1), round(b - a, 1)) for a, b in zip(ts, ts[1:]) if b - a > 4.0]
        n = len(re.findall(r'G\.(say|words|print|photo|tag|label|figure|note|seal)\(', js))
        print(f"{num} {code:22} {float(start):6.1f} beats={n:2} {'GAPS ' + str(gaps) if gaps else ''}")
