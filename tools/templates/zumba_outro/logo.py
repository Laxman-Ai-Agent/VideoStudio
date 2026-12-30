"""Crisp logo.png from the profile picture: 8x enlarge, then a steep edge curve so the thin white lines stay sharp."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
H = Path(__file__).resolve().parent
im = Image.open(H.parent / "zumba_endcard/instagram_profile.webp").convert("RGB").crop((548, 54, 758, 264)).resize((1368, 1368), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
a = np.asarray(im).astype(float) / 255; m = a.max(2, keepdims=True)
k = 1 / (1 + np.exp(-(m - .42) * 16)); a = np.clip(a / np.maximum(m, .02), 0, 1) * k
im = Image.fromarray((a * 255).astype("uint8")).resize((684, 684), Image.LANCZOS)
mask = Image.new("L", (1368, 1368), 0); ImageDraw.Draw(mask).ellipse([14, 14, 1353, 1353], fill=255)
im.putalpha(mask.resize((684, 684), Image.LANCZOS)); im.save(H / "logo.png")
