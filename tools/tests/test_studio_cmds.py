"""studio.cmd assets on a project that has no visual-assets.json yet (was a NameError: project_key not imported)."""
import studio_cmds


def test_assets_without_visual_assets_says_run_first(tmp_path, capsys):
    p = tmp_path / "07__01-JAN-2027__Demo"
    (p / "work").mkdir(parents=True)
    assert studio_cmds.assets_command(p) == studio_cmds.NEEDS_USER
    assert "no visual-assets.json yet: run `studio.cmd run" in capsys.readouterr().out
