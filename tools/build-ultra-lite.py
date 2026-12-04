#!/usr/bin/env python3
"""Generate ultra-lite HTML, lite HTML, and plain-text briefings.
Zero external dependencies; strictly escapes all untrusted advisory text.
"""
import html
import json
import math
import re
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
REPO = "https://github.com/yomiplush/2026-world-is-a-fuck-incident/"
PAGE_SIZE = 20

ULTRA_CSS = (
    ":root{color-scheme:dark light}"
    "body{font:15px/1.58 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;"
    "max-width:74ch;margin:0 auto;padding:12px 14px;background:#060d1a;color:#edf4fc}"
    "a{color:#5aa2ff}a:visited{color:#9ab8ff}a:focus-visible{outline:2px solid #85bcff;outline-offset:2px}"
    "header,footer,nav,section,article{margin:0 0 14px}"
    "nav a{margin-right:10px;display:inline-block}"
    "h1{font-size:1.2rem;margin:.3em 0}h2{font-size:1.02rem;border-bottom:1px solid #1e3558;padding-bottom:3px}"
    "h3{font-size:.98rem;margin:.6em 0 .25em}"
    "article{border-left:2px solid #264573;padding-left:10px}"
    ".meta{color:#8da8cb;font-size:.86rem}.tag{border:1px solid #5aa2ff;padding:0 4px;font-size:.8rem}"
    ".skip{position:absolute;left:-9999px}.skip:focus{position:static;display:inline-block;padding:4px 8px;background:#5aa2ff;color:#060d1a}"
    "@media(prefers-color-scheme:light){body{background:#f7faff;color:#0b1629}a{color:#1b5bb5}a:visited{color:#4b3f99}.meta{color:#3c5473}article{border-color:#9db7db}}"
)

LITE_CSS = (
    ULTRA_CSS
    + "body{font-family:system-ui,-apple-system,sans-serif;max-width:86ch}"
    + "header{border-bottom:1px solid #1e3558;padding-bottom:10px}"
    + ".grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}"
    + ".card{border:1px solid #1e3558;padding:10px 12px;border-radius:3px;background:#0b1629}"
    + ".badge{display:inline-block;border:1px solid #5aa2ff;padding:1px 6px;font-size:.78rem;margin-right:6px}"
    + "@media(prefers-color-scheme:light){.card{background:#eef4fc;border-color:#c2d4ec}}"
)


def esc(val):
    return html.escape(str(val or ""), quote=True)


def safe_url(url):
    u = str(url or "").strip()
    if not u or any(ord(ch) < 32 or ord(ch) == 127 for ch in u) or "\\" in u:
        return "#"
    if u.startswith(("https://", "http://", "./", "#")):
        return u
    if u.startswith("/") and not u.startswith("//"):
        return u
    return "#"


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


def exploitation_status(row, lang):
    if row.get("kev_due_date"):
        return (
            f"KNOWN EXPLOITED (CISA KEV, due {row['kev_due_date']})"
            if lang == "en"
            else f"悪用確認済み（CISA KEV・対処期限 {row['kev_due_date']}）"
        )
    if row.get("advisory_type") == "malware":
        return "MALWARE ADVISORY" if lang == "en" else "マルウェア勧告"
    cert = row.get("certainty", "")
    mapping_en = {
        "confirmed-publication": "Confirmed publication",
        "CNA-unreviewed": "CNA record / unreviewed",
        "prior-scope": "Existing issue / scope update",
        "timestamp-unconfirmed": "Reference / timestamp unconfirmed",
    }
    mapping_ja = {
        "confirmed-publication": "公表・更新を確認",
        "CNA-unreviewed": "CNA記録・成立条件に留保",
        "prior-scope": "既存事案の対応補完",
        "timestamp-unconfirmed": "参考・公開時刻未確定",
    }
    return (mapping_en if lang == "en" else mapping_ja).get(cert, cert)


def load_en_strings(snap):
    p = SITE / "data/translations" / snap / "en.json"
    if p.exists():
        return json.loads(p.read_text()).get("strings", {})
    p2 = ROOT / "data/translations" / snap / "en.json"
    if p2.exists():
        return json.loads(p2.read_text()).get("strings", {})
    return {}


def row_text(row, field, lang, en_strings):
    if lang == "en":
        key = f"records.{row['id']}.{field}"
        if key in en_strings and en_strings[key]:
            return en_strings[key]
    return row.get(field, "")


def render_advisories_compact(row, lang):
    advs = row.get("advisories") or []
    if not advs:
        return ""
    items = []
    for adv in advs[:5]:
        pkgs = []
        for item in adv.get("packages") or []:
            pkg = item.get("package") or {}
            name = pkg.get("name", "")
            vuln = item.get("vulnerable_version_range", "")
            fix = item.get("first_patched_version") or ("no fix listed" if lang == "en" else "修正版記載なし")
            pkgs.append(f"<code>{esc(name)}</code> ({esc(vuln)} -&gt; {esc(fix)})")
        pkg_str = "; ".join(pkgs)
        items.append(f"<li><a href=\"{esc(safe_url(adv.get('url')))}\">{esc(adv.get('id'))}</a>: {pkg_str}</li>")
    more = f"<li>+{len(advs) - 5} more advisories</li>" if len(advs) > 5 else ""
    label = "Affected / fixed versions" if lang == "en" else "対象バージョン・修正版"
    return f"<p class=\"meta\">{esc(label)}:</p><ul>{''.join(items)}{more}</ul>"


def render_record_html(row, lang, en_strings, card=False):
    title = row_text(row, "title", lang, en_strings)
    body = row_text(row, "body", lang, en_strings)
    action = row_text(row, "action", lang, en_strings)
    rtime = row_text(row, "time", lang, en_strings)
    ids = extract_ids(row)
    status = exploitation_status(row, lang)
    sources = " | ".join(
        f"<a href=\"{esc(safe_url(s.get('url')))}\">{esc(s.get('name'))}</a>"
        for s in (row.get("sources") or [])
    )
    if row.get("vendor_guidance_url"):
        vlabel = "Vendor guidance" if lang == "en" else "提供元案内"
        sources += f" | <a href=\"{esc(safe_url(row['vendor_guidance_url']))}\">{esc(vlabel)}</a>"
    id_line = f" <span class=\"tag\">{esc(', '.join(ids[:4]))}</span>" if ids else ""
    action_label = "Action / Mitigation" if lang == "en" else "確認・対策"
    src_label = "Sources" if lang == "en" else "一次資料"
    cls = ' class="card"' if card else ""
    return (
        f"<article id=\"{esc(row['id'])}\"{cls}>"
        f"<p class=\"meta\"><span class=\"tag\">{esc(status)}</span> {esc(rtime)}{id_line}</p>"
        f"<h3>{esc(title)}</h3>"
        f"<p>{esc(body)}</p>"
        f"<p><strong>{esc(action_label)}:</strong> {esc(action)}</p>"
        f"{render_advisories_compact(row, lang)}"
        f"<p class=\"meta\">{esc(src_label)}: {sources}</p>"
        f"</article>"
    )


def page_shell(title, description, lang, nav_html, body_html, css=ULTRA_CSS):
    skip = "Skip to content" if lang == "en" else "本文へ移動"
    policy_href = "/about.en" if lang == "en" else "/about"
    policy_label = "Editorial Policy & Corrections" if lang == "en" else "編集方針・訂正窓口"
    privacy_href = "/privacypolicy/index.en" if lang == "en" else "/privacypolicy/"
    privacy_label = "Privacy" if lang == "en" else "プライバシー"
    full_label = "Full / 3D Briefing" if lang == "en" else "フル版 / 3D"
    return (
        f"<!DOCTYPE html><html lang=\"{esc(lang)}\"><head>"
        f"<meta charset=\"utf-8\">"
        f"<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
        f"<title>{esc(title)} | Infosec Briefing</title>"
        f"<meta name=\"description\" content=\"{esc(description)}\">"
        f"<style>{css}</style>"
        f"</head><body>"
        f"<a class=\"skip\" href=\"#main\">{esc(skip)}</a>"
        f"<nav aria-label=\"{'Primary' if lang == 'en' else '主要ナビゲーション'}\">{nav_html}</nav>"
        f"<main id=\"main\">{body_html}</main>"
        f"<footer class=\"meta\">"
        f"<a href=\"{policy_href}\">{esc(policy_label)}</a> | "
        f"<a href=\"{privacy_href}\">{esc(privacy_label)}</a> | "
        f"<a href=\"/?mode=full&amp;lang={esc(lang)}\">{esc(full_label)}</a> | "
        f"<a href=\"{REPO}\">GitHub (MIT)</a>"
        f"</footer></body></html>\n"
    )


def build_nav(lang, active="home"):
    if lang == "en":
        items = [
            ("/ultra-lite/en/", "Ultra-Lite"),
            ("/ultra-lite/database/en/", "Database"),
            ("/ultra-lite/archive/en/", "Archive"),
            ("/lite/en/", "Lite"),
            ("/text/latest.en.txt", "Text"),
            ("/ultra-lite/", "日本語"),
        ]
    else:
        items = [
            ("/ultra-lite/", "Ultra-Lite"),
            ("/ultra-lite/database/", "調査DB"),
            ("/ultra-lite/archive/", "過去アーカイブ"),
            ("/lite/", "Lite"),
            ("/text/latest.txt", "テキスト版"),
            ("/ultra-lite/en/", "English"),
        ]
    return "".join(f"<a href=\"{href}\">{esc(label)}</a>" for href, label in items)


def list_historical_reports():
    reports = []
    for p in sorted((ROOT / "data").glob("*/incident-register.json"), reverse=True):
        if p.parent.name.endswith("-vendors"):
            continue
        try:
            rec = json.loads(p.read_text())
        except Exception:
            continue
        rep = rec.get("report")
        if not rep:
            continue
        counts = rec.get("counts") or {}
        path_ja = "/" + rep["path"].removesuffix(".html")
        en_file = SITE / (rep["path"].removesuffix(".html") + ".en.html")
        path_en = ("/" + en_file.name.removesuffix(".html")) if en_file.exists() else None
        reports.append({
            "snapshot": p.parent.name,
            "cutoff_jst": rep.get("cutoff_jst_label") or rec.get("cutoff_jst", ""),
            "headline": rep.get("headline", rep.get("title", p.parent.name)),
            "path_ja": path_ja,
            "path_en": path_en,
            "delta": counts.get("delta_topic_groups", 0),
            "total": counts.get("record_topic_groups", len(rec.get("records", []))),
            "register_rel": p.relative_to(ROOT).as_posix(),
        })
    return reports


def build_plain_text(reg, latest, lang, en_strings, reports):
    cutoff_jst = latest["cutoff_jst"]
    cutoff_utc = latest["cutoff"]
    rep = reg["report"]
    new_rows = [r for r in reg["records"] if r.get("kind") in ("delta", "reference-only")]
    lines = []
    if lang == "en":
        lines.extend([
            "INFOSEC BRIEFING — ULTRA-LITE PLAIN TEXT",
            f"Research Cutoff: {cutoff_jst} ({cutoff_utc})",
            f"Latest Snapshot: {Path(latest['incident_register']).parent.name}",
            f"Records: {len(new_rows)} new/reference items in latest window; {len(reg['records'])} total tracked.",
            "",
            "=== NEW & UPDATED ADVISORIES ===",
            "",
        ])
    else:
        lines.extend([
            "INFOSEC BRIEFING — ULTRA-LITE テキスト版",
            f"最新調査基準: {cutoff_jst} ({cutoff_utc})",
            f"タイトル: {rep.get('headline', '')}",
            f"概要: {rep.get('intro', '')}",
            f"件数: 最新差分・参考 {len(new_rows)}件 / 累計追跡 {len(reg['records'])}論点",
            "",
            "=== 新規・更新アドバイザリ ===",
            "",
        ])

    for r in new_rows:
        ids = ", ".join(extract_ids(r)) or "N/A"
        lines.append(f"* {row_text(r, 'title', lang, en_strings)}")
        lines.append(f"  IDs: {ids}")
        lines.append(f"  Status: {exploitation_status(r, lang)} | {row_text(r, 'time', lang, en_strings)}")
        lines.append(f"  Summary: {row_text(r, 'body', lang, en_strings)}")
        lines.append(f"  Action: {row_text(r, 'action', lang, en_strings)}")
        for s in r.get("sources") or []:
            lines.append(f"  Source: {s.get('name')} -> {s.get('url')}")
        if r.get("vendor_guidance_url"):
            lines.append(f"  Vendor: {r['vendor_guidance_url']}")
        lines.append("")

    lines.append("=== NAVIGATION & ARCHIVE ===" if lang == "en" else "=== ナビゲーション・過去資料 ===")
    base = "https://www.infosec-briefing.net"
    if lang == "en":
        lines.extend([
            f"Ultra-Lite Home: {base}/ultra-lite/en/",
            f"Paginated DB:    {base}/ultra-lite/database/en/",
            f"Archive:         {base}/ultra-lite/archive/en/",
            f"Editorial Policy:{base}/about.en",
            f"Japanese Text:   {base}/text/latest.txt",
        ])
    else:
        lines.extend([
            f"Ultra-Lite Top:  {base}/ultra-lite/",
            f"分割データベース:{base}/ultra-lite/database/",
            f"過去アーカイブ:  {base}/ultra-lite/archive/",
            f"編集方針・訂正:  {base}/about",
            f"English Text:    {base}/text/latest.en.txt",
        ])
    lines.append("")
    lines.append("=== PREVIOUS REPORTS ===" if lang == "en" else "=== 直近の過去レポート ===")
    for item in reports[:5]:
        href = item["path_en"] if (lang == "en" and item["path_en"]) else item["path_ja"]
        lines.append(f"- {item['cutoff_jst']} (delta {item['delta']}): {base}{href}")
    lines.append("")
    return "\n".join(lines)


def main():
    latest = json.loads((ROOT / "data/latest.json").read_text())
    reg_path = ROOT / "data" / latest["incident_register"]
    snap = reg_path.parent.name
    reg = json.loads(reg_path.read_text())
    en_strings = load_en_strings(snap)
    reports = list_historical_reports()

    cutoff_jst = datetime.fromisoformat(latest["cutoff_jst"]).strftime("%Y-%m-%d %H:%M JST")
    cutoff_utc = latest["cutoff"]
    rep = reg["report"]
    all_records = reg["records"]
    new_records = [r for r in all_records if r.get("kind") in ("delta", "reference-only")]
    total_pages = max(1, math.ceil(len(all_records) / PAGE_SIZE))

    for lang in ("ja", "en"):
        nav = build_nav(lang)
        db_base = "/ultra-lite/database/en/" if lang == "en" else "/ultra-lite/database/"
        arch_base = "/ultra-lite/archive/en/" if lang == "en" else "/ultra-lite/archive/"
        home_dir = SITE / ("ultra-lite/en" if lang == "en" else "ultra-lite")
        home_dir.mkdir(parents=True, exist_ok=True)

        # 1. Ultra-Lite Home (target <= 5 KB gzip)
        if lang == "en":
            h_title = "Infosec Briefing (Ultra-Lite)"
            h_desc = f"Text-first cybersecurity advisories, CVEs, exploitation status, and fixes. Cutoff {cutoff_jst}."
            header = (
                f"<header><h1>Infosec Briefing [ULTRA-LITE]</h1>"
                f"<p class=\"meta\">Cutoff: {esc(cutoff_jst)} ({esc(cutoff_utc)}) | "
                f"Latest window: {len(new_records)} items | Total tracked: {len(all_records)}</p></header>"
            )
            sec_title = f"New & Updated Advisories ({len(new_records)})"
            more_html = (
                f"<section><h2>Complete Database &amp; Previous Reports</h2>"
                f"<p><a href=\"{db_base}\">Browse all {len(all_records)} records ({total_pages} lightweight pages) &rarr;</a> | "
                f"<a href=\"{arch_base}\">All {len(reports)} dated reports &rarr;</a> | "
                f"<a href=\"/text/latest.en.txt\">Plain text (.txt)</a></p></section>"
            )
            caveat_list = "".join(
                f"<li>{esc(en_strings.get(f'caveats.{i}', c))}</li>"
                for i, c in enumerate(reg.get("caveats") or [])
            )
            caveat_sec = f"<section><h2>Scope &amp; Caveats</h2><ul>{caveat_list}</ul></section>"
        else:
            h_title = "Infosec Briefing（Ultra-Lite）"
            h_desc = f"超軽量テキスト優先のセキュリティ調査・CVE/GHSA・悪用状況・修正情報。基準：{cutoff_jst}。"
            header = (
                f"<header><h1>Infosec Briefing [ULTRA-LITE]</h1>"
                f"<p class=\"meta\">最新調査基準：{esc(cutoff_jst)}（{esc(cutoff_utc)}）| "
                f"最新差分・参考：{len(new_records)}件 | 累計追跡：{len(all_records)}論点</p>"
                f"<p>{esc(rep.get('intro', ''))}</p></header>"
            )
            sec_title = f"新規・更新アドバイザリ（{len(new_records)}件）"
            more_html = (
                f"<section><h2>全件データベース・過去レポート</h2>"
                f"<p><a href=\"{db_base}\">全{len(all_records)}論点を軽量ページで閲覧（全{total_pages}ページ）&rarr;</a> | "
                f"<a href=\"{arch_base}\">過去の全{len(reports)}レポート &rarr;</a> | "
                f"<a href=\"/text/latest.txt\">プレーンテキスト (.txt)</a></p></section>"
            )
            caveat_list = "".join(f"<li>{esc(c)}</li>" for c in (reg.get("caveats") or []))
            caveat_sec = f"<section><h2>収集範囲と留保</h2><ul>{caveat_list}</ul></section>"

        items_html = "".join(render_record_html(r, lang, en_strings) for r in new_records)
        home_body = f"{header}<section><h2>{esc(sec_title)}</h2>{items_html}</section>{more_html}{caveat_sec}"
        (home_dir / "index.html").write_text(page_shell(h_title, h_desc, lang, nav, home_body))

        # 2. Lite Home (card layout, <= 20 KB, zero mandatory JS)
        lite_dir = SITE / ("lite/en" if lang == "en" else "lite")
        lite_dir.mkdir(parents=True, exist_ok=True)
        mode_links = (
            "<p class=\"meta\">"
            + ("Delivery mode: " if lang == "en" else "配信モード切替：")
            + f"<a href=\"/ultra-lite/{'en/' if lang == 'en' else ''}\">ULTRA-LITE</a> | "
            + f"<strong>LITE</strong> | "
            + f"<a href=\"/?mode=standard&amp;lang={lang}\">STANDARD</a> | "
            + f"<a href=\"/?mode=full&amp;lang={lang}\">FULL (3D)</a>"
            + "</p>"
        )
        lite_items = "".join(render_record_html(r, lang, en_strings, card=True) for r in new_records)
        recent_rows = all_records[len(new_records) : len(new_records) + 6]
        recent_heading = "Recent Tracked Advisories" if lang == "en" else "直近の継続監視アドバイザリ"
        recent_html = "".join(render_record_html(r, lang, en_strings, card=True) for r in recent_rows)
        lite_body = (
            f"{header}{mode_links}"
            f"<section><h2>{esc(sec_title)}</h2><div class=\"grid\">{lite_items}</div></section>"
            f"<section><h2>{esc(recent_heading)}</h2><div class=\"grid\">{recent_html}</div></section>"
            f"{more_html}{caveat_sec}"
        )
        l_title = "Infosec Briefing (Lite)" if lang == "en" else "Infosec Briefing（Lite）"
        (lite_dir / "index.html").write_text(page_shell(l_title, h_desc, lang, nav, lite_body, css=LITE_CSS))

        # 3. Ultra-Lite Paginated Database
        db_dir = SITE / ("ultra-lite/database/en" if lang == "en" else "ultra-lite/database")
        db_dir.mkdir(parents=True, exist_ok=True)
        for old in db_dir.glob("page-*.html"):
            old.unlink()
        for page_num in range(1, total_pages + 1):
            start = (page_num - 1) * PAGE_SIZE
            chunk = all_records[start : start + PAGE_SIZE]
            prev_href = (
                None
                if page_num == 1
                else (db_base if page_num == 2 else f"{db_base}page-{page_num - 1}")
            )
            next_href = f"{db_base}page-{page_num + 1}" if page_num < total_pages else None
            pager_parts = []
            if prev_href:
                pager_parts.append(f"<a href=\"{prev_href}\">&larr; {'Previous' if lang == 'en' else '前へ'}</a>")
            pager_parts.append(f"<span>{'Page' if lang == 'en' else 'ページ'} {page_num} / {total_pages}</span>")
            if next_href:
                pager_parts.append(f"<a href=\"{next_href}\">{'Next' if lang == 'en' else '次へ'} &rarr;</a>")
            pager = f"<nav aria-label=\"Pagination\">{' | '.join(pager_parts)}</nav>"
            db_title = (
                f"Research Database — Page {page_num}/{total_pages}"
                if lang == "en"
                else f"調査データベース（{page_num}/{total_pages}）"
            )
            db_desc = (
                f"Paginated cybersecurity advisory database ({start + 1}-{start + len(chunk)} of {len(all_records)}). Cutoff {cutoff_jst}."
                if lang == "en"
                else f"軽量分割版の調査データベース（{len(all_records)}論点中 {start + 1}〜{start + len(chunk)}件）。基準：{cutoff_jst}。"
            )
            db_body = (
                f"<header><h1>{esc(db_title)}</h1>"
                f"<p class=\"meta\">{esc(db_desc)}</p></header>"
                f"{pager}"
                + "".join(render_record_html(r, lang, en_strings) for r in chunk)
                + pager
            )
            filename = "index.html" if page_num == 1 else f"page-{page_num}.html"
            (db_dir / filename).write_text(page_shell(db_title, db_desc, lang, nav, db_body))

        # 4. Ultra-Lite Archive
        arch_dir = SITE / ("ultra-lite/archive/en" if lang == "en" else "ultra-lite/archive")
        arch_dir.mkdir(parents=True, exist_ok=True)
        a_rows = []
        for item in reports:
            href = item["path_en"] if (lang == "en" and item["path_en"]) else item["path_ja"]
            a_rows.append(
                f"<li><strong>{esc(item['cutoff_jst'])}</strong> — "
                f"<a href=\"{esc(href)}\">{esc(item['headline'])}</a> "
                f"<span class=\"meta\">(delta: {item['delta']}, total: {item['total']})</span> "
                f"[<a href=\"{REPO}blob/main/{esc(item['register_rel'])}\">JSON</a>]</li>"
            )
        a_title = "Report Archive (Ultra-Lite)" if lang == "en" else "過去レポートアーカイブ（Ultra-Lite）"
        a_desc = (
            f"Chronological archive of {len(reports)} cybersecurity research reports and snapshots."
            if lang == "en"
            else f"過去のセキュリティ調査レポート全{len(reports)}回分の軽量アーカイブ。"
        )
        a_body = f"<header><h1>{esc(a_title)}</h1><p class=\"meta\">{esc(a_desc)}</p></header><ul>{''.join(a_rows)}</ul>"
        (arch_dir / "index.html").write_text(page_shell(a_title, a_desc, lang, nav, a_body))

    # 5. Plain text briefings
    text_dir = SITE / "text"
    text_dir.mkdir(parents=True, exist_ok=True)
    (text_dir / "latest.txt").write_text(build_plain_text(reg, latest, "ja", en_strings, reports))
    (text_dir / "latest.en.txt").write_text(build_plain_text(reg, latest, "en", en_strings, reports))
    print(f"Built ultra-lite ({total_pages} db pages x 2 langs), lite, archive, and text briefings")


if __name__ == "__main__":
    main()
