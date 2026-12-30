"""Download a kernel's output files, 4 at a time, each with a short timeout and its own retries (runs in kaggle/.venv).
The Kaggle CLI fetches one by one and starts over after every dropped connection; on 25 Dec it never got past 58 of 103 images.
  kaggle\\.venv\\Scripts\\python.exe kaggle\\fetch_output.py <owner/kernel> <folder>"""
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
os.environ["KAGGLE_API_TOKEN"] = (HERE / "access_token").read_text("utf-8").strip()

import requests  # noqa: E402
from kaggle.api.kaggle_api_extended import ApiListKernelSessionOutputRequest, KaggleApi  # noqa: E402


def listing(api, kernel: str) -> dict:
    owner, slug = kernel.split("/")
    files, token = {}, None
    with api.build_kaggle_client() as k:
        while True:
            r = ApiListKernelSessionOutputRequest()
            r.user_name, r.kernel_slug = owner, slug
            api._set_paging(r, 100, token)
            a = k.kernels.kernels_api_client.list_kernel_session_output(r)
            files |= {f.file_name: f.url for f in a.files or []}
            token = a.next_page_token
            if not token:
                return files


def fetch(name: str, url: str, root: Path) -> bool:
    root = Path(os.path.abspath(root))  # not resolve(): it reads the disk, and a folder made by another thread meanwhile changes the answer
    dst = Path(os.path.abspath(root / name))
    if root not in dst.parents:
        raise ValueError(f"unsafe name {name!r}")
    if dst.exists():
        return True
    dst.parent.mkdir(parents=True, exist_ok=True)
    part = dst.with_name(dst.name + ".part")
    try:
        with requests.get(url, stream=True, timeout=(15, 30)) as r:
            r.raise_for_status()
            with part.open("wb") as f:
                for c in r.iter_content(1 << 16):
                    f.write(c)
            want = int(r.headers.get("Content-Length") or 0)
        if want and part.stat().st_size != want and not r.headers.get("Content-Encoding"):
            return False
        part.replace(dst)
        return True
    except requests.RequestException:
        return False


def main() -> int:
    kernel, root = sys.argv[1], Path(sys.argv[2])
    api = KaggleApi()
    api.authenticate()
    for i in range(12):
        try:
            files = listing(api, kernel)  # fresh signed links every round
            with ThreadPoolExecutor(4) as pool:
                ok = list(pool.map(lambda x: fetch(*x, root), files.items()))
            print(f"round {i + 1}: {sum(ok)} / {len(files)} files", flush=True)
            if all(ok):
                return 0
        except requests.RequestException as e:
            print(f"round {i + 1}: {type(e).__name__}", flush=True)
        time.sleep(min(60, 10 * (i + 1)))
    return 1


if __name__ == "__main__":
    sys.exit(main())
