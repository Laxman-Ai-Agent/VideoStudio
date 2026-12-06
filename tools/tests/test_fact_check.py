"""Fact check: Telugu number words, facts.md self-contradictions, fuzzy facts.md lookup (no real script repo)."""
from pipeline import visual
from pipeline.fact_check import check, inconsistent, parse_te, run


def vals(text):
    return [v for v, _ in parse_te(text)]


def test_telugu_numbers_indian_grouping_and_endings():
    assert vals("పంతొమ్మిది వందల డెబ్బై ఏడులో Voyager") == [1977]
    assert vals("ఇరవై ఐదు వేల తొమ్మిది వందల కోట్ల కిలోమీటర్ల") == [25900 * 10**7]
    assert vals("రెండు వేల పన్నెండు ఆగస్టు ఇరవై ఐదున") == [2012, 25]
    assert vals("నూట డెబ్బై ఐదు ఏళ్లకు") == [175]
    assert vals("ఒక కోటి ఇరవై లక్షల") == [12_000_000]
    assert vals("రెండు పాయింట్ ఐదు శాతం") == [2.5]


def test_digits_english_scale_commas_and_noise():
    assert vals("roughly 17 billion dollars, 1.4 trillion") == [17e9, 1.4e12]
    assert vals("పదిహేడు billion") == [17e9]
    assert vals("ఇరవై, ముప్పై నిమిషాలకే") == [20, 30]  # bug: was read as 50
    assert vals("వందల కొద్దీ వెంట్రుకలు") == []  # "hundreds of", no count
    assert vals("Velcro రెండు ముక్కలు, ఒక రోజు") == []  # lone small words are not claims


def test_english_number_words():
    assert vals("revenue roughly seven times, half billion dollars") == [7, 0.5e9]
    assert vals("two hundred million users") == [200e6]
    assert vals("Voyager One, Voyager Two") == []  # names, not claims
    assert check("seven times.", "- revenue grew seven times")["check"] == []


def test_voyager_facts_contradiction_is_an_error():
    line = "- Voyager 1 is now about 25,900 crore km (25.9 billion km) away"
    assert inconsistent(line) and not inconsistent("- about 2,590 crore km (25.9 billion km)")
    res = check("ఇరవై ఐదు వేల తొమ్మిది వందల కోట్ల కిలోమీటర్ల దూరంలో.", line + "\n- Distance - no source named. 25,900 crore")
    assert len(res["errors"]) == 1 and res["check"] == [] and len(res["notes"]) == 1


def test_numbers_missing_from_facts_are_listed():
    res = check("నూట యాభై మందికి. పదిహేడు కిలోమీటర్ల వేగం.", "- speed about 17 km per second")
    assert [v for v, _, _ in res["check"]] == [150]
    assert len(check("నూట యాభై.", None)["check"]) == 1  # no facts.md: everything to verify


def test_fuzzy_facts_same_channel_rare_words(tmp_path):
    root = tmp_path / "repo"
    for d in ("dark-world/scripts/011_nov_22_Voyager_1_and_2", "dark-world/scripts/012_nov_22_Rogue_Planets_Life",
              "health-decode/scripts/026_dec_03_Vitamin_D_Deficiency", "health-decode/scripts/027_dec_03_Vitamin_B12",
              "health-decode/scripts/030_dec_03_Uric_Acid_Gout"):
        (root / d).mkdir(parents=True)
        (root / d / "facts.md").write_text("x", "utf-8")
    proj = tmp_path / "projects"
    hit = lambda chan, name: (visual.find_facts(proj / chan / name, root) or root).parent.name  # noqa: E731
    assert hit("The Dark World", "11__28-NOV-2026__Voyager_Journey") == "011_nov_22_Voyager_1_and_2"
    assert hit("Healthdecode", "25__03-DEC-2026__Vitamin_D") == "026_dec_03_Vitamin_D_Deficiency"
    assert hit("Healthdecode", "08__18-NOV-2026__Acidity_GERD") == root.parent.name  # prefix alone: no match


def test_run_blocks_on_error_until_ok_file(tmp_path, monkeypatch):
    p = tmp_path / "11__X__Voyager"
    (p / "output").mkdir(parents=True)
    (p / "work").mkdir()
    (p / "output" / "script.txt").write_text("ఇరవై ఐదు వేల తొమ్మిది వందల కోట్ల.", "utf-8")
    facts = tmp_path / "facts.md"
    facts.write_text("- 25,900 crore km (25.9 billion km)", "utf-8")
    monkeypatch.setattr(visual, "find_facts", lambda project: facts)
    assert run(p)["blocked"] and "ERROR" in (p / "work" / "fact_check.md").read_text("utf-8")
    (p / "work" / "fact_check.ok").write_text("checked", "utf-8")
    assert not run(p)["blocked"]
