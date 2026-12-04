#!/usr/bin/env python3
"""Offline secret scanner for tracked files, including gzip captures; never prints secret values."""
import gzip
import re
import subprocess
import sys
from pathlib import Path

PATTERN = re.compile(rb'AIza[0-9A-Za-z_-]{35}')

# High-confidence collector/runtime credential patterns enforced across ALL tracked files (including data/).
STRICT_ALL_PATTERNS = (
    ('google_api_key', PATTERN),
    ('github_token', re.compile(rb'\b(?:gh[pousr]_[A-Za-z0-9_]{36,}|github_pat_[A-Za-z0-9_]{20,})\b')),
    ('slack_token', re.compile(rb'\bxox[baprs]-[0-9A-Za-z-]{10,}\b')),
)

# Extended patterns enforced strictly on code/site/config/tools/tests, and reported in --audit-evidence
# for immutable historical third-party advisory captures under data/ (which may quote example PoCs).
EXTENDED_CODE_PATTERNS = (
    ('aws_access_key', re.compile(rb'\bAKIA[0-9A-Z]{16}\b')),
    ('private_key_pem', re.compile(rb'-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----')),
    ('auth_header_token', re.compile(rb'(?i)\bauthorization\s*:\s*(?:bearer|basic)\s+[A-Za-z0-9._~+/=-]{20,}')),
)

SECRET_PATTERNS = STRICT_ALL_PATTERNS + EXTENDED_CODE_PATTERNS


def scan_bytes(raw, compressed=False, include_extended=True):
    """Return list of matched rule names without exposing secret values."""
    try:
        data = gzip.decompress(raw) if compressed else raw
    except OSError:
        data = raw
    rules = SECRET_PATTERNS if include_extended else STRICT_ALL_PATTERNS
    return [name for name, rx in rules if rx.search(data)]


def contains_key(raw, compressed=False):
    return bool(scan_bytes(raw, compressed=compressed, include_extended=True))


def main(argv=None):
    args = argv if argv is not None else sys.argv[1:]
    audit_evidence = '--audit-evidence' in args
    root = Path(__file__).resolve().parents[2]
    paths = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split('\0')
    found = []
    evidence_notices = []
    for name in filter(None, paths):
        path = root / name
        if not path.is_file():
            continue
        raw = path.read_bytes()
        is_gz = name.endswith('.gz')
        is_historical_data = name.startswith('data/')
        strict_matches = scan_bytes(raw, is_gz, include_extended=False)
        if strict_matches:
            found.append((name, strict_matches))
        elif not is_historical_data:
            ext_matches = scan_bytes(raw, is_gz, include_extended=True)
            if ext_matches:
                found.append((name, ext_matches))
        elif audit_evidence:
            ext_matches = scan_bytes(raw, is_gz, include_extended=True)
            if ext_matches:
                evidence_notices.append((name, ext_matches))
    for name, rules in found:
        print(f'Potential secret ({", ".join(rules)}): {name}')
    if audit_evidence:
        for name, rules in evidence_notices:
            print(f'Historical evidence notice ({", ".join(rules)}): {name}')
    print(f'Tracked secret check: {len(found)} affected tracked files')
    return int(bool(found))


if __name__ == '__main__':
    raise SystemExit(main())
