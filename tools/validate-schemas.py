#!/usr/bin/env python3
"""Zero-dependency JSON Schema & sector integrity validator for Infosec Briefing data artifacts."""
import gzip
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def check_type(data, expected_type):
    if isinstance(expected_type, list):
        return any(check_type(data, t) for t in expected_type)
    return (
        (expected_type == "object" and isinstance(data, dict))
        or (expected_type == "array" and isinstance(data, list))
        or (expected_type == "string" and isinstance(data, str))
        or (expected_type == "integer" and isinstance(data, int) and not isinstance(data, bool))
        or (expected_type == "number" and isinstance(data, (int, float)) and not isinstance(data, bool))
        or (expected_type == "boolean" and isinstance(data, bool))
        or (expected_type == "null" and data is None)
    )


def validate_node(data, schema, path="$", errors=None):
    if errors is None:
        errors = []
    if "const" in schema and data != schema["const"]:
        errors.append(f"{path}: expected const {schema['const']!r}, got {data!r}")
        return errors
    if "enum" in schema and data not in schema["enum"]:
        errors.append(f"{path}: value {data!r} not in enum {schema['enum']!r}")
    expected_type = schema.get("type")
    if expected_type and not check_type(data, expected_type):
        errors.append(f"{path}: expected {expected_type}, got {type(data).__name__}")
        return errors
    if isinstance(data, str):
        if "minLength" in schema and len(data) < schema["minLength"]:
            errors.append(f"{path}: length {len(data)} < minLength {schema['minLength']}")
        if "maxLength" in schema and len(data) > schema["maxLength"]:
            errors.append(f"{path}: length {len(data)} > maxLength {schema['maxLength']}")
        if "pattern" in schema and not re.search(schema["pattern"], data):
            errors.append(f"{path}: does not match pattern {schema['pattern']!r}")
    if isinstance(data, (int, float)) and not isinstance(data, bool):
        if "minimum" in schema and data < schema["minimum"]:
            errors.append(f"{path}: {data} < minimum {schema['minimum']}")
        if "maximum" in schema and data > schema["maximum"]:
            errors.append(f"{path}: {data} > maximum {schema['maximum']}")
    if isinstance(data, dict):
        props = schema.get("properties") or {}
        for req in schema.get("required") or []:
            if req not in data:
                errors.append(f"{path}: missing required key {req!r}")
        if schema.get("additionalProperties") is False:
            for key in data:
                if key not in props:
                    errors.append(f"{path}: unexpected additional property {key!r}")
        for key, sub in props.items():
            if key in data:
                validate_node(data[key], sub, f"{path}.{key}", errors)
    if isinstance(data, list):
        if "minItems" in schema and len(data) < schema["minItems"]:
            errors.append(f"{path}: item count {len(data)} < minItems {schema['minItems']}")
        if "maxItems" in schema and len(data) > schema["maxItems"]:
            errors.append(f"{path}: item count {len(data)} > maxItems {schema['maxItems']}")
        if schema.get("uniqueItems"):
            seen = set()
            for idx, item in enumerate(data):
                key = json.dumps(item, sort_keys=True, ensure_ascii=False)
                if key in seen:
                    errors.append(f"{path}[{idx}]: duplicate item violates uniqueItems")
                seen.add(key)
        item_schema = schema.get("items")
        if item_schema:
            for idx, item in enumerate(data):
                validate_node(item, item_schema, f"{path}[{idx}]", errors)
    return errors


def validate_sector_integrity():
    errors = []
    sector_ids_by_lang = {}
    for lang in ("ja", "en"):
        mpath = ROOT / f"site/data/sectors/manifest.{lang}.json"
        if not mpath.exists():
            errors.append(f"missing {mpath.relative_to(ROOT)}")
            continue
        manifest = json.loads(mpath.read_text())
        ids = []
        for s in manifest.get("sectors") or []:
            ids.append(s["id"])
            fpath = ROOT / "site" / s["url"].lstrip("/")
            if not fpath.exists():
                errors.append(f"missing sector file {s['url']}")
                continue
            raw = fpath.read_bytes()
            sha = hashlib.sha256(raw).hexdigest()
            if sha != s.get("sha256"):
                errors.append(f"sha256 mismatch for {s['url']}")
            if len(raw) != s.get("rawBytes"):
                errors.append(f"rawBytes mismatch for {s['url']}: {len(raw)} != {s.get('rawBytes')}")
            gz = len(gzip.compress(raw, 9))
            if gz != s.get("gzipBytes"):
                errors.append(f"gzipBytes mismatch for {s['url']}: {gz} != {s.get('gzipBytes')}")
        sector_ids_by_lang[lang] = ids

    if sector_ids_by_lang.get("ja") != sector_ids_by_lang.get("en"):
        errors.append("sector IDs diverged between manifest.ja.json and manifest.en.json")

    idmap_path = ROOT / "site/data/sectors/id-map.json"
    if not idmap_path.exists():
        errors.append("missing site/data/sectors/id-map.json")
    else:
        valid_ids = set(sector_ids_by_lang.get("ja") or [])
        idmap = json.loads(idmap_path.read_text()).get("map") or {}
        for k, v in idmap.items():
            targets = v if isinstance(v, list) else [v]
            for sid in targets:
                if sid not in valid_ids:
                    errors.append(f"id-map entry {k!r} references unknown sector {sid!r}")
                    break
    return errors


def main():
    latest = json.loads((ROOT / "data/latest.json").read_text())
    checks = [
        (ROOT / "data" / latest["incident_register"], ROOT / "schemas/incident-register.schema.json"),
        (ROOT / "data/normalized/manifest.json", ROOT / "schemas/normalized-incident.schema.json"),
        (ROOT / "site/data/search-index.json", ROOT / "schemas/search-index.schema.json"),
        (ROOT / "site/data/search-index.en.json", ROOT / "schemas/search-index.schema.json"),
        (ROOT / "site/data/sectors/manifest.ja.json", ROOT / "schemas/sector-manifest.schema.json"),
        (ROOT / "site/data/sectors/manifest.en.json", ROOT / "schemas/sector-manifest.schema.json"),
    ]
    failed = 0
    for data_path, schema_path in checks:
        if not data_path.exists():
            print(json.dumps({"file": str(data_path.relative_to(ROOT)), "status": "missing"}))
            failed += 1
            continue
        data = json.loads(data_path.read_text())
        schema = json.loads(schema_path.read_text())
        errs = validate_node(data, schema)
        if errs:
            failed += 1
            print(json.dumps({"file": str(data_path.relative_to(ROOT)), "status": "invalid", "errorCount": len(errs), "errors": errs[:10]}))
        else:
            print(json.dumps({"file": str(data_path.relative_to(ROOT)), "status": "valid"}))

    integrity_errs = validate_sector_integrity()
    if integrity_errs:
        failed += 1
        print(json.dumps({"file": "site/data/sectors/*", "status": "invalid", "errorCount": len(integrity_errs), "errors": integrity_errs[:10]}))
    else:
        print(json.dumps({"file": "site/data/sectors/*", "status": "valid"}))

    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
