"""Second look at a publishing sources.txt: open every link in a real (headless) Chrome, then for each line
marked NEEDS REVIEW list the pages that contain its numbers / key words.

python tools/source_check.py "<project>/publishing/LONG/sources.txt" [...]
  -> sources_check.txt next to it (link status + evidence per NEEDS REVIEW line). sources.txt is not changed:
     Claude reads the evidence, then marks lines VERIFIED / ISSUE in sources.txt by hand.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
URL = re.compile(r"https?://[^\s)\]>\"']+")
STOP = set("the and for with from that this was were are not has have its into about after than more most also only "
           "page text downloaded found standard fact narration says source sources review needs widely reported".split())


def fetch(urls: list[str]) -> list[dict]:
    if not urls:
        return []
    r = subprocess.run(["node", str(TOOLS / "fetch_pages.mjs"), *urls], capture_output=True, text=True,
                       encoding="utf-8", timeout=90 * len(urls) + 60)
    return json.loads(r.stdout or "[]")


def keys(line: str) -> tuple[list[str], list[str]]:
    """Numbers (as written, commas dropped) and longer words of a claim line."""
    body = re.sub(r"^\s*\d+\.\s+", "", URL.sub("", line.split("NEEDS REVIEW")[0]))  # drop the item number
    nums = [n.replace(",", "") for n in re.findall(r"\d[\d,.]*\d", body)]  # 2+ digits: single digits match anything
    words = [w for w in re.findall(r"[A-Za-z][A-Za-z-]{3,}", body) if w.lower() not in STOP]
    return nums, words


def evidence(line: str, pages: list[dict]) -> list[str]:
    nums, words = keys(line)
    hits = []
    for p in pages:
        text = p.get("text", "").replace(",", "")
        low = text.lower()
        n_ok = [n for n in nums if re.search(rf"(?<![\d.]){re.escape(n)}(?![\d])", text)]
        w_ok = [w for w in words if w.lower() in low]
        enough = len(w_ok) >= max(1, len(words) // 2) if nums else len(words) >= 3 and len(w_ok) >= .75 * len(words)
        if len(n_ok) == len(nums) and enough:
            hits.append(f"{p['url']}  (numbers {', '.join(n_ok) or '-'}; words {len(w_ok)}/{len(words)})")
    return hits


def check(sources: Path) -> Path:
    text = sources.read_text("utf-8")
    lines = text.splitlines()
    urls = list(dict.fromkeys(u.rstrip(".,;") for u in URL.findall(text)))
    pages = fetch(urls)
    out = [f"SOURCE CHECK of {sources.name} ({len(urls)} links, headless Chrome)", "", "Links"]
    out += [f"- {p['status'] or 'ERR'}  {p['url']}" + (f"  {p.get('error', '')}" if not p.get("status") else "") for p in pages]
    ok = [p for p in pages if 200 <= p.get("status", 0) < 400]
    out += ["", "NEEDS REVIEW lines (evidence = a page with all its 2+ digit numbers and half its key words, or 3/4 of"
            " its words when it has no number; a lead to read, not a verdict)"]
    n_rev = n_hit = 0
    for i, ln in enumerate(lines):
        if "NEEDS REVIEW" not in ln:
            continue
        a = b = i  # the paragraph around the line
        while a > 0 and lines[a - 1].strip():
            a -= 1
        while b + 1 < len(lines) and lines[b + 1].strip():
            b += 1
        para = lines[a:b + 1]
        if any(x.startswith("CLAIM") for x in para):  # CLAIM / SOURCE / URL / STATUS blocks: its own links only
            claim = " ".join(x.split(":", 1)[1] for x in para if x.startswith("CLAIM"))
            own_urls = {u.rstrip(".,;") for x in para for u in URL.findall(x)}
            pool = [p for p in ok if p["url"] in own_urls] or ok
        else:
            own = ln.strip()
            claim = (lines[i - 1] + " " + ln) if i and (own.startswith(("Source", "NEEDS", '"')) or not keys(ln)[0]
                                                         and len(keys(ln)[1]) < 3) else ln
            pool = ok
        hits = evidence(claim, pool)
        n_rev += 1
        n_hit += bool(hits)
        out.append(f"- L{i + 1}: {ln.strip()[:150]}")
        out += [f"    found: {h}" for h in hits] or ["    no evidence in the linked pages (needs another source)"]
    out.insert(1, f"{n_hit} of {n_rev} NEEDS REVIEW line(s) have evidence in the linked pages")
    dest = sources.with_name("sources_check.txt")
    dest.write_text("\n".join(out) + "\n", "utf-8")
    print(f"{sources.parent.parent.parent.name}/{sources.parent.name}: {n_hit}/{n_rev} with evidence, "
          f"{len(ok)}/{len(pages)} links open -> {dest.name}")
    return dest


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for f in sys.argv[1:]:
        check(Path(f))
