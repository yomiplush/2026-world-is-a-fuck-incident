#!/usr/bin/env python3
"""Generate hybrid weekly (hot) + monthly (archive) database sectors with byte-aware adaptive
sharding (<=35 KiB gzip target), multi-sector CVE/GHSA id-map, atomic writes, and bounded
previous-generation retention for zero-downtime Cloudflare Pages releases.
"""
import datetime
import gzip
import hashlib
import json
import os
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
SECTORS_DIR = SITE / "data/sectors"
HOT_WEEKS = 4
MAX_SECTOR_GZIP_BYTES = 35 * 1024
RETAINED_GENERATIONS = 2


def atomic_write_bytes(dest: Path, data: bytes):
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.read_bytes() == data:
        return
    tmp = dest.with_name(dest.name + ".tmp")
    tmp.write_bytes(data)
    os.replace(tmp, dest)


def atomic_write_text(dest: Path, text: str):
    atomic_write_bytes(dest, text.encode("utf-8"))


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


def sector_label(base_id, granularity, lang, part_idx=None, part_total=1):
    if granularity == "week":
        start, end = week_bounds(base_id)
        if lang == "en":
            lbl = f"{base_id} ({start[5:]}–{end[5:]})"
        else:
            lbl = f"{base_id}（{start[5:].replace('-','/')}〜{end[5:].replace('-','/')}）"
    elif granularity == "month":
        lbl = f"Archive {base_id}" if lang == "en" else f"アーカイブ {base_id}"
    else:
        lbl = base_id
    if part_total > 1 and part_idx is not None:
        return f"{lbl} [{part_idx}/{part_total}]" if lang == "en" else f"{lbl} ({part_idx}/{part_total})"
    return lbl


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
    sources = [{"name": s.get("name", ""), "url": s.get("url", "")} for s in (row.get("sources") or [])[:5]]
    return {
        "id": rid,
        "kind": row.get("kind", "scope-complement"),
        "certainty": row.get("certainty", ""),
        "title": title,
        "summary": body,
        "action": action,
        "time": rtime,
        "date": row.get("date", ""),
        "vendor": infer_vendor(title),
        "ids": extract_ids(row),
        "kev": bool(row.get("kev_due_date")),
        "kevDue": row.get("kev_due_date") or "",
        "malware": row.get("advisory_type") == "malware",
        "patch": infer_patch_status(row),
        "sources": sources,
        "advisories": compact_advisories(row),
    }


def serialize_sector(sid, gran, lang, cutoff, rows):
    payload = {
        "schemaVersion": "1.0.0",
        "sectorId": sid,
        "granularity": gran,
        "lang": lang,
        "cutoff": cutoff,
        "count": len(rows),
        "records": rows,
    }
    raw_bytes = (json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
    gz_bytes = len(gzip.compress(raw_bytes, 9))
    return raw_bytes, gz_bytes


def max_bilingual_gz(sid, gran, cutoff, ja_rows, en_rows):
    _, gz_ja = serialize_sector(sid, gran, "ja", cutoff, ja_rows)
    _, gz_en = serialize_sector(sid, gran, "en", cutoff, en_rows)
    return max(gz_ja, gz_en)


def adaptive_shard_slices(base_id, gran, cutoff, ja_rows, en_rows, max_gz=MAX_SECTOR_GZIP_BYTES):
    """Partition paired (ja, en) record lists into deterministic index slices so every shard
    stays within max_gz bytes in BOTH languages (keeping sector IDs identical across ja/en).
    Single records exceeding max_gz are preserved intact in their own 1-record shard.
    """
    n = len(ja_rows)
    if n == 0:
        return []
    if max_bilingual_gz(base_id, gran, cutoff, ja_rows, en_rows) <= max_gz:
        return [(0, n, False)]

    slices = []
    start = 0
    while start < n:
        # Check single-record case first to guarantee forward progress with zero data loss
        if max_bilingual_gz(f"{base_id}-p{len(slices)+1}", gran, cutoff, ja_rows[start:start + 1], en_rows[start:start + 1]) > max_gz:
            slices.append((start, start + 1, True))
            start += 1
            continue
        # Binary search the largest end in [start+1, n] that fits within max_gz
        lo = start + 1
        hi = n
        best = lo
        probe_id = f"{base_id}-p{len(slices)+1}"
        while lo <= hi:
            mid = (lo + hi) // 2
            if max_bilingual_gz(probe_id, gran, cutoff, ja_rows[start:mid], en_rows[start:mid]) <= max_gz:
                best = mid
                lo = mid + 1
            else:
                hi = mid - 1
        slices.append((start, best, False))
        start = best
    return slices


def main():
    latest = json.loads((ROOT / "data/latest.json").read_text())
    reg = json.loads((ROOT / "data" / latest["incident_register"]).read_text())
    snap = latest["incident_register"].split("/")[0]
    en_strings = load_en_strings(snap)
    records = reg.get("records") or []
    cutoff = reg.get("cutoff")

    # Determine the 4 most recent ISO weeks present in records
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

    # Group paired ja/en records deterministically by base time sector
    grouped_ja = defaultdict(list)
    grouped_en = defaultdict(list)
    granularity_of = {}
    for row in records:
        gran, base_id = assign_sector(row)
        granularity_of[base_id] = gran
        grouped_ja[base_id].append(build_record(row, "ja", en_strings))
        grouped_en[base_id].append(build_record(row, "en", en_strings))

    ordered_base_ids = sorted(
        [s for s, g in granularity_of.items() if g == "week"], reverse=True
    ) + sorted(
        [s for s, g in granularity_of.items() if g == "month"], reverse=True
    )

    # Compute language-aligned byte-aware shards
    shard_plan = []
    for base_id in ordered_base_ids:
        gran = granularity_of[base_id]
        slices = adaptive_shard_slices(base_id, gran, cutoff, grouped_ja[base_id], grouped_en[base_id])
        part_total = len(slices)
        for part_idx, (s_start, s_end, oversized_single) in enumerate(slices, start=1):
            sid = base_id if part_total == 1 else f"{base_id}-p{part_idx}"
            shard_plan.append({
                "id": sid,
                "baseId": base_id,
                "granularity": gran,
                "partIndex": part_idx,
                "partTotal": part_total,
                "start": s_start,
                "end": s_end,
                "oversizedSingleRecord": oversized_single,
            })

    current_files = set()
    id_map_lists = defaultdict(list)
    manifests = {}

    for lang in ("ja", "en"):
        grouped = grouped_ja if lang == "ja" else grouped_en
        sector_entries = []
        for idx_pos, item in enumerate(shard_plan):
            sid = item["id"]
            base_id = item["baseId"]
            gran = item["granularity"]
            rows = grouped[base_id][item["start"]:item["end"]]

            if lang == "ja":
                for rec in rows:
                    if sid not in id_map_lists[rec["id"]]:
                        id_map_lists[rec["id"]].append(sid)
                    for ident in rec["ids"]:
                        key = ident.upper()
                        if sid not in id_map_lists[key]:
                            id_map_lists[key].append(sid)

            raw_bytes, gz_bytes = serialize_sector(sid, gran, lang, cutoff, rows)
            sha = hashlib.sha256(raw_bytes).hexdigest()
            filename = f"{sid}.{lang}.{sha[:8]}.json"
            rel_path = f"{gran}/{filename}"
            atomic_write_bytes(SECTORS_DIR / rel_path, raw_bytes)
            current_files.add(rel_path)

            if gran == "week" and item["partTotal"] == 1:
                d_from, d_to = week_bounds(base_id)
            else:
                dates = sorted(r["date"] for r in rows if r.get("date"))
                d_from = dates[0] if dates else ""
                d_to = dates[-1] if dates else ""

            entry = {
                "id": sid,
                "granularity": gran,
                "label": sector_label(base_id, gran, lang, item["partIndex"], item["partTotal"]),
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
            }
            if item["oversizedSingleRecord"]:
                entry["oversizedSingleRecord"] = True
            sector_entries.append(entry)

        gen_seed = "|".join(f"{e['id']}:{e['sha256'][:12]}" for e in sector_entries)
        generation = hashlib.sha256(f"{cutoff}|{gen_seed}".encode("utf-8")).hexdigest()[:12]

        manifests[lang] = {
            "schemaVersion": "1.0.0",
            "generation": generation,
            "cutoff": cutoff,
            "cutoff_jst": reg.get("cutoff_jst"),
            "snapshot": snap,
            "lang": lang,
            "totalRecords": len(records),
            "sectorCount": len(sector_entries),
            "idMapUrl": "/data/sectors/id-map.json",
            "sectors": sector_entries,
        }

    # Write id-map first, then manifests atomically so clients never see a manifest pointing to missing files
    id_map_payload = {
        "schemaVersion": "1.1.0",
        "generation": manifests["ja"]["generation"],
        "cutoff": cutoff,
        "map": {k: v for k, v in sorted(id_map_lists.items())},
    }
    atomic_write_text(
        SECTORS_DIR / "id-map.json",
        json.dumps(id_map_payload, ensure_ascii=False, separators=(",", ":")) + "\n",
    )
    for lang in ("ja", "en"):
        atomic_write_text(
            SECTORS_DIR / f"manifest.{lang}.json",
            json.dumps(manifests[lang], ensure_ascii=False, separators=(",", ":")) + "\n",
        )

    # Retain previous generations of immutable sector files to avoid 404s for clients with cached manifests
    state_path = SECTORS_DIR / "release-state.json"
    history = []
    if state_path.exists():
        try:
            prev_state = json.loads(state_path.read_text())
            history = prev_state.get("generations") or []
        except (ValueError, OSError):
            history = []

    sorted_current = sorted(current_files)
    current_gen = manifests["ja"]["generation"]
    if not history or history[0].get("generation") != current_gen:
        history.insert(0, {"generation": current_gen, "cutoff": cutoff, "files": sorted_current})
    else:
        history[0]["files"] = sorted_current
    history = history[:RETAINED_GENERATIONS]

    atomic_write_text(
        state_path,
        json.dumps({"schemaVersion": "1.0.0", "retainedGenerations": RETAINED_GENERATIONS, "generations": history}, ensure_ascii=False, indent=2) + "\n",
    )

    retained_files = set()
    for gen in history:
        for rel in gen.get("files") or []:
            retained_files.add(rel)

    for gran in ("week", "month"):
        for f in (SECTORS_DIR / gran).glob("*.json"):
            if f"{gran}/{f.name}" not in retained_files:
                f.unlink()

    max_gz_seen = max(e["gzipBytes"] for lang in ("ja", "en") for e in manifests[lang]["sectors"])
    multi_id_count = sum(1 for v in id_map_lists.values() if len(v) > 1)
    print(
        f"Built {len(shard_plan)} adaptive sectors x 2 langs (maxGzip={max_gz_seen} B), "
        f"id-map entries={len(id_map_lists)} (multi-sector={multi_id_count}), "
        f"retainedGenerations={len(history)}"
    )


if __name__ == "__main__":
    main()
