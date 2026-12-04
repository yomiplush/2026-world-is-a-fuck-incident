# Infosec Briefing 2.0 Operational Runbook

## Daily Research Publication

1. Add the new verified `data/<YYYY-MM-DD-HHMM>/incident-register.json` and update `data/latest.json` using existing daily collection workflows.
2. Rebuild site artifacts:
   - Incremental (fast): `npm run build:incremental`
   - Full deterministic: `npm run build`
3. Run quality gates: `npm run check`
4. Review laboratory payload metrics: `npm run benchmark`
5. Verify locally (`npm run dev`) before any production deploy.

## Rollback Procedure

All Infosec Briefing 2.0 changes are isolated in reversible commits and leave all historical `data/*/incident-register.json` evidence untouched:
1. Identify the last known-good commit: `git log --oneline -n 10`
2. Revert a single phase cleanly: `git revert <commit-sha>` (never rewrite Git history).
3. Rebuild and verify: `npm run build && npm run check`
4. For Cloudflare Pages production rollback, promote the previous verified deployment in the Cloudflare Pages dashboard.
