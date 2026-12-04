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
        title = "Infosec Briefing — Intelligence Desk"
        desc = f"Primary-source cybersecurity intelligence desk across {index_obj['count']} advisories with sectored on-demand delivery. Cutoff {cutoff_jst}."
        topbar = (
            f'<header class="ib-topbar">'
            f'<div class="ib-masthead-left">'
            f'<a class="ib-brand" href="/search.en">INFOSEC BRIEFING</a>'
            f'<span class="ib-cutoff">Cutoff {esc(cutoff_jst)}</span>'
            f'</div>'
            f'<nav class="ib-nav" aria-label="Primary">'
            f'<a href="/search.en" aria-current="page">Desk</a>'
            f'<a href="{esc(report_href)}">Report</a>'
            f'<a href="/ultra-lite/en/">Ultra-Lite</a>'
            f'<a href="/?mode=full&amp;lang=en">3D</a>'
            f'<a href="/about.en">Policy</a>'
            f'<a href="/search">JA</a>'
            f'<button type="button" id="ib-cmd-open" class="ib-cmd-trigger" aria-label="Command palette">Jump<span class="ib-kbd">/</span></button>'
            f'</nav></header>'
        )
        sector_bar = (
            '<div class="ib-sector-bar" aria-label="Time sectors">'
            '<div class="ib-mini3d-wrap" title="Drag to rotate 3D Threat Sphere · Click to launch 3D Briefing">'
            '<canvas id="ib-mini3d" class="ib-mini3d-canvas" width="112" height="88" data-href="/?mode=full&amp;lang=en" aria-label="Interactive 3D Threat Sphere"></canvas>'
            '<span class="ib-mini3d-label"><strong>3D SPHERE</strong>Drag / Open</span></div>'
            '<div id="ib-sector-strip" class="ib-sector-strip"></div>'
            '<button type="button" id="ib-load-all" class="ib-tool-btn">Load all</button>'
            '</div>'
        )
        toolbar = (
            '<div class="ib-toolbar">'
            '<div class="ib-search-wrap">'
            '<input id="search-q" class="search-input" type="search" aria-label="Search CVE, GHSA, or product" placeholder="Search CVE, GHSA, product, or keyword…">'
            '</div>'
            '<button type="button" id="ib-filter-toggle" class="ib-tool-btn" aria-controls="ib-filter-panel" aria-expanded="false">Filters ▾</button>'
            '<button type="button" id="ib-ande-toggle" class="ib-tool-btn" aria-controls="ib-ande-popover" aria-expanded="false"><span id="ib-packet-meter">Net: 0.0 KB ▾</span></button>'
            '</div>'
            '<section id="ib-filter-panel" class="search-controls" aria-label="Filters" hidden>'
            '<div class="search-field"><label for="filter-scope">Recency</label>'
            '<select id="filter-scope" class="search-select"><option value="">All loaded</option><option value="new">New &amp; Updated</option><option value="historical">Tracked</option></select></div>'
            '<div class="search-field"><label for="filter-status">Exploitation</label>'
            '<select id="filter-status" class="search-select"><option value="">All</option><option value="kev">CISA KEV</option><option value="malware">Malware</option><option value="confirmed">Confirmed</option></select></div>'
            '<div class="search-field"><label for="filter-patch">Fix status</label>'
            '<select id="filter-patch" class="search-select"><option value="">All</option><option value="patched">Patch available</option><option value="mitigation">Mitigation</option><option value="unknown">Unspecified</option></select></div>'
            '<div class="search-field"><label for="filter-vendor">Product / Vendor</label>'
            '<select id="filter-vendor" class="search-select"><option value="">All products</option></select></div>'
            '</section>'
            '<div id="ib-ande-popover" class="ib-ande-popover" hidden><div data-ande-controls></div></div>'
            '<div id="ib-loader-banner" class="ib-loader-banner" role="status" aria-live="polite" hidden>'
            '<div class="ib-loader-left"><span class="ib-spinner" aria-hidden="true"></span><span id="ib-loader-text">Loading sector…</span></div>'
            '<button type="button" id="ib-loader-cancel" class="ande-btn">Cancel</button></div>'
        )
        initial_count = f"Latest window: {len(new_items)} items · {index_obj['count']} total tracked"
        skip = "Skip to content"
    else:
        title = "Infosec Briefing — セキュリティ調査デスク"
        desc = f"一次情報ベースの脆弱性・インシデント調査デスク（全{index_obj['count']}論点・セクター分割配信）。最新基準：{cutoff_jst}。"
        topbar = (
            f'<header class="ib-topbar">'
            f'<div class="ib-masthead-left">'
            f'<a class="ib-brand" href="/search">INFOSEC BRIEFING</a>'
            f'<span class="ib-cutoff">基準 {esc(cutoff_jst)}</span>'
            f'</div>'
            f'<nav class="ib-nav" aria-label="主要ナビゲーション">'
            f'<a href="/search" aria-current="page">調査デスク</a>'
            f'<a href="{esc(report_href)}">レポート</a>'
            f'<a href="/ultra-lite/">超軽量</a>'
            f'<a href="/?mode=full&amp;lang=ja">3D</a>'
            f'<a href="/about">方針</a>'
            f'<a href="/search.en">EN</a>'
            f'<button type="button" id="ib-cmd-open" class="ib-cmd-trigger" aria-label="コマンドパレット">移動<span class="ib-kbd">/</span></button>'
            f'</nav></header>'
        )
        sector_bar = (
            '<div class="ib-sector-bar" aria-label="期間セクター">'
            '<div class="ib-mini3d-wrap" title="ドラッグで3D回転・クリックで立体図解へ">'
            '<canvas id="ib-mini3d" class="ib-mini3d-canvas" width="112" height="88" data-href="/?mode=full&amp;lang=ja" aria-label="インタラクティブ3D脅威スフィア"></canvas>'
            '<span class="ib-mini3d-label"><strong>3D 立体</strong>回転 / 開く</span></div>'
            '<div id="ib-sector-strip" class="ib-sector-strip"></div>'
            '<button type="button" id="ib-load-all" class="ib-tool-btn">全件読込</button>'
            '</div>'
        )
        toolbar = (
            '<div class="ib-toolbar">'
            '<div class="ib-search-wrap">'
            '<input id="search-q" class="search-input" type="search" aria-label="CVE・GHSA・製品名で検索" placeholder="CVE・GHSA・製品名・キーワードで検索…">'
            '</div>'
            '<button type="button" id="ib-filter-toggle" class="ib-tool-btn" aria-controls="ib-filter-panel" aria-expanded="false">絞り込み ▾</button>'
            '<button type="button" id="ib-ande-toggle" class="ib-tool-btn" aria-controls="ib-ande-popover" aria-expanded="false"><span id="ib-packet-meter">通信: 0.0 KB ▾</span></button>'
            '</div>'
            '<section id="ib-filter-panel" class="search-controls" aria-label="詳細フィルタ" hidden>'
            '<div class="search-field"><label for="filter-scope">区分</label>'
            '<select id="filter-scope" class="search-select"><option value="">読込済みすべて</option><option value="new">新規・更新</option><option value="historical">継続追跡</option></select></div>'
            '<div class="search-field"><label for="filter-status">悪用状況</label>'
            '<select id="filter-status" class="search-select"><option value="">すべて</option><option value="kev">CISA KEV (悪用確認)</option><option value="malware">マルウェア</option><option value="confirmed">公表確認</option></select></div>'
            '<div class="search-field"><label for="filter-patch">修正状況</label>'
            '<select id="filter-patch" class="search-select"><option value="">すべて</option><option value="patched">修正版あり</option><option value="mitigation">回避策あり</option><option value="unknown">未記載</option></select></div>'
            '<div class="search-field"><label for="filter-vendor">製品・ベンダー</label>'
            '<select id="filter-vendor" class="search-select"><option value="">すべて</option></select></div>'
            '</section>'
            '<div id="ib-ande-popover" class="ib-ande-popover" hidden><div data-ande-controls></div></div>'
            '<div id="ib-loader-banner" class="ib-loader-banner" role="status" aria-live="polite" hidden>'
            '<div class="ib-loader-left"><span class="ib-spinner" aria-hidden="true"></span><span id="ib-loader-text">セクターを読み込み中…</span></div>'
            '<button type="button" id="ib-loader-cancel" class="ande-btn">キャンセル</button></div>'
        )
        initial_count = f"最新差分 {len(new_items)}件 · 累計追跡 {index_obj['count']}論点"
        skip = "本文へ"

    return (
        f'<!doctype html><html lang="{esc(lang)}"><head><meta charset="utf-8">'
        f'<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        f'<title>{esc(title)} | Infosec Briefing</title>'
        f'<meta name="description" content="{esc(desc)}">'
        f'<link rel="stylesheet" href="/cockpit.css">'
        f'<link rel="stylesheet" href="/privacy.css">'
        f'<script defer src="/privacy.js"></script>'
        f'<script defer src="/ande.js"></script>'
        f'<script defer src="/ande-ui.js"></script>'
        f'<script defer src="/cockpit.js"></script>'
        f'</head><body class="ib-cockpit">'
        f'<canvas id="wave-bg" data-wave-intensity="subtle" width="1" height="1" aria-hidden="true"></canvas>'
        f'<a class="skip" href="#content">{esc(skip)}</a>'
        f'<div class="ib-shell">{topbar}<main id="content">'
        f'{sector_bar}{toolbar}'
        f'<div class="search-meta"><span id="search-count" role="status" aria-live="polite">{esc(initial_count)}</span>'
        f'<span><a href="/ultra-lite/{"en/" if lang == "en" else ""}">Ultra-Lite</a> · <a href="/text/latest{".en" if lang == "en" else ""}.txt">Text</a> · <a href="/database{".en" if lang == "en" else ""}">Full DB</a></span></div>'
        f'<section id="search-results" class="advisory-grid ib-fade-stage" aria-label="Results">{static_cards}</section>'
        f'<nav id="search-pager" class="pager-row" aria-label="Pagination"></nav>'
        f'</main></div></body></html>\n'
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
