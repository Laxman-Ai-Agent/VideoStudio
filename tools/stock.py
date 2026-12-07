r"""Free stock video clips for a project. No key: NASA (public domain), Wikimedia Commons, Internet Archive (free
licences per item, NC / ND refused), ESO (space, CC BY 4.0). Free API key: Pexels, Pixabay.

    tools\.venv\Scripts\python.exe tools\stock.py find "black hole" [--src nasa|commons|archive|eso|pexels|pixabay|all] [--fmt 16:9|9:16] [--n 5]
    tools\.venv\Scripts\python.exe tools\stock.py sheet "black hole" --pick N [--src ..]   # frames of clip N, to choose a cut
    tools\.venv\Scripts\python.exe tools\stock.py get PROJECT_DIR "black hole" --as hole_zoom [--pick N] [--from 42 --to 49]
        -> PROJECT_DIR/assets/stock/hole_zoom.mp4 + its licence / page / author in PROJECT_DIR/assets/sources.json
           --from/--to: ffmpeg seeks inside the remote file (HTTP ranges), so a 7 s cut of a 130 MB NASA video
           downloads only those seconds; the cut is re-encoded (exact frames) and muted (our narration plays).

Keys (never in git): tools/.secrets/pexels.key, tools/.secrets/pixabay.key (or env PEXELS_API_KEY / PIXABAY_API_KEY).
A source without a key is skipped. Run in a Claude session while planning scenes (DECISIONS 38: no keyword
search inside the pipeline). NASA items are public domain unless the page credits a third party: read its title.
stdlib urllib only.
"""
import argparse
import html
import json
import re
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SECRETS = ROOT / "tools" / ".secrets"
UA = "VideoStudio/0.1 (personal documentary pipeline)"
TIMEOUT = 30
VIDEO_EXT = (".mp4", ".m4v", ".mov", ".webm", ".ogv", ".mpeg", ".mpg", ".avi", ".mkv")
MIN_SECONDS = 4  # shorter clips cannot hold a 5-7 s beat


def key(name: str) -> str:
    f = SECRETS / f"{name}.key"
    return os.environ.get(f"{name.upper()}_API_KEY") or (f.read_text("utf-8").strip() if f.exists() else "")


def safe(url: str) -> str:
    """NASA links carry raw spaces; http.client refuses them. Local paths pass unchanged."""
    return urllib.parse.quote(url, safe=":/?&=%~#+,;@") if url.startswith("http") else url


def http_json(url: str, headers: dict | None = None):
    req = urllib.request.Request(safe(url), headers={"User-Agent": UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        return json.loads(r.read())


def clip(src, id_, page, author, dur, w, h, link, lic, title=""):
    return {"src": src, "id": str(id_), "page": page, "author": author, "duration": dur or 0,
            "w": w or 0, "h": h or 0, "link": link, "license": lic, "title": title}


def best_file(files: list[dict], fmt: str) -> dict | None:
    """The smallest file that is still >= 1080 on its short side (else the biggest), in the wanted orientation."""
    tall = fmt == "9:16"
    ok = [f for f in files if f.get("link") and f.get("w") and f.get("h") and (f["h"] > f["w"]) == tall]
    if not ok:
        return None
    short = lambda f: min(f["w"], f["h"])  # noqa: E731
    big = [f for f in ok if short(f) >= 1080]
    return min(big, key=short) if big else max(ok, key=short)


def parse_pexels(data: dict, fmt: str) -> list[dict]:
    out = []
    for v in data.get("videos", []):
        files = [{"w": f.get("width"), "h": f.get("height"), "link": f.get("link")}
                 for f in v.get("video_files", []) if f.get("file_type") == "video/mp4"]
        f = best_file(files, fmt)
        if f:
            out.append(clip("pexels", v["id"], v.get("url", ""), (v.get("user") or {}).get("name", ""),
                            v.get("duration"), f["w"], f["h"], f["link"], "Pexels License"))
    return out


def parse_pixabay(data: dict, fmt: str) -> list[dict]:
    out = []
    for v in data.get("hits", []):
        files = [{"w": f.get("width"), "h": f.get("height"), "link": f.get("url")} for f in (v.get("videos") or {}).values()]
        f = best_file(files, fmt)
        if f:
            out.append(clip("pixabay", v["id"], v.get("pageURL", ""), v.get("user", ""), v.get("duration"),
                            f["w"], f["h"], f["link"], "Pixabay Content License", v.get("tags", "")))
    return out


def nasa_file(manifest: list[str]) -> str | None:
    """Best mp4 in a NASA asset manifest: ~orig is often huge ProRes-like; prefer ~large, then ~orig, ~medium."""
    mp4 = [u for u in manifest if u.lower().endswith(".mp4")]
    for tag in ("~large.mp4", "~orig.mp4", "~medium.mp4"):
        hit = next((u for u in mp4 if u.endswith(tag)), None)
        if hit:
            return hit.replace("http://", "https://", 1)
    return mp4[0].replace("http://", "https://", 1) if mp4 else None


def parse_nasa(data: dict) -> list[dict]:
    """Search hits without the file link (one manifest request per clip, done only for the ones shown)."""
    out = []
    for it in (data.get("collection") or {}).get("items", []):
        d = (it.get("data") or [{}])[0]
        nid = d.get("nasa_id", "")
        out.append(clip("nasa", nid, f"https://images.nasa.gov/details/{urllib.parse.quote(nid)}",
                        d.get("center", "NASA"), 0, 0, 0, it.get("href", ""), "Public domain (NASA)", d.get("title", "")))
    return out


COMMONS_OK = ("cc0", "cc by", "cc-by", "public domain", "pd")  # licences we may publish with credit


def parse_commons(data: dict, fmt: str) -> list[dict]:
    """Commons search hits (generator=search, prop=imageinfo): free licence + orientation only."""
    out = []
    for pg in sorted((data.get("query") or {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        ii = (pg.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata") or {}
        lic = (meta.get("LicenseShortName") or {}).get("value", "")
        w, h = ii.get("width") or 0, ii.get("height") or 0
        if not lic.lower().startswith(COMMONS_OK) or not w or (h > w) != (fmt == "9:16"):
            continue
        author = html.unescape(re.sub(r"<[^>]+>", "", (meta.get("Artist") or {}).get("value", ""))).strip()
        out.append(clip("commons", pg.get("pageid", ""), ii.get("descriptionurl", ""), author or "Wikimedia Commons",
                        round(ii.get("duration") or 0), w, h, ii.get("url", ""), lic,
                        pg.get("title", "").removeprefix("File:")))
    return out


def licence_name(url: str) -> str | None:
    """Creative Commons URL -> short name; None for NC (monetized video = commercial) or ND (a cut is a derivative)."""
    u = url.lower()
    if "publicdomain" in u:
        return "Public domain" if "zero" not in u else "CC0"
    m = re.search(r"/licenses/([a-z-]+)/", u)
    if not m or "nc" in m.group(1).split("-") or "nd" in m.group(1).split("-"):
        return None
    return "CC " + m.group(1).upper()


def archive_clip(meta: dict, fmt: str) -> dict | None:
    """Internet Archive item metadata -> its best video file (mp4 first, then any), free licence only."""
    md = meta.get("metadata") or {}
    lic = licence_name(md.get("licenseurl") or "")
    if not lic:
        return None
    files = [f for f in meta.get("files", []) if str(f.get("name", "")).lower().endswith(VIDEO_EXT)]
    for f in files:
        f["w"], f["h"] = int(float(f.get("width") or 0)), int(float(f.get("height") or 0))
        f["link"] = f"https://archive.org/download/{md.get('identifier')}/{f['name']}"
    best = best_file([f for f in files if f["name"].lower().endswith(".mp4")], fmt) or best_file(files, fmt)
    if not best:
        return None
    creator = md.get("creator") or "Internet Archive"
    return clip("archive", md.get("identifier"), f"https://archive.org/details/{md.get('identifier')}",
                creator if isinstance(creator, str) else ", ".join(creator), round(float(best.get("length") or 0)),
                best["w"], best["h"], best["link"], lic, str(md.get("title") or ""))


ESO_HIT = re.compile(r'class="caption"><a href="/public/videos/([a-z0-9]+)/"><span class="title">([^<]*)')
ESO_FILES = (("hd_1080p25_screen", 1920, 1080), ("hd_and_apple", 1280, 720), ("medium_podcast", 640, 360))  # probed


def eso_clip(vid: str, title: str, page: str) -> dict | None:
    """An ESO video page -> its HD file (ESO media: CC BY 4.0, credit ESO)."""
    for folder, w, h in ESO_FILES:
        m = re.search(rf"https://cdn\.eso\.org/videos/{re.escape(folder)}/{vid}\.(?:mp4|m4v)", page)
        if m:
            d = re.search(r"Duration:</td><td>(?:(\d+) m )?(\d+) s", page)
            dur = int(d.group(1) or 0) * 60 + int(d.group(2)) if d else 0
            return clip("eso", vid, f"https://www.eso.org/public/videos/{vid}/", "ESO", dur, w, h, m.group(0),
                        "CC BY 4.0", html.unescape(title))
    return None


def http_text(url: str) -> str:
    req = urllib.request.Request(safe(url), headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        return r.read().decode("utf-8", "replace")


def search(src: str, query: str, fmt: str, n: int) -> list[dict]:
    q = urllib.parse.quote(query)
    if src == "pexels":
        k = key("pexels")
        if not k:
            return []
        orient = "portrait" if fmt == "9:16" else "landscape"
        data = http_json(f"https://api.pexels.com/v1/videos/search?query={q}&orientation={orient}&per_page=30",
                         {"Authorization": k})
        hits = parse_pexels(data, fmt)
    elif src == "pixabay":
        k = key("pixabay")
        if not k:
            return []
        hits = parse_pixabay(http_json(f"https://pixabay.com/api/videos/?key={k}&q={q}&per_page=50&safesearch=true"), fmt)
    elif src == "archive":
        lic = "licenseurl:(*creativecommons* OR *publicdomain*)"  # full-text match pulls in junk: title / subject only
        data = http_json("https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(
            {"q": f"(title:({query}) OR subject:({query})) AND mediatype:movies AND {lic}", "fl[]": "identifier",
             "sort[]": "downloads desc", "rows": n * 3, "output": "json"}))
        hits = []
        for d in data["response"]["docs"]:
            if len(hits) >= n:
                break
            c = archive_clip(http_json(f"https://archive.org/metadata/{d['identifier']}"), fmt)
            if c:
                hits.append(c)
    elif src == "eso":
        if fmt == "9:16":  # ESO publishes landscape only
            return []
        hits = []
        for vid, title in ESO_HIT.findall(http_text(f"https://www.eso.org/public/videos/?search={q}"))[: n * 2]:
            if len(hits) >= n:
                break
            c = eso_clip(vid, title, http_text(f"https://www.eso.org/public/videos/{vid}/"))
            if c:
                hits.append(c)
    elif src == "commons":
        hits = parse_commons(http_json(
            "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6"
            f"&gsrlimit=40&gsrsearch={q}%20filetype%3Avideo&prop=imageinfo"
            "&iiprop=url%7Csize%7Cmime%7Cextmetadata&iiextmetadatafilter=LicenseShortName%7CArtist"), fmt)
    else:
        hits = []
        for h in parse_nasa(http_json(f"https://images-api.nasa.gov/search?q={q}&media_type=video")):
            if len(hits) >= n:
                break
            link = nasa_file(http_json(h["link"])) if h["link"] else None
            if link:
                hits.append({**h, "link": link})
    hits = [h for h in hits if not h["duration"] or h["duration"] >= MIN_SECONDS]
    return hits[:n]


def find(query: str, srcs: list[str], fmt: str, n: int) -> list[dict]:
    hits = []
    for s in srcs:
        try:
            hits += search(s, query, fmt, n)
        except OSError as e:
            print(f"  {s}: {e}", file=sys.stderr)
    return hits


def download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_name(dest.name + ".part")
    req = urllib.request.Request(safe(url), headers={"User-Agent": UA})
    for wait in (5, 20, 60, None):  # Wikimedia answers 429 to bursts; one retry ladder, then give up
        try:
            with urllib.request.urlopen(req, timeout=120) as r, open(tmp, "wb") as f:
                shutil.copyfileobj(r, f)
            break
        except urllib.error.HTTPError as e:
            if e.code != 429 or wait is None:
                raise
            time.sleep(int(e.headers.get("Retry-After") or wait))
    tmp.replace(dest)


def ua(url: str) -> list[str]:
    """ffmpeg's -user_agent exists only for http inputs (a local file refuses the option)."""
    return ["-user_agent", UA] if url.startswith("http") else []


def probe(url: str) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", *ua(url), "-show_entries", "format=duration", "-of", "csv=p=0",
                          safe(url)],
                         capture_output=True, text=True).stdout
    try:
        return float(out.strip())
    except ValueError:
        return 0.0


FIT_1080 = "scale='if(gte(iw,ih),-2,min(iw,1080))':'if(gte(iw,ih),min(ih,1080),-2)'"


def cut_args(url: str, start: float, end: float, dest: Path) -> list[str]:
    seek = ["-ss", f"{start:g}"] if start > 0 else []  # -ss 0 fails on some ogg files
    # Wikimedia answers 429 to ffmpeg's own User-Agent; 4K sources are scaled to 1080 (35 MB -> ~6 MB per 7 s)
    return ["ffmpeg", "-y", "-v", "error", *ua(url), *seek, "-to", f"{end:g}", "-i", safe(url), "-an",
            "-vf", FIT_1080, "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(dest)]


def cut(url: str, start: float, end: float, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(cut_args(url, start, end, dest), check=True)
    if probe(str(dest)) <= 0:  # ffmpeg exits 0 with an empty file when the server refuses (e.g. HTTP 429)
        dest.unlink(missing_ok=True)
        raise SystemExit(f"cut failed, nothing written: {url}")


def sheet_times(duration: float, every: float, most: int = 30) -> list[float]:
    """Frame times for a contact sheet: every N s, but never more than `most` frames (long briefings)."""
    if duration <= 0:
        return [0.0]
    step = max(every, duration / most)
    return [round(i * step, 1) for i in range(int(duration // step) + 1) if i * step < duration]


def sheet(h: dict, every: float) -> Path:
    from PIL import Image, ImageDraw
    dur = probe(h["link"])
    times = sheet_times(dur, every)
    tiles = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, t in enumerate(times):
            f = Path(tmp) / f"{i:03}.jpg"
            subprocess.run(["ffmpeg", "-y", "-v", "error", *ua(h["link"]), "-ss", f"{t:g}", "-i", safe(h["link"]), "-frames:v", "1",
                            "-vf", "scale=320:-2", str(f)], check=False)
            if f.exists():
                im = Image.open(f).convert("RGB")
                ImageDraw.Draw(im).text((6, 4), f"{t:g}s", fill="yellow")
                tiles.append(im)
    if not tiles:
        raise SystemExit("no frames read")
    cols, w, hgt = 6, tiles[0].width, tiles[0].height
    out = Image.new("RGB", (cols * w, -(-len(tiles) // cols) * hgt))
    for i, im in enumerate(tiles):
        out.paste(im.resize((w, hgt)), ((i % cols) * w, (i // cols) * hgt))
    dest = Path(tempfile.gettempdir()) / f"stock_sheet_{h['src']}_{abs(hash(h['id'])) % 10**8}.jpg"
    out.save(dest, quality=85)
    print(f"{dur:.0f} s, {len(tiles)} frames every {times[1] - times[0] if len(times) > 1 else 0:g} s -> {dest}")
    return dest


def log_source(project: Path, rel: str, h: dict, span: str = "") -> None:
    f = project / "assets" / "sources.json"
    data = json.loads(f.read_text("utf-8")) if f.exists() else {}
    data[rel] = {"license": h["license"], "url": h["page"], "author": h["author"], "source": h["src"]}
    if span:
        data[rel]["cut"] = span
    f.write_text(json.dumps(data, indent=1, ensure_ascii=False), "utf-8")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(usage=__doc__)
    ap.add_argument("cmd", choices=["find", "sheet", "get"])
    ap.add_argument("args", nargs="+")
    ap.add_argument("--src", default="all", choices=["all", "nasa", "commons", "archive", "eso", "pexels", "pixabay"])
    ap.add_argument("--fmt", default="16:9", choices=["16:9", "9:16"])
    ap.add_argument("--n", type=int, default=5)
    ap.add_argument("--as", dest="name")
    ap.add_argument("--pick", type=int, default=1, help="1-based row of the find list")
    ap.add_argument("--from", dest="start", type=float)
    ap.add_argument("--to", dest="end", type=float)
    ap.add_argument("--every", type=float, default=5, help="sheet: seconds between frames")
    a = ap.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # non-Latin titles crashed the cp1252 console
    srcs = ["pexels", "pixabay", "nasa", "commons", "archive", "eso"] if a.src == "all" else [a.src]
    missing = [s for s in srcs if s in ("pexels", "pixabay") and not key(s)]
    if missing:
        print(f"no key for {missing} (tools/.secrets/<name>.key): skipped", file=sys.stderr)
    if a.cmd == "find":
        for i, h in enumerate(find(" ".join(a.args), srcs, a.fmt, a.n), 1):
            print(f"{i:2} {h['src']:7} {h['w']}x{h['h']} {h['duration']:>3}s  {h['license'][:14]:14} {h['title'][:44]:44} {h['page']}")
        return 0
    if a.cmd == "sheet":
        hits = find(" ".join(a.args), srcs, a.fmt, max(a.n, a.pick))
        if len(hits) < a.pick:
            print(f"only {len(hits)} clip(s)")
            return 1
        sheet(hits[a.pick - 1], a.every)
        return 0
    if (a.start is None) != (a.end is None) or (a.end is not None and a.end <= a.start):
        ap.error("--from and --to go together, --to after --from")
    if len(a.args) < 2 or not a.name:
        ap.error('get needs PROJECT_DIR "query" --as NAME')
    project, query = Path(a.args[0]), " ".join(a.args[1:])
    if not (project / "assets").is_dir():
        ap.error(f"{project}: no assets/ folder")
    hits = find(query, srcs, a.fmt, max(a.n, a.pick))
    if len(hits) < a.pick:
        print(f"only {len(hits)} clip(s) for {query!r}")
        return 1
    h = hits[a.pick - 1]
    rel = f"stock/{a.name}.mp4"
    span = f"{a.start:g}-{a.end:g} s" if a.end is not None else ""
    dest = project / "assets" / rel
    if h["src"] == "commons":
        # upload.wikimedia.org rate-limits ffmpeg's many range requests (429): one plain download, cut locally
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp) / ("src" + Path(urllib.parse.urlparse(h["link"]).path).suffix)
            download(h["link"], src)
            cut(str(src), a.start or 0, a.end or probe(str(src)), dest)  # webm / ogv -> mp4 even when uncut
    elif a.end is not None:
        cut(h["link"], a.start, a.end, dest)
    else:
        download(h["link"], dest)
    log_source(project, rel, h, span)
    print(f"assets/{rel}  {span or 'full clip'}  {h['license']}  {h['page']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
