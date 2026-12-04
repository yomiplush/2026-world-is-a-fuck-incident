import gzip
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


class UltraLiteDeliveryTest(unittest.TestCase):
    def test_ultra_lite_pages_exist_and_meet_zero_asset_constraints(self):
        required = [
            SITE / "ultra-lite/index.html",
            SITE / "ultra-lite/en/index.html",
            SITE / "ultra-lite/database/index.html",
            SITE / "ultra-lite/database/en/index.html",
            SITE / "ultra-lite/archive/index.html",
            SITE / "ultra-lite/archive/en/index.html",
            SITE / "lite/index.html",
            SITE / "lite/en/index.html",
        ]
        for path in required:
            self.assertTrue(path.exists(), f"Missing {path}")
            html = path.read_text()
            self.assertNotRegex(html, r"<script(?![^>]*application/ld\+json)", f"Executable script in {path}")
            self.assertNotRegex(html, r'<link[^>]+rel="stylesheet"', f"External stylesheet in {path}")
            self.assertNotRegex(html, r"<img\b|<audio\b|<video\b|<canvas\b", f"Forbidden media tag in {path}")
            self.assertIn("<main id=\"main\">", html)

    def test_ultra_lite_home_within_budget(self):
        for rel in ("ultra-lite/index.html", "ultra-lite/en/index.html"):
            raw = (SITE / rel).read_bytes()
            gz = gzip.compress(raw, 9)
            self.assertLessEqual(len(gz), 5 * 1024, f"{rel} gzip {len(gz)} exceeds 5KB budget")

    def test_lite_home_within_budget(self):
        for rel in ("lite/index.html", "lite/en/index.html"):
            raw = (SITE / rel).read_bytes()
            gz = gzip.compress(raw, 9)
            self.assertLessEqual(len(gz), 20 * 1024, f"{rel} gzip {len(gz)} exceeds 20KB budget")

    def test_paginated_database_covers_all_records_without_loss(self):
        latest = json.loads((ROOT / "data/latest.json").read_text())
        reg = json.loads((ROOT / "data" / latest["incident_register"]).read_text())
        expected_ids = {r["id"] for r in reg["records"]}

        for subdir in ("ultra-lite/database", "ultra-lite/database/en"):
            found_ids = set()
            for page in sorted((SITE / subdir).glob("*.html")):
                found_ids.update(re.findall(r'<article id="([^"]+)"', page.read_text()))
            self.assertEqual(found_ids, expected_ids, f"Record mismatch in {subdir}")

    def test_plain_text_briefings_contain_latest_cutoff_and_ids(self):
        latest = json.loads((ROOT / "data/latest.json").read_text())
        reg = json.loads((ROOT / "data" / latest["incident_register"]).read_text())
        for rel in ("text/latest.txt", "text/latest.en.txt"):
            p = SITE / rel
            self.assertTrue(p.exists(), f"Missing {rel}")
            text = p.read_text()
            self.assertIn(latest["cutoff"], text)
            for cid in reg.get("kev", {}).get("added_ids", []):
                self.assertIn(cid, text)


if __name__ == "__main__":
    unittest.main()
