#!/usr/bin/env python3
"""Measure laboratory static payload, DOM complexity, and data deduplication metrics."""
import gzip
import json
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


class DomCounter(HTMLParser):
    def __init__(self):
        super().__init__()
        self.nodes = 0
        self.scripts = 0
        self.styles = 0
        self.images = 0

    def handle_starttag(self, tag, attrs):
        self.nodes += 1
        a = dict(attrs)
        if tag == "script" and a.get("src"):
            self.scripts += 1
        elif tag == "link" and a.get("rel") == "stylesheet":
            self.styles += 1
        elif tag == "img":
            self.images += 1


def measure_file(rel):
    p = ROOT / rel
    if not p.exists():
        return None
    raw = p.read_bytes()
    gz = gzip.compress(raw, 9)
    entry = {"path": rel, "rawBytes": len(raw), "gzipBytes": len(gz)}
    if p.suffix == ".html":
        c = DomCounter()
        c.feed(raw.decode("utf-8", errors="replace"))
        entry.update({"domTags": c.nodes, "externalScripts": c.scripts, "externalStyles": c.styles, "images": c.images})
    return entry


def main():
    routes = [
        "site/ultra-lite/index.html",
        "site/ultra-lite/en/index.html",
        "site/ultra-lite/database/index.html",
        "site/ultra-lite/archive/index.html",
        "site/lite/index.html",
        "site/text/latest.txt",
        "site/text/latest.en.txt",
        "site/search.html",
        "site/search.en.html",
        "site/data/search-index.json",
        "site/data/search-index.en.json",
        "site/index.html",
        "site/ande.js",
        "site/database.html",
        "site/update-20261204-1830.html",
    ]
    manifest = json.loads((SITE / "assets/manifest.json").read_text()) if (SITE / "assets/manifest.json").exists() else {}
    norm = json.loads((ROOT / "data/normalized/manifest.json").read_text()) if (ROOT / "data/normalized/manifest.json").exists() else {}
    report = {
        "measurementType": "laboratory-static",
        "routes": [m for r in routes if (m := measure_file(r))],
        "assets": {
            k: measure_file("site/" + v)
            for k, v in (manifest.get("current") or {}).items()
            if k in ("platform", "boot", "css", "ande", "motion")
        },
        "normalization": {
            "snapshotCount": norm.get("snapshotCount"),
            "canonicalIncidentCount": norm.get("canonicalIncidentCount"),
            "cumulativeBytes": norm.get("cumulativeBytes"),
            "normalizedDeltaBytes": norm.get("normalizedDeltaBytes"),
            "losslessVerified": norm.get("losslessVerified"),
        },
    }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
