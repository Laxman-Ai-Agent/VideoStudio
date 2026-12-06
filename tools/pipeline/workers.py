"""How many scenes render in parallel: free RAM decides (split out of render.py, 450-line rule)."""

GB_PER_WORKER = 0.6    # one HyperFrames render (node + Chrome), ~0.5 GB seen
RAM_HEADROOM_GB = 1.0  # left for Windows and the open apps


def free_ram_gb() -> float:
    """Free physical RAM in GB (Windows GlobalMemoryStatusEx); inf when it cannot be read."""
    import ctypes

    class MS(ctypes.Structure):
        _fields_ = [("len", ctypes.c_ulong), ("load", ctypes.c_ulong)] +                    [(n, ctypes.c_ulonglong) for n in ("tot", "avail", "tpf", "apf", "tv", "av", "aev")]
    try:
        m = MS(len=ctypes.sizeof(MS))
        return m.avail / 2**30 if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)) else float("inf")
    except Exception:  # noqa: BLE001 - not Windows: keep the requested worker count
        return float("inf")


def safe_workers(requested: int, free_gb: float) -> int:
    """Parallel renders that fit in free RAM (never below 1), so low memory slows a run instead of killing it."""
    if free_gb == float("inf"):
        return max(1, requested)
    return max(1, min(requested, int((free_gb - RAM_HEADROOM_GB) / GB_PER_WORKER)))
