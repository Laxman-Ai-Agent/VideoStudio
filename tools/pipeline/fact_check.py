"""Fact check before the plan: numbers spoken in the narration vs the script-writing repo's facts.md.

Writes work/fact_check.md with three lists:
  ERROR  facts.md contradicts itself ("25,900 crore km (25.9 billion km)": the two values differ 10x)
  CHECK  a number in the narration that facts.md does not have (Claude verifies it before the plan)
  NOTE   a facts.md line used by the narration that says it has no source
The run stops on an ERROR until work/fact_check.ok exists (written after the fix or the user's word).
"""
from __future__ import annotations

import re
from pathlib import Path

# Telugu number words (base forms). Values < 100 add; the rest multiply (see parse_te).
_UNITS = {
    "ఒకటి": 1, "ఒక్క": 1, "రెండు": 2, "మూడు": 3, "నాలుగు": 4, "ఐదు": 5, "అయిదు": 5, "ఆరు": 6, "ఏడు": 7,
    "ఎనిమిది": 8, "తొమ్మిది": 9, "పది": 10, "పదకొండు": 11, "పన్నెండు": 12, "పదమూడు": 13, "పధ్నాలుగు": 14,
    "పద్నాలుగు": 14, "పదిహేను": 15, "పదహారు": 16, "పదిహేడు": 17, "పద్దెనిమిది": 18, "పంతొమ్మిది": 19,
    "ఇరవై": 20, "ముప్పై": 30, "ముప్ఫై": 30, "నలభై": 40, "యాభై": 50, "అరవై": 60, "డెబ్బై": 70, "ఎనభై": 80,
    "తొంభై": 90, "నూట": 100, "నూరు": 100,
}
# English number words in the narration ("seven times", "half billion"); case-insensitive, no endings
_EN_UNITS = dict(zip("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
                     "seventeen eighteen nineteen".split(), range(1, 20)))
_EN_UNITS.update(dict(zip("twenty thirty forty fifty sixty seventy eighty ninety".split(), range(20, 100, 10))))
_EN_UNITS["half"] = 0.5
_HUNDRED = ("వందల", "వంద", "వందలు")
_THOUSAND = ("వేల", "వెయ్యి", "వేలు", "వేయి")
_BIG = {"లక్షల": 10**5, "లక్ష": 10**5, "లక్షలు": 10**5, "కోట్ల": 10**7, "కోటి": 10**7, "కోట్లు": 10**7}
_POINT = ("పాయింట్", "point")
# case / postposition endings a number word can carry (ఏడులో, ఇరవైన, ఐదున, పదిహేడులోనే, కోట్లకు ...)
_SUFFIX = ("", "లో", "లోనే", "న", "ను", "కు", "కి", "తో", "లు", "ల", "వ", "వది", "తో", "కే", "లకు", "లలో", "శాతం", "%")
_EN_SCALE = {"thousand": 1e3, "lakh": 1e5, "lakhs": 1e5, "million": 1e6, "crore": 1e7, "crores": 1e7,
             "billion": 1e9, "trillion": 1e12}


def _word(tok: str) -> tuple[str, float] | None:
    """('unit'|'hundred'|'thousand'|'big'|'point', value) when tok is a number word (+ an allowed ending)."""
    tables = [("unit", _UNITS), ("hundred", dict.fromkeys(_HUNDRED, 100)), ("thousand", dict.fromkeys(_THOUSAND, 1000)),
              ("big", _BIG), ("point", dict.fromkeys(_POINT, 0))]
    low = tok.lower()
    if low in _EN_UNITS:
        return "unit", _EN_UNITS[low]
    if low in ("hundred", "hundreds"):
        return "hundred", 100
    best = None
    for kind, table in tables:
        for w, v in table.items():
            if tok.startswith(w) and tok[len(w):] in _SUFFIX and (best is None or len(w) > best[2]):
                best = (kind, v, len(w))
    return (best[0], best[1]) if best else None


def parse_te(text: str) -> list[tuple[float, str]]:
    """Every number in a Telugu sentence: (value, the words it came from). Indian grouping:
    పంతొమ్మిది వందల డెబ్బై ఏడు = 1977; ఇరవై ఐదు వేల తొమ్మిది వందల కోట్ల = 25,900 crore; digits and English
    scale words too (17 billion, పదిహేడు billion). A comma ends a number (ఇరవై, ముప్పై = 20 and 30).
    Left out as noise: lone ఒక / రెండు and a scale word with no count (వందల కొద్దీ = "hundreds of")."""
    out, toks = [], re.findall(r"[\wఀ-౿.,%]+", text)
    big = total = cur = 0.0
    frac, words, dec, counted = "", [], False, False

    def flush():
        nonlocal big, total, cur, frac, words, dec, counted
        v = big + total + cur + (float("0." + frac) if frac else 0)
        if counted and not (v <= 2 and len(words) == 1 and not words[0][0].isdigit()):
            out.append((v, " ".join(words)))
        big = total = cur = 0.0
        frac, words, dec, counted = "", [], False, False

    for raw in toks:
        tok = raw.strip(".,")
        digits = re.fullmatch(r"(\d[\d,]*(?:\.\d+)?)(%|\D*)", tok)
        if digits:
            flush()
            cur, counted = float(digits.group(1).replace(",", "")), True
        elif tok.lower() in _EN_SCALE and counted:
            big += (total + cur) * _EN_SCALE[tok.lower()]
            total = cur = 0
        elif not (w := _word(tok)):
            flush()
            continue
        elif dec and w[0] == "unit" and w[1] < 10:
            frac += str(int(w[1]))
        elif w[0] == "point" and counted:
            dec = True
        elif w[0] == "unit":
            if dec:  # a second number right after a decimal: new number
                flush()
            cur, counted = cur + w[1], True
        elif w[0] == "hundred":
            cur = (cur or 1) * 100
        elif w[0] == "thousand":
            total, cur = total + (cur or 1) * 1000, 0
        elif w[0] == "big":
            big, total, cur = big + ((total + cur) or 1) * w[1], 0, 0
        else:
            continue
        words.append(tok)
        if raw.endswith(","):
            flush()
    flush()
    return out


_NUM_EN = re.compile(r"(\d[\d,]*(?:\.\d+)?)\s*(thousand|lakhs?|million|crores?|billion|trillion)?", re.I)


def fact_numbers(line: str) -> list[float]:
    """Values in a facts.md line, scale words applied (25.9 billion -> 2.59e10)."""
    vals = [float(n.replace(",", "")) * _EN_SCALE.get((s or "").lower(), 1) for n, s in _NUM_EN.findall(line)]
    return vals + [v for v, _ in parse_te(line)]  # "seven times", "half a billion" in the facts too


_PAIR = re.compile(r"(\d[\d,]*(?:\.\d+)?)\s*(thousand|lakhs?|million|crores?|billion|trillion)\b[^()\n]{0,20}"
                   r"\(\s*(?:about\s+|~)?(\d[\d,]*(?:\.\d+)?)\s*(thousand|lakhs?|million|crores?|billion|trillion)\b", re.I)


def inconsistent(line: str) -> list[str]:
    """'X crore (Y billion)' style pairs in one line whose values differ more than 5 %."""
    bad = []
    for a, sa, b, sb in _PAIR.findall(line):
        va = float(a.replace(",", "")) * _EN_SCALE[sa.lower()]
        vb = float(b.replace(",", "")) * _EN_SCALE[sb.lower()]
        if abs(va - vb) > 0.05 * max(va, vb):
            bad.append(f"{a} {sa} = {va:,.0f} but {b} {sb} = {vb:,.0f}")
    return bad


def _close(v: float, pool: list[float]) -> bool:
    return any(abs(v - f) <= 0.02 * max(abs(f), 1) for f in pool)


def check(narration: str, facts: str | None) -> dict:
    """{'errors': [...], 'check': [(value, words, sentence)], 'notes': [...]} - pure, for tests."""
    lines = (facts or "").splitlines()
    errors = [f"{msg}  <- facts.md: {ln.strip()}" for ln in lines for msg in inconsistent(ln)]
    pool = [v for ln in lines for v in fact_numbers(ln)]
    unsourced = [ln for ln in lines if re.search(r"no source|not sourced|unverified", ln, re.I)]
    todo, notes = [], []
    for sent in re.split(r"(?<=[.?!।])\s+|\n", narration):
        for v, words in parse_te(sent):
            if facts is None or not _close(v, pool):
                todo.append((v, words, sent.strip()))
            for ln in unsourced:
                if _close(v, fact_numbers(ln)) and ln not in notes:
                    notes.append(ln)
    return {"errors": errors, "check": todo, "notes": notes}


def report(res: dict, facts_path: Path | None) -> str:
    out = ["# Fact check", "", f"facts.md: {facts_path or 'NOT FOUND (every number is listed under CHECK)'}", ""]
    out += ["## ERROR: facts.md contradicts itself (fix the narration / facts, then write work/fact_check.ok)", ""]
    out += [f"- {e}" for e in res["errors"]] or ["- none"]
    out += ["", "## CHECK: spoken numbers not in facts.md (verify each one)", ""]
    out += [f"- {v:,.10g}  ({w})  in: {s}" for v, w, s in res["check"]] or ["- none"]
    out += ["", "## NOTE: facts.md lines the narration uses that have no source", ""]
    out += [f"- {n.strip()}" for n in res["notes"]] or ["- none"]
    return "\n".join(out) + "\n"


def run(project: Path) -> dict:
    """Stage helper: work/fact_check.md from output/script.txt (or the transcript words) + facts.md."""
    from pipeline.visual import find_facts
    script = project / "output" / "script.txt"
    if script.exists():
        text = script.read_text("utf-8")
    else:
        import json
        words = json.loads((project / "work" / "transcript.json").read_text("utf-8"))["words"]
        text = " ".join(w["text"] for w in words)
    facts_path = find_facts(project)
    res = check(text, facts_path.read_text("utf-8") if facts_path else None)
    (project / "work" / "fact_check.md").write_text(report(res, facts_path), "utf-8")
    res["blocked"] = bool(res["errors"]) and not (project / "work" / "fact_check.ok").exists()
    return res


def gate(project: Path) -> bool:
    """Run + print for `studio run`; False = stop (facts.md contradicts itself, no work/fact_check.ok)."""
    fc = run(project)
    print(f"  fact check: {len(fc['errors'])} error(s), {len(fc['check'])} number(s) to verify -> work/fact_check.md")
    if fc["blocked"]:
        print("  STOP: facts.md contradicts itself (see work/fact_check.md ERROR). Fix the narration or the fact,")
        print("        then create work/fact_check.ok and run again.")
    return not fc["blocked"]
