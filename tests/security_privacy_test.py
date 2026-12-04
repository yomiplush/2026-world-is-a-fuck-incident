import importlib.util
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


def load_tool(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "tools" / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class SecurityPrivacyAuditTest(unittest.TestCase):
    def test_untrusted_advisory_xss_and_javascript_urls_are_neutralized(self):
        ultra = load_tool("build-ultra-lite")
        evil_row = {
            "id": 'xss"><script>alert(1)</script>',
            "kind": "delta",
            "certainty": "confirmed-publication",
            "title": '<img src=x onerror=alert(1)> Evil Advisory',
            "body": '<script>steal()</script> body text',
            "action": 'Run <svg onload=alert(1)> patch',
            "time": "2026-12-04",
            "sources": [
                {"name": "<b>Bad</b>", "url": "javascript:alert(1)"},
                {"name": "Good", "url": "https://example.com/advisory"},
            ],
            "vendor_guidance_url": "data:text/html,<script>alert(1)</script>",
        }
        rendered = ultra.render_record_html(evil_row, "en", {})
        self.assertNotIn("<script>", rendered)
        self.assertNotIn("<img", rendered)
        self.assertNotIn("<svg", rendered)
        self.assertIn("&lt;img src=x onerror=alert(1)&gt;", rendered)
        self.assertNotIn("javascript:alert", rendered)
        self.assertNotIn("data:text/html", rendered)
        self.assertIn("https://example.com/advisory", rendered)
        self.assertEqual(ultra.safe_url("//evil.example/phish"), "#")
        self.assertEqual(ultra.safe_url("/\\evil.example/phish"), "#")
        self.assertEqual(ultra.safe_url("/database"), "/database")

    def test_headers_preserve_csp_and_cache_rules(self):
        headers = (SITE / "_headers").read_text()
        self.assertIn("Strict-Transport-Security:", headers)
        self.assertIn("Content-Security-Policy:", headers)
        self.assertIn("script-src 'self'", headers)
        self.assertIn("frame-ancestors 'none'", headers)
        self.assertIn("X-Content-Type-Options: nosniff", headers)
        self.assertIn("X-Frame-Options: DENY", headers)
        self.assertIn("/assets/*", headers)
        self.assertIn("immutable", headers)
        self.assertIn("/assets/manifest.json", headers)
        self.assertIn("/probe/*", headers)
        self.assertIn("no-store", headers)

    def test_probe_payload_is_bounded_and_static(self):
        probe = SITE / "probe/2k.txt"
        self.assertTrue(probe.exists())
        size = probe.stat().st_size
        self.assertGreaterEqual(size, 1024)
        self.assertLessEqual(size, 4096)

    def test_ande_contains_no_third_party_endpoints_or_innerhtml(self):
        for p in sorted((ROOT / "packages/ande/src").glob("*.js")) + [SITE / "ande-ui.js", SITE / "search.js"]:
            src = p.read_text()
            self.assertNotRegex(src, r"https?://(?!www\.infosec-briefing\.net)[a-zA-Z0-9.-]+", f"Unexpected external URL in {p}")
            self.assertNotIn(".innerHTML", src, f"innerHTML disallowed in {p}")


if __name__ == "__main__":
    unittest.main()
