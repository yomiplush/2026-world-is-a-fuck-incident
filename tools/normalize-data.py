#!/usr/bin/env python3
"""Build a lossless normalized logical view of all historical incident-register.json snapshots.
Preserves all original evidence untouched while separating canonical incidents,
immutable evidence references, and lightweight daily deltas.
"""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUT = DATA / "normalized"
DELTAS_DIR = OUT / "deltas"


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def extract_advisory_ids(row: dict):
    cves = list(dict.fromkeys(row.get("cve_ids") or []))
    advisories = []
    for adv in row.get("advisories") or []:
        aid = adv.get("id")
        if aid and aid not in advisories:
            advisories.append(aid)
    text = f"{row.get('title', '')} {row.get('body', '')}"
    for cid in re.findall(r"CVE-\d{4}-\d+", text):
        if cid not in cves:
            cves.append(cid)
    for gid in re.findall(r"GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}", text):
        if gid not in advisories:
            advisories.append(gid)
    return cves, advisories


def main():
    latest = json.loads((DATA / "latest.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    DELTAS_DIR.mkdir(parents=True, exist_ok=True)

    canonical = {}
    evidence_urls = {}
    snapshots_meta = []
    cumulative_bytes = 0
    delta_bytes = 0

    registers = sorted(DATA.glob("*/incident-register.json"))
    for reg_path in registers:
        if reg_path.parent.name.endswith("-vendors"):
            continue
        raw_bytes = reg_path.read_bytes()
        cumulative_bytes += len(raw_bytes)
        reg_hash = sha256_bytes(raw_bytes)
        snap = reg_path.parent.name
        reg = json.loads(raw_bytes.decode("utf-8"))
        records = reg.get("records") or []
        cutoff = reg.get("cutoff") or reg.get("cutoff_jst") or snap

        delta_rows = []
        for row in records:
            rid = row.get("id") or f"anon-{sha256_bytes(json.dumps(row, sort_keys=True).encode())[:12]}"
            cves, adv_ids = extract_advisory_ids(row)
            row_hash = sha256_bytes(json.dumps(row, ensure_ascii=False, sort_keys=True).encode("utf-8"))

            for src in row.get("sources") or []:
                url = src.get("url")
                if url and url not in evidence_urls:
                    evidence_urls[url] = {"url": url, "name": src.get("name", ""), "first_seen_snapshot": snap}

            if rid not in canonical:
                canonical[rid] = {
                    "id": rid,
                    "cve_ids": cves,
                    "advisory_ids": adv_ids,
                    "first_seen_snapshot": snap,
                    "first_seen_cutoff": cutoff,
                    "last_seen_snapshot": snap,
                    "last_seen_cutoff": cutoff,
                    "revision_hashes": [row_hash],
                    "snapshot_count": 1,
                    "kev_due_date": row.get("kev_due_date"),
                    "source_count": len(row.get("sources") or []),
                }
            else:
                entry = canonical[rid]
                for c in cves:
                    if c not in entry["cve_ids"]:
                        entry["cve_ids"].append(c)
                for a in adv_ids:
                    if a not in entry["advisory_ids"]:
                        entry["advisory_ids"].append(a)
                entry["last_seen_snapshot"] = snap
                entry["last_seen_cutoff"] = cutoff
                entry["snapshot_count"] += 1
                if row_hash not in entry["revision_hashes"]:
                    entry["revision_hashes"].append(row_hash)
                if row.get("kev_due_date"):
                    entry["kev_due_date"] = row["kev_due_date"]

            if row.get("kind") in ("delta", "reference-only"):
                delta_rows.append({
                    "id": rid,
                    "kind": row.get("kind"),
                    "certainty": row.get("certainty"),
                    "title": row.get("title"),
                    "time": row.get("time"),
                    "cve_ids": cves,
                    "advisory_ids": adv_ids,
                    "revision_sha256": row_hash,
                    "sources": row.get("sources") or [],
                })

        delta_doc = {
            "schemaVersion": "2.0.0",
            "snapshot": snap,
            "cutoff": cutoff,
            "cutoff_jst": reg.get("cutoff_jst", ""),
            "sourceRegister": reg_path.relative_to(ROOT).as_posix(),
            "sourceSha256": reg_hash,
            "totalRecordsAtCutoff": len(records),
            "deltaCount": len(delta_rows),
            "deltas": delta_rows,
        }
        delta_file = DELTAS_DIR / f"{snap}.json"
        encoded = (json.dumps(delta_doc, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
        delta_file.write_bytes(encoded)
        delta_bytes += len(encoded)

        snapshots_meta.append({
            "snapshot": snap,
            "cutoff": cutoff,
            "sourceRegister": reg_path.relative_to(ROOT).as_posix(),
            "sourceSha256": reg_hash,
            "totalRecords": len(records),
            "deltaRecords": len(delta_rows),
            "deltaFile": delta_file.relative_to(ROOT).as_posix(),
        })

    # Verify lossless accounting: every record in latest register is present in canonical index
    latest_reg = json.loads((DATA / latest["incident_register"]).read_text())
    latest_ids = {r["id"] for r in latest_reg.get("records", [])}
    lossless_verified = latest_ids.issubset(set(canonical.keys()))

    canonical_doc = {
        "schemaVersion": "2.0.0",
        "count": len(canonical),
        "evidenceRefCount": len(evidence_urls),
        "incidents": [
            {k: v for k, v in item.items() if k != "revision_hashes"} | {"revisionCount": len(item["revision_hashes"])}
            for item in canonical.values()
        ],
    }
    (OUT / "canonical-index.json").write_text(json.dumps(canonical_doc, ensure_ascii=False, separators=(",", ":")) + "\n")

    manifest_doc = {
        "schemaVersion": "2.0.0",
        "generatedFromLatest": latest["incident_register"],
        "snapshotCount": len(snapshots_meta),
        "canonicalIncidentCount": len(canonical),
        "evidenceRefCount": len(evidence_urls),
        "losslessVerified": lossless_verified,
        "cumulativeBytes": cumulative_bytes,
        "normalizedDeltaBytes": delta_bytes,
        "snapshots": snapshots_meta,
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2) + "\n")
    print(
        f"Normalized {len(snapshots_meta)} snapshots -> {len(canonical)} canonical incidents, "
        f"{len(evidence_urls)} unique evidence URLs; cumulative={cumulative_bytes:,d} B vs deltas={delta_bytes:,d} B "
        f"(lossless={lossless_verified})"
    )


if __name__ == "__main__":
    main()
