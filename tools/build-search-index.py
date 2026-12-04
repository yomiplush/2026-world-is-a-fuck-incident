#!/usr/bin/env python3
"""Generate compact search indexes and static-first search-first HTML pages (/search, /search.en)."""
import html
import json
import re
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"


def esc(val):
    return html.escape(str(val or ""), quote=True)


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


def build_index(reg, lang, en_strings):
    out = []
    for r in reg["records"]:
        rid = r["id"]
        if lang == "en":
            title = en_strings.get(f"records.{rid}.title") or r.get("title", "")
            body = en_strings.get(f"records.{rid}.body") or r.get("body", "")
            action = en_strings.get(f"records.{rid}.action") or r.get("action", "")
            rtime = en_strings.get(f"records.{rid}.time") or r.get("time", "")
        else:
            title = r.get("title", "")
            body = r.get("body", "")
            action = r.get("action", "")
            rtime = r.get("time", "")
        sources = [{"name": s.get("name", ""), "url": s.get("url", "")} for s in (r.get("sources") or [])[:2]]
        if r.get("vendor_guidance_url"):
            sources.append({"name": "Vendor" if lang == "en" else "提供元", "url": r["vendor_guidance_url"]})
        out.append({
            "id": rid,
            "kind": r.get("kind", "scope-complement"),
            "certainty": r.get("certainty", ""),
            "date": r.get("date", ""),
            "time": rtime,
            "title": title,
            "summary": body[:180],
            "action": action[:150],
            "ids": extract_ids(r)[:4],
            "kev": bool(r.get("kev_due_date")),
            "kevDue": r.get("kev_due_date", ""),
            "malware": r.get("advisory_type") == "malware",
            "patch": infer_patch_status(r),
            "vendor": infer_vendor(title),
            "sources": sources,
        })
    return {
        "schemaVersion": "1.0.0",
        "cutoff": reg.get("cutoff"),
        "cutoff_jst": reg.get("cutoff_jst"),
        "lang": lang,
        "count": len(out),
        "records": out,
    }


def render_static_card(rec, lang):
    is_new = rec["kind"] in ("delta", "reference-only")
    badges = [
        f'<span class="badge badge-new">{"[NEW]" if lang == "en" else "[新規・更新]"}</span>'
        if is_new
        else f'<span class="badge">{"[HISTORICAL]" if lang == "en" else "[継続・過去]"}</span>'
    ]
    if rec["kev"]:
        badges.append(f'<span class="badge badge-kev">{"[CISA KEV]" if lang == "en" else "[悪用確認 KEV]"} {esc(rec["kevDue"])}</span>')
    if rec["ids"]:
        badges.append(f'<span class="badge badge-cve">{esc(", ".join(rec["ids"][:3]))}</span>')
    if rec["time"]:
        badges.append(f'<span class="badge">{esc(rec["time"])}</span>')
    db_href = ("/database.en#" if lang == "en" else "/database#") + esc(rec["id"])
    src_links = f'<a href="{db_href}">{"Direct link" if lang == "en" else "固定リンク"}</a>' + "".join(
        f'<a href="{esc(s["url"])}" rel="noopener noreferrer">{esc(s["name"])}</a>' for s in rec["sources"]
    )
    act_label = "Action / Mitigation" if lang == "en" else "確認・対策"
    src_label = "Primary sources" if lang == "en" else "一次資料"
    return (
        f'<article class="advisory-card" id="{esc(rec["id"])}" data-kev="{"true" if rec["kev"] else "false"}" data-scope="{"new" if is_new else "historical"}">'
        f'<div class="badge-row">{"".join(badges)}</div>'
        f'<h3>{esc(rec["title"])}</h3>'
        f'<p>{esc(rec["summary"])}</p>'
        f'<p><strong>{esc(act_label)}:</strong> {esc(rec["action"])}</p>'
        f'<p class="advisory-sources">{esc(src_label)}: {src_links}</p>'
        f"</article>"
    )


def render_page(index_obj, latest, lang):
    cutoff_jst = datetime.fromisoformat(latest["cutoff_jst"]).strftime("%Y-%m-%d %H:%M JST")
    report_href = "/" + Path(latest["site_report"]).name + (".en" if lang == "en" else "")
    new_items = [r for r in index_obj["records"] if r["kind"] in ("delta", "reference-only")]
    static_cards = "".join(render_static_card(r, lang) for r in new_items)

    if lang == "en":
        title = "Search & Filter Advisories"
        desc = f"Search {index_obj['count']} cybersecurity advisories by CVE, GHSA, vendor, CISA KEV status, patch availability, and date. Cutoff {cutoff_jst}."
        nav = (
            f'<nav class="global" aria-label="Primary">'
            f'<a href="/en/">Home</a><a href="{esc(report_href)}">Latest Report</a>'
            f'<a href="/search.en" aria-current="page">Search</a>'
            f'<a href="/database.en">Database</a><a href="/ultra-lite/en/">Ultra-Lite</a>'
            f'<a href="/?mode=full&amp;lang=en">3D Briefing</a><a href="/about.en">Policy</a>'
            f'<a href="/search">日本語</a></nav>'
        )
        head_html = (
            f'<header><p class="kicker">INFOSEC BRIEFING · SEARCH</p>'
            f'<h1>Cybersecurity Advisory Search</h1>'
            f'<p class="intro">Evidence-first search across {index_obj["count"]} tracked advisories. Latest cutoff: <strong>{esc(cutoff_jst)}</strong> ({esc(latest["cutoff"])}).</p></header>'
        )
        controls = (
            '<section class="search-controls" aria-label="Advisory search and filters">'
            '<div class="search-field wide"><label for="search-q">Search CVE, GHSA, product, or keyword</label>'
            '<input id="search-q" class="search-input" type="search" placeholder="e.g. CVE-2026-87887, Acronis, Movable Type"></div>'
            '<div class="search-field"><label for="filter-scope">Recency</label>'
            '<select id="filter-scope" class="search-select"><option value="">All records</option><option value="new">New &amp; Updated (Latest cutoff)</option><option value="historical">Historical / Ongoing</option></select></div>'
            '<div class="search-field"><label for="filter-status">Exploitation status</label>'
            '<select id="filter-status" class="search-select"><option value="">All statuses</option><option value="kev">CISA KEV (Known Exploited)</option><option value="malware">Malware advisory</option><option value="confirmed">Confirmed publication</option></select></div>'
            '<div class="search-field"><label for="filter-patch">Fix availability</label>'
            '<select id="filter-patch" class="search-select"><option value="">All</option><option value="patched">Patch / Update available</option><option value="mitigation">Mitigation / Workaround</option><option value="unknown">Unspecified</option></select></div>'
            '<div class="search-field"><label for="filter-vendor">Product / Vendor</label>'
            '<select id="filter-vendor" class="search-select"><option value="">All products</option></select></div>'
            '<div class="search-field"><label for="filter-date">Research month</label>'
            '<select id="filter-date" class="search-select"><option value="">All dates</option></select></div>'
            '</section>'
        )
        initial_count = f"Latest window: {len(new_items)} new/updated advisories shown immediately ({index_obj['count']} total tracked)."
        skip = "Skip to content"
    else:
        title = "脆弱性・アドバイザリ検索"
        desc = f"全{index_obj['count']}論点のセキュリティ調査をCVE・GHSA・製品・KEV悪用状況・修正有無・日付で検索。最新基準：{cutoff_jst}。"
        nav = (
            f'<nav class="global" aria-label="主要ナビゲーション">'
            f'<a href="/">トップ / 3D</a><a href="{esc(report_href)}">最新レポート</a>'
            f'<a href="/search" aria-current="page">検索</a>'
            f'<a href="/database">調査データ</a><a href="/ultra-lite/">超軽量版</a>'
            f'<a href="/about">編集方針</a><a href="/search.en">English</a></nav>'
        )
        head_html = (
            f'<header><p class="kicker">INFOSEC BRIEFING · SEARCH</p>'
            f'<h1>脆弱性・アドバイザリ検索</h1>'
            f'<p class="intro">全{index_obj["count"]}論点の一次情報ベース調査を横断検索できます。最新調査基準：<strong>{esc(cutoff_jst)}</strong>（{esc(latest["cutoff"])}）。</p></header>'
        )
        controls = (
            '<section class="search-controls" aria-label="検索と絞り込み">'
            '<div class="search-field wide"><label for="search-q">CVE・GHSA・製品名・キーワード検索</label>'
            '<input id="search-q" class="search-input" type="search" placeholder="例: CVE-2026-87887, Acronis, Movable Type"></div>'
            '<div class="search-field"><label for="filter-scope">新着・継続区分</label>'
            '<select id="filter-scope" class="search-select"><option value="">すべて</option><option value="new">最新差分の新規・更新</option><option value="historical">継続監視・過去記録</option></select></div>'
            '<div class="search-field"><label for="filter-status">悪用・確認状況</label>'
            '<select id="filter-status" class="search-select"><option value="">すべて</option><option value="kev">悪用確認済み (CISA KEV)</option><option value="malware">マルウェア勧告</option><option value="confirmed">公表・更新を確認</option></select></div>'
            '<div class="search-field"><label for="filter-patch">修正・対策の有無</label>'
            '<select id="filter-patch" class="search-select"><option value="">すべて</option><option value="patched">修正版・パッチあり</option><option value="mitigation">回避策・緩和策あり</option><option value="unknown">未記載・調査中</option></select></div>'
            '<div class="search-field"><label for="filter-vendor">製品・ベンダー</label>'
            '<select id="filter-vendor" class="search-select"><option value="">すべての製品</option></select></div>'
            '<div class="search-field"><label for="filter-date">調査年月</label>'
            '<select id="filter-date" class="search-select"><option value="">すべての期間</option></select></div>'
            '</section>'
        )
        initial_count = f"最新基準の新規・更新 {len(new_items)}件を初期表示中（全{index_obj['count']}論点を追跡）。"
        skip = "本文へ"

    return (
        f'<!doctype html><html lang="{esc(lang)}"><head><meta charset="utf-8">'
        f'<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        f'<title>{esc(title)} | Infosec Briefing</title>'
        f'<meta name="description" content="{esc(desc)}">'
        f'<link rel="stylesheet" href="/update.css">'
        f'<link rel="stylesheet" href="/daily.css">'
        f'<link rel="stylesheet" href="/search.css">'
        f'<link rel="stylesheet" href="/privacy.css">'
        f'<script defer src="/privacy.js"></script>'
        f'<script defer src="/ande.js"></script>'
        f'<script defer src="/ande-ui.js"></script>'
        f'<script defer src="/search.js"></script>'
        f'</head><body>'
        f'<a class="skip" href="#content">{esc(skip)}</a>'
        f'<main id="content">{nav}{head_html}'
        f'<div data-ande-controls></div>'
        f'{controls}'
        f'<div class="search-meta"><span id="search-count" role="status" aria-live="polite">{esc(initial_count)}</span>'
        f'<span><a href="/ultra-lite/{"en/" if lang == "en" else ""}">Ultra-Lite</a> · <a href="/text/latest{".en" if lang == "en" else ""}.txt">Plain Text</a> · <a href="/?mode=full&amp;lang={esc(lang)}">3D Briefing</a></span></div>'
        f'<section id="search-results" class="advisory-grid" aria-label="Results">{static_cards}</section>'
        f'<nav id="search-pager" class="pager-row" aria-label="Pagination"></nav>'
        f'</main></body></html>\n'
    )


def main():
    latest = json.loads((ROOT / "data/latest.json").read_text())
    reg_path = ROOT / "data" / latest["incident_register"]
    snap = reg_path.parent.name
    reg = json.loads(reg_path.read_text())
    en_strings = load_en_strings(snap)

    (SITE / "data").mkdir(parents=True, exist_ok=True)
    for lang in ("ja", "en"):
        idx = build_index(reg, lang, en_strings)
        idx_file = SITE / ("data/search-index.en.json" if lang == "en" else "data/search-index.json")
        idx_file.write_text(json.dumps(idx, ensure_ascii=False, separators=(",", ":")) + "\n")
        page_file = SITE / ("search.en.html" if lang == "en" else "search.html")
        page_file.write_text(render_page(idx, latest, lang))
    print(f"Built search indexes and /search (.en) pages ({len(reg['records'])} records)")


if __name__ == "__main__":
    main()
