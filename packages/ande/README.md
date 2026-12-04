# ANDE — Adaptive Network Delivery Engine

Dependency-free, privacy-preserving, static-first adaptive network delivery engine for web applications serving connections from 28.8 Kbps dial-up to fiber.

## Features

- **5 delivery profiles**: `ULTRA_LITE`, `LITE`, `STANDARD`, `ENHANCED`, `FULL` (plus `AUTO` mode).
- **Zero telemetry / zero third-party calls**: All passive measurements and optional micro-probes stay strictly same-origin with no identifiers or tracking parameters.
- **Browser-agnostic feature detection**: Combines `navigator.connection` (when present), `Save-Data`, `PerformanceResourceTiming` (excluding cache hits), request timeouts/failure rates, and online/offline events. Never assumes missing API support means a fast connection.
- **Deterministic state machine**: EMA smoothing, hysteresis, fast downgrade on failures, conservative upgrades with cooldowns, transition locking, and reload-loop prevention.
- **Explicit byte budgets & central asset loader**: Tracks compressed and uncompressed bytes separately, blocks unauthorized assets in `ULTRA_LITE`, and aborts nonessential in-flight requests on downgrade.
- **Privacy-respecting preferences**: Supports `?mode=` URL overrides and optional persistence gated behind host privacy consent.

## Profiles & Default Heuristic Thresholds

| Profile | Heuristic Bandwidth | Initial Payload Budget (gzip / raw) | Delivery Scope |
|---|---|---|---|
| `ULTRA_LITE` | < 128 Kbps | 5 KB / 16 KB | Text-first semantic HTML, zero optional assets |
| `LITE` | 128–512 Kbps | 20 KB / 64 KB | Minimal HTML + essential CSS |
| `STANDARD` | 512 Kbps–5 Mbps | 100 KB / 320 KB | Search, filters, lightweight interactive UI |
| `ENHANCED` | 5–20 Mbps | 300 KB / 900 KB | Optional lightweight visualizations |
| `FULL` | > 20 Mbps | Demand-driven | Full optional 3D & media experience (still opt-in) |

These thresholds are configurable heuristics, not guarantees of physical connection hardware.

## License

MIT
