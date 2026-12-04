# Security Policy

## Scope

Infosec Briefing (`https://www.infosec-briefing.net/`) is a static-first cybersecurity briefing and vulnerability research archive hosted on Cloudflare Pages with zero mandatory backend dependencies.

In-scope targets:

- Client-side JavaScript in `packages/ande/`, `src/ui/`, and `site/`
- Static site generators and build/validation scripts in `tools/`
- Cloudflare Pages routing and header enforcement (`site/_worker.js`, `site/_headers`)
- Content-security, XSS, URL validation, and build-pipeline integrity issues

Out-of-scope:

- Third-party advisories or external primary-source websites linked from research records
- Intrusive, destructive, or automated high-volume scanning against production infrastructure

## Reporting a Vulnerability

Please report suspected security vulnerabilities responsibly via GitHub Security Advisories on the repository:

- https://github.com/yomiplush/2026-world-is-a-fuck-incident/security/advisories/new

Include:

- Affected file path, URL, or build script
- Minimal reproduction steps (prefer local reproduction against `npm run dev`)
- Impact assessment and suggested remediation if available

Do **not** include live credentials, private tokens, or personal data in public issues or pull requests.

## Security Controls

- Strict `Content-Security-Policy` (`script-src 'self'`, `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'none'`)
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` enforced in both `site/_headers` and `site/_worker.js`
- Untrusted advisory text rendered with `textContent` / contextual HTML escaping and centralized URL scheme validation
- Offline secret scanning across tracked files and compressed captures (`tools/intel/check-saved-secrets.py`)
