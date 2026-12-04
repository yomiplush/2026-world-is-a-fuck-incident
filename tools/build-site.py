#!/usr/bin/env python3
"""Rebuild reading pages, ultra-lite delivery, search indexes, normalized data, and assets.
Supports --incremental using SHA-256 content-hash dependency tracking (never mtime-only)
to skip unchanged historical review HTML regeneration reliably across git checkouts and CI.
"""
from pathlib import Path
import hashlib
import json
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
INCREMENTAL = "--incremental" in sys.argv[1:]
CACHE_PATH = ROOT / ".build-cache.json"


def run(name, *args):
    subprocess.run([sys.executable, str(ROOT / "tools" / name), *args], cwd=ROOT, check=True)


def hash_files(paths) -> str:
    h = hashlib.sha256()
    for p in paths:
        h.update(str(p.relative_to(ROOT)).encode("utf-8"))
        h.update(b"\0")
        if p.exists():
            h.update(p.read_bytes())
        h.update(b"\0")
    return h.hexdigest()


def load_cache() -> dict:
    if CACHE_PATH.exists():
        try:
            return json.loads(CACHE_PATH.read_text())
        except (ValueError, OSError):
            return {}
    return {}


def save_cache(cache: dict):
    tmp = CACHE_PATH.with_name(CACHE_PATH.name + ".tmp")
    tmp.write_text(json.dumps(cache, indent=2, sort_keys=True) + "\n")
    os.replace(tmp, CACHE_PATH)


def review_dep_hash(register_path: Path) -> str:
    deps = [
        register_path,
        ROOT / "tools/build-review.py",
        ROOT / "tools/build-daily.py",
        ROOT / "tools/advisory_details.py",
    ]
    return hash_files(deps)


def main():
    cache = load_cache()
    review_hashes = cache.setdefault("reviews", {})

    run("prune-site-locales.py")
    run("build-daily.py")
    run("build-noon.py")
    for p in sorted((ROOT / "data").glob("*/incident-register.json")):
        if p.parent.name.endswith("-vendors"):
            continue
        rec = json.loads(p.read_text())
        rep = rec.get("report")
        if not rep:
            continue
        rel_report = rep["path"]
        target = ROOT / "site" / rel_report
        dep_hash = review_dep_hash(p)
        if not INCREMENTAL or not target.exists() or review_hashes.get(rel_report) != dep_hash:
            run("build-review.py", str(p.relative_to(ROOT)))
            review_hashes[rel_report] = dep_hash
    run("build-tailworm.py")
    run("build-languages.py")
    run("build-topics.py")
    run("article_languages.py")
    run("build-ultra-lite.py")
    run("build-sectors.py")
    run("build-search-index.py")
    run("normalize-data.py")
    run("publish-site.py")
    subprocess.run(["node", str(ROOT / "tools/build-assets.cjs")], cwd=ROOT, check=True)
    subprocess.run(["node", str(ROOT / "tests/motion-freshness.test.cjs")], cwd=ROOT, check=True)
    save_cache(cache)


if __name__ == "__main__":
    main()
