"""Automatic thumbnail options from the video's own stills, theme and metadata thumbnail_text.

python tools/thumb_auto.py "<project>/<16x9|9x16>" [--job KAGGLE_JOB.json] [--pick N]
  -> <fmt>/output/thumb_options/option_N.jpg (one per metadata thumbnail_text entry, up to 3)
  -> the title-named thumbnail (output/ + *_Channel/, via thumb.save; sheet synced) from option --pick
     (default 1) only when the folder has no thumbnail yet; a thumbnail the user gave is never replaced.
Text is drawn by Chrome (real Telugu shaping, the theme's fonts), the picture is the still whose Kaggle
prompt best matches the option's "visual" idea (--job), else the video's stills in order of appearance.
16:9 = 1280x720; 9:16 = 3:4 art (1080x1440) centred on black 1080x1920 (thumbnail rules).
"""
from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
CHROME = next((p for p in (Path("C:/Program Files/Google/Chrome/Application/chrome.exe"),
                           Path("C:/Program Files (x86)/Google/Chrome/Application/chrome.exe")) if p.exists()), None)
IMG = (".png", ".jpg", ".jpeg", ".webp")


def stills(fmt_dir: Path) -> list[Path]:
    """Pictures the video shows, in order of first appearance (scene images, then assets/ai)."""
    seen, out = set(), []
    sj = fmt_dir / "work" / "scenes.json"
    for s in json.loads(sj.read_text("utf-8"))["scenes"] if sj.exists() else []:
        for rel in [*(s.get("params") or {}).get("images", []), s.get("asset") or ""]:
            f = ROOT / rel if rel else None
            if f and f.suffix.lower() in IMG and f.exists() and f not in seen:
                seen.add(f)
                out.append(f)
    ai = fmt_dir.parent / "assets" / "ai"
    out += [f for f in sorted(ai.glob("*")) if f.suffix.lower() in IMG and f not in seen] if ai.is_dir() else []
    return out


def words(text: str) -> set[str]:
    return {w for w in re.findall(r"[a-z]{4,}", text.lower())}


def best_still(visual: str, pool: list[Path], prompts: dict[str, str], used: set[Path]) -> Path:
    """Most shared words between the option's visual idea and a still's prompt; unused stills first."""
    want = words(visual)
    free = [p for p in pool if p not in used] or pool
    return max(free, key=lambda p: (len(want & words(prompts.get(p.stem, ""))), -pool.index(p)))


def bright(hex_color: str) -> bool:
    """Light enough to read on the dark shade (relative luminance > 0.35)."""
    m = re.fullmatch(r"#?([0-9a-fA-F]{6})", hex_color or "")
    if not m:
        return False
    r, g, b = (int(m.group(1)[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.35


def page(opt: dict, bg: str, theme: dict, w: int, h: int, font_css: str) -> str:
    c, f = theme.get("colors", {}), theme.get("fonts", {})
    accent = c.get("accent") or "#FFD400"
    hi_col = next((x for x in (c.get("accent"), c.get("highlight"), c.get("secondary")) if x and bright(x)), "#FFD400")
    stack = ", ".join(f"'{x}'" for x in (f.get("hero"), f.get("heading"), f.get("body")) if x) + ", sans-serif"
    main = html.escape(opt.get("main", ""))
    hi = html.escape(opt.get("highlight", ""))
    if hi and hi in main:
        main = main.replace(hi, f'<span class="hi">{hi}</span>', 1)
    portrait = h > w
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{font_css}
html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;background:#000}}
.bg{{position:absolute;inset:0;background:url('{bg}') {opt.get('bg_pos', 'center')}/cover}}
.shade{{position:absolute;inset:0;background:linear-gradient({'0deg' if portrait else '90deg'},rgba(0,0,0,.88) 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,0) 75%)}}
.txt{{position:absolute;left:{w * .05:.0f}px;{'bottom' if portrait else 'top'}:{h * (.06 if portrait else .12):.0f}px;width:{w * (.9 if portrait else .58):.0f}px;font-family:{stack};color:#fff}}
.main{{font-weight:900;font-size:{w * (.115 if portrait else .085):.0f}px;line-height:1.15;text-shadow:0 6px 24px rgba(0,0,0,.8);-webkit-text-stroke:2px rgba(0,0,0,.6)}}
.hi{{color:{hi_col};background:none;-webkit-text-stroke:2px rgba(0,0,0,.7)}}
.sub{{display:inline-block;margin-top:{h * .03:.0f}px;padding:.18em .6em;font-weight:800;font-size:{w * (.055 if portrait else .038):.0f}px;background:{accent};color:#fff;border-radius:.3em}}
</style></head><body><div class="bg"></div><div class="shade"></div>
<div class="txt"><div class="main">{main}</div>{f'<div class="sub">{html.escape(opt["sub"])}</div>' if opt.get("sub") else ""}</div>
</body></html>"""


def shoot(html_file: Path, png: Path, w: int, h: int) -> None:
    if not CHROME:
        raise SystemExit("Chrome not found: thumbnails need it to draw Telugu text")
    subprocess.run([str(CHROME), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                    "--force-device-scale-factor=1", f"--window-size={w},{h}", "--virtual-time-budget=4000",
                    f"--screenshot={png}", html_file.as_uri()], check=True, capture_output=True, timeout=120)


def make(fmt_dir: Path, job: Path | None = None, pick: int = 1) -> list[Path]:
    sys.path.insert(0, str(TOOLS))
    from pipeline.fonts import font_css
    import thumb
    out = fmt_dir / "output"
    opts = json.loads((out / "metadata.json").read_text("utf-8")).get("thumbnail_text") or []
    if isinstance(opts, str):
        opts = [{"main": opts}]
    if not opts:
        raise SystemExit(f"no thumbnail_text in {out / 'metadata.json'}")
    theme_f = fmt_dir / "work" / "theme.json"
    theme = json.loads(theme_f.read_text("utf-8")) if theme_f.exists() else {}
    pool = stills(fmt_dir)
    if not pool:
        raise SystemExit(f"no stills for {fmt_dir}")
    prompts = {Path(i.get("name", i["id"])).stem: i["prompt"] for i in json.loads(job.read_text("utf-8"))} if job else {}
    portrait = fmt_dir.name == "9x16"
    w, h = (1080, 1440) if portrait else (1280, 720)
    dest = out / "thumb_options"
    dest.mkdir(exist_ok=True)
    made, used = [], set()
    fams = [x for x in (theme.get("fonts") or {}).values() if x]
    for n, opt in enumerate(opts[:3], 1):
        bg = best_still(opt.get("visual", "") + " " + opt.get("main", ""), pool, prompts, used)
        used.add(bg)
        with tempfile.TemporaryDirectory() as tmp:
            t = Path(tmp)
            shutil.copy2(bg, t / ("bg" + bg.suffix))
            (t / "index.html").write_text(page(opt, "bg" + bg.suffix, theme, w, h, font_css(fams, t)), "utf-8")
            shoot(t / "index.html", t / "shot.png", w, h)
            art = Image.open(t / "shot.png").convert("RGB").crop((0, 0, w, h))
        if portrait:
            framed = Image.new("RGB", (1080, 1920))
            framed.paste(art, (0, (1920 - h) // 2))
            art = framed
        f = dest / f"option_{n}.jpg"
        art.save(f, "JPEG", quality=90)
        made.append(f)
        print(f"  option {n}: {f.name} <- {bg.name}  '{opt.get('main', '')}'")
    has_thumb = any(out.glob("*.jpg"))
    if not has_thumb and any(out.glob("*.mp4")) and 1 <= pick <= len(made):
        for p in thumb.save(Image.open(made[pick - 1]), out):
            print(f"  thumbnail: {p}")
        from pipeline.upload_sheet import sync_safe
        sync_safe()
    elif has_thumb:
        print("  output/ already has a thumbnail: options only (copy one with thumb.py to replace it)")
    return made


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # Telugu option text on a cp1252 console crashed the print
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("fmt_dir", type=Path)
    ap.add_argument("--job", type=Path)
    ap.add_argument("--pick", type=int, default=1)
    a = ap.parse_args()
    make(a.fmt_dir.resolve(), a.job, a.pick)
    return 0


if __name__ == "__main__":
    sys.exit(main())
