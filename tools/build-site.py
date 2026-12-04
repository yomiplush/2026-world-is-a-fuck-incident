#!/usr/bin/env python3
"""Rebuild reading pages, ultra-lite delivery, search indexes, normalized data, and assets.
Supports --incremental to skip unchanged historical review HTML regeneration.
"""
from pathlib import Path
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
INCREMENTAL = "--incremental" in sys.argv[1:]


def run(name, *args):
    subprocess.run([sys.executable, str(ROOT / "tools" / name), *args], cwd=ROOT, check=True)


def needs_review_rebuild(register_path: Path, report_path: str) -> bool:
    if not INCREMENTAL:
        return True
    target = ROOT / "site" / report_path
    if not target.exists():
        return True
    t_mtime = target.stat().st_mtime
    deps = [
        register_path,
        ROOT / "tools/build-review.py",
        ROOT / "tools/build-daily.py",
        ROOT / "tools/advisory_details.py",
    ]
    return any(d.exists() and d.stat().st_mtime > t_mtime for d in deps)


run("prune-site-locales.py")
run("build-daily.py")
run("build-noon.py")
for p in sorted((ROOT / "data").glob("*/incident-register.json")):
    if p.parent.name.endswith("-vendors"):
        continue
    rec = json.loads(p.read_text())
    rep = rec.get("report")
    if rep and needs_review_rebuild(p, rep["path"]):
        run("build-review.py", str(p.relative_to(ROOT)))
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
