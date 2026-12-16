"""Does a title + description read like a template of the same channel's other videos? (YouTube "repetitious / inauthentic
content"; user, 2026-12-16.) Used by `script_sheet` before it fills a row, and by `desc_check.py` by hand."""
import re

N = 6  # words in a compared phrase
MAX_OVERLAP = 0.10
RECENT = 5  # structure and titles are compared with the last videos only


def norm_lines(text: str) -> list[str]:
    out = []
    for line in text.splitlines():
        s = re.sub(r"\s+", " ", re.sub(r"https?://\S+|#\S+|\d+:\d\d", "", line)).strip(" •-–:·").lower()
        if len(s) >= 25:
            out.append(s)
    return out


def shingles(text: str) -> set[tuple[str, ...]]:
    w = re.findall(r"[\wఀ-౿]+", re.sub(r"https?://\S+", "", text.lower()))
    return {tuple(w[i:i + N]) for i in range(len(w) - N + 1)}


# The user's "limited frames" (script-system 06-banned-words.md, section 2) + stock phrases of machine-written posts: one is fine.
FRAMES = ["కీలక పాత్ర", "లోతుగా పరిశీలి", "లోతుగా తెలుసుకు", "గమనించాల్సిన ముఖ్యమైన", "సరళంగా చెప్పాలంటే", "ఒక్క మాటలో చెప్పాలంటే", "అద్భుతమైన యంత్రం",
          "సారాంశం ఏంటంటే", "వివరంగా తెలుసుకుందాం", "చేయబడ", "అందించబడ", "యొక్క", "ఇక్కడే అసలు", "ఆసక్తికరమైన విషయం", "అసలు రహస్యం", "ఊహించగలరా",
          "అసలు విషయం ఏంటంటే", "ఊహించుకోండి", "అసలు ఏం జరుగుతుం", "తెలియని నిజం", "చూద్దాం", "మిస్ కాకుండా", "ఆశ్చర్యపోతారు",
          "explained in telugu", "fascinating", "dive into", "unlock", "in this video, we", "step-by-step", "journey"]
MARK = r"[^\w\s\"'“‘(#@\[]"  # an emoji, bullet or dash at the start of a line


def ai_tells(text: str) -> list[str]:
    """Signs that a title, description or caption was not written by a person (docs/NATURAL_VOICE.md); [] = reads naturally."""
    out, own = [], re.sub(r"(?m)^\d+:\d\d .*$", "", body(text))
    used = [f for f in FRAMES if f in own.lower()]
    if len(used) > 1:
        out.append(f"stock phrases: {', '.join(used)}")
    if re.search(r" [—–] |\*\*", own):
        out.append("long dash or ** in the text")
    if len(re.findall(rf"(?m)^{MARK}+\s*[^:\n]{{2,40}}: \S", own)) > 2:
        out.append("a list of 'Label: explanation' lines, write sentences")
    if (n := len(re.findall(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF]", own))) > 4:
        out.append(f"{n} emojis (at most 4)")
    if len(re.findall(r"!", own)) > 2:
        out.append("more than 2 exclamation marks")
    return out


def body(text: str) -> str:
    """The description without the parts every video has by design: the warning block (disclaimer, 108, AI line, subscribe),
    a "Photos (" block and any "... Sources:" / "... Credits:" block, wherever they stand."""
    return re.sub(r"(?mi)^[ \t]*(?:⚠|Photos \(|[^\n]*(?:sources[^\n]{0,12}|credits):[ \t]*$)[^\n]*\n?(?:[^\n]*\S[^\n]*(?:\n|\Z))*", "", text).strip()


def headings(text: str) -> set[str]:
    """First lines that stand above a list or a block: "Chapters:", "WHEN TO SEE A DOCTOR"."""
    first = (p.strip().split("\n") for p in re.split(r"\n\s*\n", text) if p.strip())
    return {re.sub(r"[^\w\s]", "", p[0]).strip().lower() for p in first if len(p) > 1 and len(p[0]) < 50 and p[0][0] != "#"}


def shape(text: str) -> str:
    """One letter per paragraph, in order: C chapters, S sources / credits, W warning, B subscribe, H hashtags, L list, P prose."""
    def kind(p: str) -> str:
        lines = p.split("\n")
        rules = [("H", r"#\w"), ("W", r"⚠"), ("S", r"[^\n]*(sources[^\n]{0,12}|credits):")]
        return next((k for k, r in rules if re.match(r, p, re.I)), None) or (
            "C" if re.search(r"(?m)^\d+:\d\d ", p) else "B" if "subscribe" in p.lower() else "L" if len(lines) > 2 else "P")
    return "".join(kind(p.strip()) for p in re.split(r"\n\s*\n", text) if p.strip())


def title_shape(title: str) -> tuple[bool, ...]:
    return "|" in title, ":" in title, *(p.strip().endswith("?") for p in re.sub(r"#\w+", "", title).split("|"))


def caption_problems(text: str, others: list[str]) -> list[str]:
    """The same for a Facebook / Instagram caption against the same platform's captions. The follow, link, doctor
    and hashtag lines may repeat, but not all together: they are left out of the compared words."""
    def own(t: str) -> str:
        return "\n".join(x for x in t.split("\n") if not re.search(r"follow|ℹ|⚠|@\w|full video|^\s*#", x, re.I))
    out = [*dict.fromkeys(ai_tells(text) + problems("", own(text), [("", own(o)) for o in others], short=True))]
    fixed = lambda t: {x.strip() for x in t.split("\n") if x.strip()} - {x.strip() for x in own(t).split("\n")}
    if len(mine := fixed(text)) > 2 and any(mine == fixed(o) for o in others[-RECENT:]):
        out.append("the same closing lines and hashtags as one of the last captions")
    return out


def problems(title: str, desc: str, others: list[tuple[str, str]], short: bool = False) -> list[str]:
    """Why this title + description reads like a template next to the channel's other videos (oldest first); [] = fine."""
    out, text, last = ai_tells(title) + ai_tells(desc), body(desc), others[-RECENT:]
    seen = [body(d) for _, d in others]
    lines = {x for d in seen for x in norm_lines(d)}
    heads = headings(desc)  # compared below; handles and "full video" pointers may repeat
    out += [f"line already used: {x[:80]}" for x in norm_lines(text) if x in lines and not re.search(r"@\w|full video|long video|పూర్తి వీడియో", x)
            and re.sub(r"[^\w\s]", "", x).strip() not in heads]
    sh, old = shingles(text), {x for d in seen for x in shingles(d)}
    if sh and len(sh & old) / len(sh) >= MAX_OVERLAP:
        out.append(f"{len(sh & old) / len(sh):.0%} of its 6-word phrases are in other videos (limit {MAX_OVERLAP:.0%})")
    start = re.findall(r"[\wఀ-౿]+", text.lower())[:3]
    if start and any(re.findall(r"[\wఀ-౿]+", d.lower())[:3] == start for d in seen):
        out.append(f"starts like another video: {' '.join(start)}")
    if not short:  # a Short's text is one block: only its words can repeat
        for t, d in last:
            if len(same := heads & headings(d)) >= 3:
                out.append(f"same headings as '{t[:40]}': {', '.join(sorted(same))}")
            if len(shape(desc)) > 3 and shape(desc) == shape(d):
                out.append(f"same order of parts as '{t[:40]}' ({shape(d)})")
    def pairs(t: str) -> set[tuple[str, str]]:
        w = re.findall(r"[\wఀ-౿]+", t.lower())
        return set(zip(w, w[1:]))
    for p in sorted(pairs(title)):
        if sum(p in pairs(t) for t, _ in last) >= 3:
            out.append(f"title words '{' '.join(p)}' are in 3 of the last {RECENT} titles")
    if any(title_shape(title)) and sum(title_shape(title) == title_shape(t) for t, _ in last) >= 4:
        out.append(f"title has the same build as 4 of the last {RECENT}")
    return out
