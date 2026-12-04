#!/usr/bin/env python3
"""Generate hybrid weekly (hot) + monthly (archive) database sectors, manifest, and CVE/GHSA id-map.
Allows mobile/data-capped users to download only the sectors they need on demand.
"""
import datetime
import gzip
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
SECTORS_DIR = SITE / "data/sectors"
HOT_WEEKS = 4


def extract_ids(row):
    ids = []
    for cid in row.get("cve_ids") or []:
        if cid not in ids:
            ids.append(cid)
    for adv in row.get("advisories") or []:
        aid = adv.get("id")
        if aid and aid not in ids:
            ids.append(aid)
    text = f"{row.get('title','')} {row.get('body','')}"
    for m in re.findall(r"(?:CVE-\d{4}-\d+|GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4})", text):
        if m not in ids:
            ids.append(m)
    return ids


def infer_vendor(title):
    t = str(title or "").strip()
    head = re.split(r"[（(—\-:：/]", t, maxsplit=1)[0].strip()
    if not head:
        return "Other"
    words = head.split()
    return " ".join(words[:2]) if len(words) >= 2 and len(words[0]) <= 4 else words[0][:28]


def infer_patch_status(row):
    action = f"{row.get('action','')} {row.get('body','')}".lower()
    for adv in row.get("advisories") or []:
        for pkg in adv.get("packages") or []:
            if pkg.get("first_patched_version"):
                return "patched"
    if any(k in action for k in ("更新", "パッチ", "修正版", "update", "patch", "upgrade", "fixed in")):
        return "patched"
    if any(k in action for k in ("回避", "削除", "無効", "遮断", "mitigat", "workaround", "disable", "remove")):
        return "mitigation"
    return "unknown"


def load_en_strings(snap):
    for p in (SITE / "data/translations" / snap / "en.json", ROOT / "data/translations" / snap / "en.json"):
        if p.exists():
            return json.loads(p.read_text()).get("strings", {})
    return {}


def parse_iso_date(date_str):
    if isinstance(date_str, str) and len(date_str) >= 10:
        try:
            return datetime.date.fromisoformat(date_str[:10])
        except ValueError:
            return None
    return None


def iso_week_key(dt):
    iso = dt.isocalendar()
    return f"{iso.year}-W{iso.week:02d}"


def week_bounds(week_key):
    y, w = week_key.split("-W")
    mon = datetime.date.fromisocalendar(int(y), int(w), 1)
    sun = datetime.date.fromisocalendar(int(y), int(w), 7)
    return mon.isoformat(), sun.isoformat()


def sector_label(sector_id, granularity, lang):
    if granularity == "week":
        start, end = week_bounds(sector_id)
        if lang == "en":
            return f"{sector_id} ({start[5:]}–{end[5:]})"
        return f"{sector_id}（{start[5:].replace('-','/')}〜{end[5:].replace('-','/')}）"
    if granularity == "month":
        if lang == "en":
            return f"Archive {sector_id}"
        return f"アーカイブ {sector_id}"
    return sector_id


def compact_advisories(row):
    out = []
    for adv in (row.get("advisories") or [])[:6]:
        pkgs = []
        for item in (adv.get("packages") or [])[:4]:
            pkg = item.get("package") or {}
            pkgs.append({
                "name": pkg.get("name", ""),
                "eco": pkg.get("ecosystem", ""),
                "vuln": item.get("vulnerable_version_range", ""),
                "fix": item.get("first_patched_version") or "",
            })
        out.append({"id": adv.get("id", ""), "url": adv.get("url", ""), "pkgs": pkgs})
    return out


def build_record(row, lang, en_strings):
    rid = row["id"]
    if lang == "en":
        title = en_strings.get(f"records.{rid}.title") or row.get("title", "")
        body = en_strings.get(f"records.{rid}.body") or row.get("body", "")
        action = en_strings.get(f"records.{rid}.action") or row.get("action", "")
        rtime = en_strings.get(f"records.{rid}.time") or row.get("time", "")
    else:
        title = row.get("title", "")
        body = row.get("body", "")
        action = row.get("action", "")
        rtime = row.get("time", "")
    sources = [{"name": s.get("name", ""), "url": s.get("url", "")} for s in (row.get("sources") or [])]
    if row.get("vendor_guidance_url"):
        sources.append({"name": "Vendor guidance" if lang == "en" else "提供元案内", "url": row["vendor_guidance_url"]})
    return {
        "id": rid,
        "kind": row.get("kind", "scope-complement"),
        "certainty": row.get("certainty", ""),
        "date": row.get("date", ""),
        "time": rtime,
        "title": title,
        "summary": body,
        "action": action,
        "ids": extract_ids(row),
        "kev": bool(row.get("kev_due_date")),
        "kevDue": row.get("kev_due_date", ""),
        "malware": row.get("advisory_type") == "malware",
        "patch": infer_patch_status(row),
        "vendor": infer_vendor(title),
        "advisories": compact_advisories(row),
        "sources": sources,
    }


def main():
    latest = json.loads((ROOT / "data/latest.json").read_text())
    reg_path = ROOT / "data" / latest["incident_register"]
    snap = reg_path.parent.name
    reg = json.loads(reg_path.read_text())
    en_strings = load_en_strings(snap)
    records = reg.get("records") or []

    # Determine the latest HOT_WEEKS ISO weeks present in the register
    all_weeks = sorted(
        {iso_week_key(dt) for r in records if (dt := parse_iso_date(r.get("date"))) is not None},
        reverse=True,
    )
    hot_week_set = set(all_weeks[:HOT_WEEKS])

    def assign_sector(row):
        dt = parse_iso_date(row.get("date"))
        if dt is None:
            return ("month", "undated")
        wk = iso_week_key(dt)
        if wk in hot_week_set:
            return ("week", wk)
        return ("month", dt.strftime("%Y-%m"))

    (SECTORS_DIR / "week").mkdir(parents=True, exist_ok=True)
    (SECTORS_DIR / "month").mkdir(parents=True, exist_ok=True)

    retained_files = set()
    id_map = {}

    for lang in ("ja", "en"):
        grouped = defaultdict(list)
        granularity_of = {}
        for row in records:
            gran, sid = assign_sector(row)
            granularity_of[sid] = gran
            rec = build_record(row, lang, en_strings)
            grouped[sid].append(rec)
            if lang == "ja":
                id_map[rec["id"]] = sid
                for ident in rec["ids"]:
                    id_map.setdefault(ident.upper(), sid)

        # Order: hot weeks newest-first, then archive months newest-first
        ordered_ids = sorted(
            [s for s, g in granularity_of.items() if g == "week"], reverse=True
        ) + sorted(
            [s for s, g in granularity_of.items() if g == "month"], reverse=True
        )

        sector_entries = []
        for idx_pos, sid in enumerate(ordered_ids):
            gran = granularity_of[sid]
            rows = grouped[sid]
            payload = {
                "schemaVersion": "1.0.0",
                "sectorId": sid,
                "granularity": gran,
                "lang": lang,
                "cutoff": reg.get("cutoff"),
                "count": len(rows),
                "records": rows,
            }
            raw_bytes = (json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
            sha = hashlib.sha256(raw_bytes).hexdigest()
            gz_bytes = len(gzip.compress(raw_bytes, 9))
            filename = f"{sid}.{lang}.{sha[:8]}.json"
            rel_path = f"{gran}/{filename}"
            dest = SECTORS_DIR / rel_path
            if not dest.exists() or dest.read_bytes() != raw_bytes:
                dest.write_bytes(raw_bytes)
            retained_files.add(rel_path)

            if gran == "week":
                d_from, d_to = week_bounds(sid)
            else:
                dates = sorted(r["date"] for r in rows if r.get("date"))
                d_from = dates[0] if dates else ""
                d_to = dates[-1] if dates else ""

            sector_entries.append({
                "id": sid,
                "granularity": gran,
                "label": sector_label(sid, gran, lang),
                "from": d_from,
                "to": d_to,
                "count": len(rows),
                "kevCount": sum(1 for r in rows if r["kev"]),
                "newCount": sum(1 for r in rows if r["kind"] in ("delta", "reference-only")),
                "rawBytes": len(raw_bytes),
                "gzipBytes": gz_bytes,
                "sha256": sha,
                "url": f"/data/sectors/{rel_path}",
                "immutable": True,
                "defaultLoad": idx_pos == 0,
            })

        manifest = {
            "schemaVersion": "1.0.0",
            "cutoff": reg.get("cutoff"),
            "cutoff_jst": reg.get("cutoff_jst"),
            "snapshot": snap,
            "lang": lang,
            "totalRecords": len(records),
            "sectorCount": len(sector_entries),
            "idMapUrl": "/data/sectors/id-map.json",
            "sectors": sector_entries,
        }
        (SECTORS_DIR / f"manifest.{lang}.json").write_text(
            json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n"
        )

    (SECTORS_DIR / "id-map.json").write_text(
        json.dumps({"schemaVersion": "1.0.0", "cutoff": reg.get("cutoff"), "map": id_map}, ensure_ascii=False, separators=(",", ":")) + "\n"
    )

    # Clean up stale hashed sector files
    for gran in ("week", "month"):
        for f in (SECTORS_DIR / gran).glob("*.json"):
            if f"{gran}/{f.name}" not in retained_files:
                f.unlink()

    print(f"Built {len(ordered_ids)} hybrid sectors x 2 langs ({len(hot_week_set)} hot weeks + archive months), id-map entries={len(id_map)}")


if __name__ == "__main__":
    main()
