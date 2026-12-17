r"""Set the UPLOAD cell (column H) of a script-sheet row, once its video exists.

    tools\.venv\Scripts\python.exe tools\sheet_status.py Zumba-Fitness 009 "VIDEO GENERATED"
    tools\.venv\Scripts\python.exe tools\sheet_status.py Zumba-Fitness 009            (reads it)

The sheet sync (pipeline/script_sheet.py) fills J..R but never touches H: the status is the user's own
tracking, and their sheet watcher groups the rows by it (STATUS_ORDER) and, with LV Title filled, renames
the project folder. So this writes one cell, only when asked, and refuses while a script run holds the row
(RUN cell in BUSY) because those runs address rows by number.
"""
import sys

from pipeline.script_sheet import API, BUSY, STATUS_ORDER
from pipeline.upload_sheet import _ok, _session

COL = "H"


def row_of(rows: list[list[str]], number: str) -> int:
    """1-based sheet row whose topic in column A starts with '<number>_'."""
    for i, r in enumerate(rows, 1):
        if r and r[0].strip().startswith(number + "_"):
            return i
    raise SystemExit(f"no row starts with {number}_")


def main(argv: list[str]) -> int:
    if not 2 <= len(argv) <= 3:
        raise SystemExit(__doc__)
    tab, number, status = argv[0], argv[1], (argv[2] if len(argv) > 2 else None)
    if status and status not in STATUS_ORDER:
        raise SystemExit(f"status must be one of {STATUS_ORDER}")
    s = _session()
    rows = _ok(s.get(f"{API}/{tab}!A1:H200")).json().get("values", [])
    n = row_of(rows, number)
    row = rows[n - 1]
    cell = lambda i: row[i].strip() if len(row) > i else ""  # noqa: E731
    if status is None:
        print(f"{tab} row {n}: {cell(0)[:40]} RUN={cell(4)} UPLOAD={cell(7) or '(empty)'}")
        return 0
    if cell(4) in BUSY:
        raise SystemExit(f"row {n} is busy (RUN={cell(4)}): a script run addresses rows by number, not now")
    if cell(7) == status:
        print(f"{tab} row {n}: already {status}")
        return 0
    _ok(s.put(f"{API}/{tab}!{COL}{n}?valueInputOption=USER_ENTERED", json={"values": [[status]]}))
    print(f"{tab} row {n} ({cell(0)[:40]}): UPLOAD {cell(7) or '(empty)'} -> {status}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
