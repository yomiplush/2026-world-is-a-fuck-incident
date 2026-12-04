# Infosec Briefing 2.0 Architecture

## 1. Static-First Progressive Delivery

Infosec Briefing 2.0 delivers identical cybersecurity facts, CVE/GHSA identifiers, exploitation status, mitigations, and primary sources across five network profiles without requiring a runtime backend:

| Route | Target Profile | Initial Payload (gzip) | JavaScript |
|---|---|---|---|
| `/text/latest.txt`, `/text/latest.en.txt` | Text / curl / 9.6–28.8 Kbps | ~2 KB | None |
| `/ultra-lite/`, `/ultra-lite/en/` | `ULTRA_LITE` (<128 Kbps) | ~3.3 KB | None |
| `/ultra-lite/database/` (paginated) | `ULTRA_LITE` (<128 Kbps) | ~4.7 KB/page | None |
| `/lite/`, `/lite/en/` | `LITE` (128–512 Kbps) | ~4.8 KB | None |
| `/search`, `/search.en` | `STANDARD` (0.5–5 Mbps) | ~3 KB HTML + <100 KB index | Progressive, ANDE-gated |
| `/` (3D Briefing) | `ENHANCED` / `FULL` (>5 Mbps) | ~90 KB shell + opt-in motion | Opt-in 3D & opt-in audio |

## 2. ANDE (Adaptive Network Delivery Engine)

Located in `packages/ande/src/` (MIT-licensed, zero dependencies):
- `profiles.js`: Heuristic thresholds, profile capabilities, compressed/uncompressed byte budgets.
- `detector.js`: Feature-detected `navigator.connection`, `Save-Data`, `PerformanceResourceTiming` (filtering cache hits & SW hits), failure/timeout rates, online/offline events. Separates network classification from device capability.
- `probe.js`: Optional same-origin 2 KB static micro-probe (`/probe/2k.txt`) with strict timeout, cooldown, Save-Data/manual-mode skips, and confidence cap (`STANDARD` max).
- `state-machine.js`: Conservative initial state (`LITE` or `ULTRA_LITE`), EMA smoothing, hysteresis, fast failure downgrade, cooldown-gated upgrade, transition locking.
- `budget.js` & `loader.js`: Centralized optional asset gating and automatic `AbortController` cancellation of nonessential in-flight requests on downgrade.
- `preferences.js`: `?mode=` URL overrides, Save-Data conflict detection, privacy-consent-gated `localStorage` persistence (`window.PRIVACY.getChoice() === true`).

## 3. Data Normalization & Schema Validation

Original cumulative `data/<snapshot>/incident-register.json` files remain untouched as immutable historical evidence. `tools/normalize-data.py` generates `data/normalized/`:
- `manifest.json` (schema v2.0.0) with SHA-256 hashes of every source register and lossless verification flag.
- `canonical-index.json` deduplicating canonical incidents across snapshots.
- `deltas/<snapshot>.json` containing only actual daily delta & reference-only changes.
- `schemas/*.schema.json` validated offline by `tools/validate-schemas.py`.
