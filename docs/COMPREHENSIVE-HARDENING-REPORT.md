# Infosec Briefing — Comprehensive Hardening & Architectural Optimization Report

- **Repository**: `yomiplush/2026-world-is-a-fuck-incident`
- **Production**: `https://www.infosec-briefing.net/`
- **Initial Git Revision**: `0ce1fe5f64b22805d4f642800e784595f774e33b` (`main`)
- **Audit Date**: 2026-12-04 (Asia/Tokyo)

---

## 1. Executive Summary

An evidence-driven audit and incremental hardening pass was executed across security controls, ANDE (Adaptive Network Delivery Engine), sectored database delivery, search correctness, accessibility (WCAG 2.2 AA), rendering efficiency, build reproducibility, and CI/CD browser verification. All existing URLs, historical evidence archives, translations, blue HUD, 3D wireframe graphics, and zero-backend Cloudflare Pages compatibility were preserved.

No confirmed P0 or P1 defects remain unresolved within the audited scope.

---

## 2. Confirmed Defects & Implemented Fixes

| ID | Severity | Area | Confirmed Root Cause | Implemented Fix | Modified Files |
|---|---|---|---|---|---|
| H-01 | **P0 / P1** | HTTP Security / Cloudflare Pages | In Cloudflare Pages Advanced Mode (`site/_worker.js`), `_headers` is not automatically applied to `env.ASSETS.fetch(request)` responses; `Strict-Transport-Security` was also missing from `site/_headers`. | Added HSTS (`max-age=31536000; includeSubDomains`) to `site/_headers` and enforced the full security header set (HSTS, CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) plus route-specific `Cache-Control` rules directly inside `site/_worker.js`. | `site/_headers`, `site/_worker.js`, `tests/redirects.test.cjs`, `tests/security_privacy_test.py` |
| H-02 | **P1** | DOM XSS & URL Validation | `site/app.js` used `innerHTML` for `buildSources()`, `renderScene()` points, and `drawerFoot`, without URL scheme validation on `src.url` and without `noreferrer`. Additionally, `safeUrl()` / `safe_url()` in `cockpit.js`, `drawer.js`, `search.js`, and `build-ultra-lite.py` accepted protocol-relative URLs (`//evil.example`) and backslash paths (`/\evil.example`). | Replaced `innerHTML` in `site/app.js` with DOM node construction + a strict allowlist inline renderer (`b`, `strong`, `em`, `code`, `br`, safe `a`), added `rel="noopener noreferrer"`, and hardened URL validators everywhere to reject `//`, `\`, control characters, and unsafe schemes. | `site/app.js`, `src/ui/cockpit.js`, `src/ui/drawer.js`, `site/search.js`, `tools/build-ultra-lite.py`, `tests/security_privacy_test.py` |
| H-03 | **P1** | ANDE Cancellation Propagation | `packages/ande/src/loader.js` unconditionally overwrote `fetchOpts.signal = controller.signal`, discarding caller-provided `AbortSignal`s (such as `sector-loader.js` cancel buttons). | Added `linkExternalSignal()` to compose caller `AbortSignal`s into the internal `AbortController` with guaranteed `removeEventListener` cleanup, added `cancelAll()`, ensured caller/downgrade aborts never penalize network reliability, and added profile-adaptive timeouts. | `packages/ande/src/loader.js`, `packages/ande/src/index.js`, `tests/ande.test.cjs` |
| H-04 | **P1** | ANDE `AUTO` Mode & `LITE` Sector Loading | `site/entry.js` checked only `window.ANDE.getMode()` instead of effective `getProfile()` in `AUTO` mode. Separately, real headless Chromium testing revealed that browsers starting in conservative `LITE` (no Network Information API) had `defaultLoad` (~2.1 KB) and explicit user sector clicks blocked by `budget.js`. | Updated `site/entry.js` to evaluate `getProfile()` in `AUTO` mode with deep-link and `?stay=1` loop guards. Allowed `LITE` explicit user `searchIndex` loads in `budget.js` and classified the tiny `defaultLoad` week sector (`<=8 KiB`) under `essentialScript` in `sector-loader.js` while keeping `ULTRA_LITE` / `Save-Data` at 0 B auto-fetch. | `site/entry.js`, `packages/ande/src/budget.js`, `src/ui/sector-loader.js`, `tests/e2e-smoke.mjs` |
| H-05 | **P1** | Sectored Database Sharding, Multi-Sector CVEs & Release Retention | `2026-W46` (60.8 KiB gz) and `2026-10` (47.9 KiB gz) exceeded the 35 KiB sector budget, while `check-budgets.cjs` only checked `sectors[0]`. `id-map.json` stored only one sector per CVE (dropping secondary sectors for 6 multi-sector CVEs such as `CVE-2026-103406`). Old sector files were deleted immediately on rebuild, risking 404s for cached manifests. | Implemented bilingual-aligned binary-search adaptive sharding (`<=35 KiB` gz target, zero data loss for oversized single records), array-valued multi-sector `id-map.json` (schema v1.1.0), atomic temp+rename writes, 2-generation retention (`release-state.json`), and full-sector budget + SHA-256 integrity checks. | `tools/build-sectors.py`, `tools/check-budgets.cjs`, `tools/validate-schemas.py`, `src/ui/sector-loader.js`, `tests/sector-loader.test.cjs` |
| H-06 | **P1** | Search Completeness & Race Conditions | `cockpit.js` did not clearly distinguish complete-database vs loaded-sector results, had no race-condition sequence guard for async CVE pinpoint lookups, did not load all matching sectors for multi-sector CVEs, and called `decodeURIComponent(location.hash)` without `try/catch`. | Added explicit complete vs partial search status messaging (showing loaded/total sectors and unloaded KB + inline "Search remaining N sectors" CTA), multi-sector CVE loading with monotonic `searchSeq`, deterministic `(date desc, id asc)` sorting, cancellation/error state banners, and safe hash decoding. | `src/ui/cockpit.js`, `src/ui/sector-loader.js`, `tests/e2e-smoke.mjs` |
| H-07 | **P2** | ANDE Accounting, Reservations & Concurrency | `loader.js` used UTF-16 `string.length` and `JSON.stringify(data).length` for accounting, lacked in-flight byte reservations, and had unbounded concurrent requests. | Replaced with `TextEncoder` UTF-8 byte counting on single-read `response.text()` + `JSON.parse()`, added cache-hit exclusion via `PerformanceResourceTiming`, added `budget.reserve()` / `budget.release()`, and added profile-bounded concurrency queues. | `packages/ande/src/budget.js`, `packages/ande/src/loader.js`, `tests/ande.test.cjs` |
| H-08 | **P2** | Accessibility (WCAG 2.2 AA) & Rendering Efficiency | `drawer.js` and `command-palette.js` lacked `Tab`/`Shift+Tab` focus trapping and background `inert`/`aria-hidden` isolation. `mini-3d-widget.js` lacked `IntersectionObserver` offscreen suspension and mixed network/device signals; `xmb-wave.js` reallocated canvas gradients every frame. | Added focus trapping and background `inert` isolation to both dialogs plus arrow-key navigation in Command Palette. Added `IntersectionObserver` offscreen suspension, DPR/FPS device separation, and `destroy()` to `mini-3d-widget.js`, and cached static gradients per resize in `xmb-wave.js`. | `src/ui/drawer.js`, `src/ui/command-palette.js`, `src/ui/mini-3d-widget.js`, `src/ui/xmb-wave.js` |
| H-09 | **P2** | Build System, Secret Scanning & CI Browser Testing | `build-site.py --incremental` relied on `mtime`-only checks. `check-saved-secrets.py` checked only one Google API key regex. `SECURITY.md` was missing. Browser tests were not executed in CI. | Replaced `mtime`-only incremental checks with SHA-256 content-hash tracking (`.build-cache.json`). Expanded `check-saved-secrets.py` to 6 secret classes (distinguishing strict code/credential checks from historical third-party GHSA PoC notices without printing values). Added `SECURITY.md` and real headless Chromium E2E test (`npm run test:browser`) in CI. | `tools/build-site.py`, `.gitignore`, `tools/intel/check-saved-secrets.py`, `tests/saved_secrets_test.py`, `SECURITY.md`, `package.json`, `.github/workflows/ci.yml`, `tests/e2e-smoke.mjs` |

---

## 3. Before / After Measurements

### 3.1 Sectored Database Budgets (All Sectors, Both Languages)

| Metric | Baseline (`0ce1fe5`) | Post-Hardening | Target |
|---|---:|---:|---:|
| Max sector size (`ja`, gzip) | **60,779 B** (`2026-W46` — FAIL) | **35,768 B** (`2026-10-p1` — PASS) | `<= 35,840 B` (35 KiB) |
| Max sector size (`en`, gzip) | **56,628 B** (`2026-W46` — FAIL) | **33,916 B** (`2026-10-p1` — PASS) | `<= 35,840 B` (35 KiB) |
| Sectors validated by `check-budgets.cjs` | 1 (`sectors[0]` only) | **16 / 16** (all `ja` + `en` shards) | All sectors |
| Multi-sector CVE/GHSA entries preserved | 0 (overwritten via `setdefault`) | **6** (array-mapped in `id-map.json`) | 100% preserved |
| Initial `/search` sector requests (Chromium) | 0 (blocked in `LITE`) | **1** (`2026-W49`, 2,103 B gz) | Latest week only |
| `/ultra-lite/` JS requests (Chromium) | 0 | **0** (4,030 B gz HTML) | `0` JS, `<= 5 KiB` |
| `/?lang=en&still=1#1` DOMContentLoaded (local Chromium) | Not measured in CI | **64 ms** (0 errors, `drawErr: null`) | Fast static-first |

### 3.2 Repository Storage Breakdown (Verified Current Values)

| Path | Files | Size (MiB) | Notes |
|---|---:|---:|---|
| `data/` | 3,523 | 691.59 | Immutable historical research captures & registers |
| `data/translations/` | 213 | 135.70 | Cumulative translation snapshots |
| `data/normalized/` | 37 | 0.64 | Lossless deduplicated canonical index + deltas |
| `site/` | 503 | 197.92 | Cloudflare Pages deployment output |
| `site/data/translations/` | 87 | 120.13 | **57 files (120.10 MiB) are exact duplicates of `data/translations/`** |
| `site/data/sectors/` | 20 | 1.44 | 16 adaptive shards + manifests + id-map + release-state |
| `site/assets/` | 12 | 1.10 | Content-hashed bundles + 1 previous generation |

---

## 4. Executed Tests & Actual Results

All verification commands were executed locally after the final code and asset rebuild:

1. **`npm run lint`**: PASS (`{"ok":true,"jsChecked":21,"pyChecked":8}`).
2. **`npm run validate`**: PASS
   - `tools/validate-schemas.py`: 6/6 JSON schemas valid + `site/data/sectors/*` SHA-256 / rawBytes / gzipBytes / cross-language / id-map integrity valid.
   - `tools/build-assets.cjs --check`: PASS (`assets: 10`, `initialRequests: 3`, `initialBytes: 108749`).
   - `tools/check-budgets.cjs`: **24/24** budget gates PASS (including all 16 `ja`/`en` sector shards `<= 35,840 B`).
3. **`node --test tests/*.test.cjs`**: PASS — **92 / 92 tests passed**, 0 failed (456 ms), including new tests in `tests/ande.test.cjs`, `tests/redirects.test.cjs`, and `tests/sector-loader.test.cjs`.
4. **`python3 -m unittest discover -s tests -p "*_test.py"`**: PASS — **77 tests ran** (75 passed, 2 skipped, 0 failed), including expanded `tests/saved_secrets_test.py` and `tests/security_privacy_test.py`.
5. **`npm run test:browser` (`tests/e2e-smoke.mjs` on real headless `/usr/bin/chromium`)**: PASS
   - `/ultra-lite/`: `jsRequests: 0`, `textChars: 1697`, 0 runtime exceptions.
   - `/search`: `initialSectorReqs: 1` (`2026-W49`), explicit partial-search status, `drawerIsolated: true` (`aria-hidden` + `inert` + `Escape` focus restoration), `CVE-2026-103406` multi-sector pinpoint rendered `4` records across shards, 0 runtime exceptions.
   - `/?lang=en&still=1#1`: `booted: true`, `drawErr: null`, `allRelSafe: true`, `dclMs: 64`, 0 runtime exceptions.

---

## 5. Remaining Risks, Evidence Hygiene & Unverified Areas

- **Historical third-party advisory captures (`data/`)**: Running `python3 tools/intel/check-saved-secrets.py --audit-evidence` flags 11 immutable historical GHSA/CVE capture files under `data/2026-*` matching `auth_header_token`, `private_key_pem`, or `aws_access_key` patterns (expected example PoCs in third-party vulnerability advisories). Per non-negotiable rules, these historical evidence files were **not** altered or deleted and no matched strings were printed. Triage is tracked in `docs/HARDENING-BACKLOG.md`.
- **Untested browser engines**: Local automated browser verification ran on headless **Chromium** only. **Firefox**, **Safari (macOS/iOS)**, **Edge**, **Brave**, and real-device mobile Safe-Area / in-app browsers were not executed in this environment and are not claimed as tested.
- **Production deployment headers**: `_worker.js` and `_headers` were verified via unit tests (`tests/redirects.test.cjs`, `tests/security_privacy_test.py`); live production HTTP headers on `https://www.infosec-briefing.net/` must be re-verified after deployment.
- **Deferred architectural proposals**: See `docs/HARDENING-BACKLOG.md` for non-destructive `site/data/translations/` deduplication (120.10 MiB savings), CSP `style-src 'unsafe-inline'` reduction, GitHub Actions SHA pinning, and multi-browser CI matrix.

---

## 6. Deployment Prerequisites

1. Review `git diff` and commit the updated source, `site/assets/*`, `site/data/sectors/*`, and tests.
2. Run `npm run check && npm run test:browser` on the final commit before pushing.
3. After Cloudflare Pages deployment, verify live HTTP response headers on `/`, `/search`, `/assets/*`, `/probe/2k.txt`, and `/data/sectors/week/*` (confirming HSTS, CSP, `X-Frame-Options`, and `Cache-Control`).
