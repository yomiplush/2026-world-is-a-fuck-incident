#!/usr/bin/env python3
"""Zero-dependency JSON Schema validator for Infosec Briefing data artifacts."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def validate_node(data, schema, path="$", errors=None):
    if errors is None:
        errors = []
    if "const" in schema and data != schema["const"]:
        errors.append(f"{path}: expected const {schema['const']!r}, got {data!r}")
        return errors
    if "enum" in schema and data not in schema["enum"]:
        errors.append(f"{path}: value {data!r} not in enum {schema['enum']!r}")
    expected_type = schema.get("type")
    if expected_type:
        ok = (
            (expected_type == "object" and isinstance(data, dict))
            or (expected_type == "array" and isinstance(data, list))
            or (expected_type == "string" and isinstance(data, str))
            or (expected_type == "integer" and isinstance(data, int) and not isinstance(data, bool))
            or (expected_type == "boolean" and isinstance(data, bool))
        )
        if not ok:
            errors.append(f"{path}: expected {expected_type}, got {type(data).__name__}")
            return errors
    if isinstance(data, str):
        if "minLength" in schema and len(data) < schema["minLength"]:
            errors.append(f"{path}: length {len(data)} < minLength {schema['minLength']}")
        if "maxLength" in schema and len(data) > schema["maxLength"]:
            errors.append(f"{path}: length {len(data)} > maxLength {schema['maxLength']}")
        if "pattern" in schema and not re.search(schema["pattern"], data):
            errors.append(f"{path}: does not match pattern {schema['pattern']!r}")
    if isinstance(data, int) and not isinstance(data, bool):
        if "minimum" in schema and data < schema["minimum"]:
            errors.append(f"{path}: {data} < minimum {schema['minimum']}")
    if isinstance(data, dict):
        for req in schema.get("required") or []:
            if req not in data:
                errors.append(f"{path}: missing required key {req!r}")
        for key, sub in (schema.get("properties") or {}).items():
            if key in data:
                validate_node(data[key], sub, f"{path}.{key}", errors)
    if isinstance(data, list):
        if "minItems" in schema and len(data) < schema["minItems"]:
            errors.append(f"{path}: item count {len(data)} < minItems {schema['minItems']}")
        item_schema = schema.get("items")
        if item_schema:
            for idx, item in enumerate(data):
                validate_node(item, item_schema, f"{path}[{idx}]", errors)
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
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
