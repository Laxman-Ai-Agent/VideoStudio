"""Test clip: news screenshot, camera moves + marker highlights synced to times. 1920x1080 30fps."""
import json, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

S, FPS, DUR, OW, OH = 2, 30, 9.0, 1920, 1080
P = 300  # css px padding so the camera can go past the edges
src = Image.open("art/page.png").convert("RGB")
page = Image.new("RGB", (src.width+2*P*S, src.height+2*P*S), (247, 247, 247)); page.paste(src, (P*S, P*S))
hits = json.loads(json.loads(open("art/result.json").read()))["hits"]
hl = {h["phrase"]: h for h in hits if h["y"] < 1000}
# (time, cx, cy, width) in CSS px
KEYS = [(0.0, 800, 520, 1400), (1.0, 800, 500, 1300), (2.2, 790, 150, 760), (4.0, 800, 160, 720),
        (5.3, 800, 890, 800), (8.2, 800, 890, 740), (9.0, 800, 890, 730)]
# (phrase, start, end) marker sweeps
MARKS = [("AI chip exports", 2.3, 2.9), ("resolute measures", 5.5, 5.95), ("advanced AI chips", 6.4, 6.9)]
ease = lambda u: 4*u**3 if u < .5 else 1-(-2*u+2)**3/2

def cam(t):
    for (t0, *a), (t1, *b) in zip(KEYS, KEYS[1:]):
        if t <= t1:
            u = ease((t-t0)/(t1-t0))
            return [x+(y-x)*u for x, y in zip(a, b)]
    return KEYS[-1][1:]

ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                       "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
                       "-movflags", "+faststart", sys.argv[1]], stdin=subprocess.PIPE)
for f in range(int(DUR*FPS)):
    t = f/FPS
    cx, cy, w = cam(t); h = w*OH/OW
    x0, y0 = (cx-w/2+P)*S, (cy-h/2+P)*S
    frame = page.resize((OW, OH), Image.LANCZOS, box=(x0, y0, x0+w*S, y0+h*S))
    k = OW/(w*S)  # source px -> output px
    ink = Image.new("RGB", (OW, OH), "white"); d = ImageDraw.Draw(ink)
    for ph, a, b in MARKS:
        if t < a: continue
        r = hl[ph]; u = ease(min(1, (t-a)/(b-a)))
        bx, by = ((r["x"]+P)*S-x0)*k, ((r["y"]+P)*S-y0)*k
        bw, bh = r["w"]*S*k, r["h"]*S*k
        pad = bh*.12
        d.rounded_rectangle([bx-pad, by+bh*.08, bx-pad+(bw+2*pad)*u, by+bh*.98], radius=bh*.18, fill=(255, 221, 51))
    frame = ImageChops.multiply(frame, ink.filter(ImageFilter.GaussianBlur(1.2)))
    if t < .4: frame = Image.blend(Image.new("RGB", (OW, OH)), frame, t/.4)
    ff.stdin.write(frame.tobytes())
ff.stdin.close(); ff.wait()
