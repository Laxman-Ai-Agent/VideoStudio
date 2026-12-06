"""Per-video looks for charts, numbers and maps (templates/viz_lib, WKViz): each new video gets looks the
previous videos did not use, so graphs and maps never look the same twice in a row (user 2026-12-06).
Stored in the theme as motion.viz = {"bars": ..., "number": ..., "map": ...}; scene code reads it."""
import hashlib

LOOKS = {  # keep in sync with templates/viz_lib/viz.js LOOKS (test_viz checks)
    "bars": ["columns", "rows", "lollipop", "blocks", "outline", "glass"],
    "number": ["count", "ring", "ticker", "meter", "dots", "dial"],
    "map": ["dark", "atlas", "neon", "blueprint", "halftone", "lift"],
}
LOOKBACK = 4  # earlier videos whose looks are avoided


def pick(name: str, earlier: list[dict]) -> dict:
    """earlier = motion dicts of previous videos, newest first. Least recently used look per kind;
    ties broken by the project name, so the pick is stable for one project."""
    out = {}
    for kind, looks in LOOKS.items():
        used = [m.get("viz", {}).get(kind) for m in earlier[:LOOKBACK]]
        age = {lk: (used.index(lk) if lk in used else len(used) + 1) for lk in looks}  # bigger = longer ago
        seed = int(hashlib.sha256(f"{name}:{kind}".encode()).hexdigest(), 16)
        out[kind] = max(looks, key=lambda lk: (age[lk], (seed + looks.index(lk) * 7919) % 997))
    return out
