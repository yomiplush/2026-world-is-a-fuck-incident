# Infosec Briefing — Hardening Backlog & Deferred Architectural Proposals

Items below are actionable follow-ups identified during the 2026-12-04 hardening audit that were deferred to avoid destructive changes, unverified assumptions, or out-of-scope infrastructure shifts.

---

## P1 / High-Priority Operational Follow-Ups

1. **Pin GitHub Actions to Verified Commit SHAs (`.github/workflows/ci.yml`)**
   - Current workflow references mutable major tags (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/setup-python@v5`).
   - Resolve and pin each action to its verified immutable 40-character commit SHA with a version comment (e.g., `actions/checkout@<sha> # v4.x.x`), and add an SBOM generation step (`npm sbom --sbom-format cyclonedx`).

2. **Triage 11 Historical Advisory Capture Notices (`data/2026-*`)**
   - Run `python3 tools/intel/check-saved-secrets.py --audit-evidence` locally (never print matched values).
   - Confirm each match in the 11 historical GHSA/CVE capture files is an illustrative third-party advisory PoC string rather than a live collector credential; document disposition in an evidence-audit log without deleting historical records.

3. **Post-Deployment Production Header Verification**
   - After deploying updated `site/_worker.js` and `site/_headers` to Cloudflare Pages, verify with `curl -sI` that `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and route-specific `Cache-Control` headers are served on `https://www.infosec-briefing.net/`.

---

## P2 / Architectural & Storage Proposals

4. **Non-Destructive Deduplication of `site/data/translations/` (120.10 MiB Footprint)**
   - Audit confirmed `site/data/translations/` holds 87 files (120.13 MiB), of which 57 files (120.10 MiB) are exact duplicates of `data/translations/`.
   - **Proposal**: Keep `data/translations/` as the canonical archive; serve only active/referenced translation manifests or delta-encoded packs in `site/data/translations/` (or verify whether any public URL / external consumer fetches historical `site/data/translations/<old-snapshot>/*.json` directly before pruning deploy output). Do **not** rewrite Git history.

5. **Static-First `/` Entry Payload Reduction (`ENHANCED` / `STANDARD` Budgets)**
   - Current `/` initial shell is 3 requests (~108.7 KB raw, ~29 KB gz across `shell.css` + `platform.js` + `boot.js`), which is well within `STANDARD` (100 KiB gz), while `ULTRA_LITE` auto-routes to `/ultra-lite/` (4.0 KiB gz, 0 JS).
   - **Proposal**: Split `xmb-wave.js` and `audio.js` out of `boot.js` into lazy ANDE-gated chunks so constrained first visits to `/` only download the minimal ANDE bootstrap + lock UI before deciding whether to fetch wave/audio/motion bundles.

6. **CSP `style-src 'unsafe-inline'` Reduction**
   - Audit remaining inline `<style>` tags in generated static pages (`ultra-lite/`, `lite/`, reading reports) and evaluate moving shared styles to external content-hashed stylesheets or CSP hashes where compatible with Cloudflare Pages static delivery.

7. **Cross-Browser & Real-Device Verification Matrix**
   - Extend CI or release QA to run `tests/e2e-smoke.mjs` and existing `tests/*.mjs` suites against Firefox, WebKit/Safari, iOS Safari, Android Chrome, 200%/400% zoom, and throttled 28.8 Kbps / 56 Kbps / high-RTT satellite network profiles.

8. **Data Quality & Bilingual Consistency Automation**
   - Add an automated test in `tests/` verifying that every record in `data/latest.json`'s register has complete Japanese/English translation coverage (flagging fallback-to-Japanese records explicitly), valid CVE/GHSA syntax, and consistent `cutoff` / `publication` / `observation` timestamps.

---

## P3 / Optional Optimizations

9. **Monolithic Legacy Route Modernization (`/database`, `update-*.html`)**
   - `/database.html` (262 KiB gz, 34,378 DOM nodes) and `update-20261204-1830.html` (293 KiB gz, 33,934 DOM nodes) remain intact for backward compatibility and no-JS full-text SEO indexing.
   - Consider adding a lightweight paginated entry header linking constrained visitors directly to `/search` (sectored) and `/ultra-lite/database/` (5.3 KiB gz/page).

10. **Collector SSRF & Bounded Download Hardening (`tools/intel/*.py`)**
    - Centralize URL fetching in `tools/intel/` with explicit `https://` allowlisting, private/link-local IP rejection, max response size caps, and bounded gzip decompression guards to prevent decompression bombs during future intelligence captures.
