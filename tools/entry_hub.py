#!/usr/bin/env python3
"""Generate the Infosec Briefing Intelligence Navigation Hub and Terminal Boot markup.

Deterministic and idempotent: invoked by tools/publish-site.py on every build so
automated report updates always refresh the latest report link, cutoff timestamp,
and 3D scene anchor without erasing the landing page UI.
"""
from datetime import datetime
import html
import importlib.util
import json
from pathlib import Path
from urllib.parse import urlsplit


def _load_entry_icons():
    spec = importlib.util.spec_from_file_location(
        "entry_icons", Path(__file__).with_name("entry_icons.py")
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


entry_icons = _load_entry_icons()

esc = lambda s: html.escape(str(s), quote=True)


def render_hub_mesh() -> str:
    """Return decorative inline SVG network lines connecting the central hub and 6 orbital nodes."""
    return (
        '<svg class="ib-hub-mesh" viewBox="0 0 900 540" preserveAspectRatio="xMidYMid meet" '
        'aria-hidden="true" focusable="false">'
        '<g fill="none" stroke="currentColor">'
        # Subtle concentric orbital rings
        '<circle cx="450" cy="270" r="112" stroke-opacity=".34" stroke-width="1.2"/>'
        '<circle cx="450" cy="270" r="218" stroke-opacity=".24" stroke-width="1.2" stroke-dasharray="4 6"/>'
        # Outer hexagonal intelligence perimeter
        '<polygon points="450,58 724,154 724,386 450,482 176,386 176,154" '
        'stroke-opacity=".28" stroke-width="1.2"/>'
        # Radial vectors from central hub to each orbital node
        '<path d="M450 270L450 58 M450 270L724 154 M450 270L724 386 '
        'M450 270L450 482 M450 270L176 386 M450 270L176 154" '
        'stroke-opacity=".42" stroke-width="1.2"/>'
        # Precision axis ticks around center ring
        '<path d="M450 148v10 M450 382v10 M328 270h10 M562 270h10" '
        'stroke-opacity=".55" stroke-width="1.4"/>'
        '</g>'
        '<g fill="currentColor" fill-opacity=".48">'
        '<circle cx="450" cy="58" r="2.5"/>'
        '<circle cx="724" cy="154" r="2.5"/>'
        '<circle cx="724" cy="386" r="2.5"/>'
        '<circle cx="450" cy="482" r="2.5"/>'
        '<circle cx="176" cy="386" r="2.5"/>'
        '<circle cx="176" cy="154" r="2.5"/>'
        '</g>'
        '</svg>'
    )


def render_entry_hub(root: Path, site: Path, latest: dict) -> str:
    """Build the full <!-- entry-hub:start --> ... <!-- entry-hub:end --> block."""
    nav_cfg = json.loads((root / "content/entry-navigation.json").read_text(encoding="utf-8"))
    cutoff_dt = datetime.fromisoformat(latest["cutoff_jst"])
    cutoff_short = cutoff_dt.strftime("%m/%d %H:%M")
    cutoff_jst = cutoff_dt.strftime("%m/%d %H:%M JST")
    cutoff_full = cutoff_dt.strftime("%Y-%m-%d %H:%M JST")
    cutoff_iso = latest["cutoff_jst"]

    report_path = urlsplit(latest["site_report"]).path
    if report_path.endswith(".html"):
        report_path = report_path[:-5]
    en_report_exists = (site / (report_path.lstrip("/") + ".en.html")).is_file()
    report_en = report_path + ".en" if en_report_exists else report_path

    motion_cfg_path = root / "content/motion-reviews.json"
    motion_start = None
    if motion_cfg_path.exists():
        motion_map = json.loads(motion_cfg_path.read_text(encoding="utf-8"))
        rec = motion_map.get(report_path.lstrip("/") + ".html")
        if rec and "start" in rec:
            motion_start = str(rec["start"])
    motion_ja = f"/?lang=ja#{motion_start}" if motion_start else "/?lang=ja#1"
    motion_en = f"/?lang=en#{motion_start}" if motion_start else "/?lang=en#1"

    def resolve_href(node: dict, lang: str) -> str:
        dyn = node.get("dynamicHref")
        if dyn == "latest_report":
            return report_en if lang == "en" else report_path
        if dyn == "motion_latest":
            return motion_en if lang == "en" else motion_ja
        return node["href"][lang]

    def fmt(text: str) -> str:
        return text.replace("{date}", cutoff_short).replace("{date_jst}", cutoff_jst)

    ident = nav_cfg["identity"]
    nodes_html = []
    for node in nav_cfg["nodes"]:
        href_ja = resolve_href(node, "ja")
        href_en = resolve_href(node, "en")
        ja_title = fmt(node["ja"]["title"])
        en_title = fmt(node["en"]["title"])
        ja_meta = fmt(node["ja"]["meta"])
        en_meta = fmt(node["en"]["meta"])
        ja_aria = fmt(node["ja"]["aria"])
        en_aria = fmt(node["en"]["aria"])
        if node["className"] == "entry-library":
            cls = "entry-library"
        else:
            cls = f'ib-node ib-node--{node["slot"]} {node["className"]}'
            if node["slot"] == "center":
                cls += " ib-node--primary"
            if node["id"] == "ultralite":
                cls += " ib-node--ultralite"
        nodes_html.append(
            f'<li class="ib-hub-item ib-hub-item--{esc(node["slot"])}">'
            f'<a class="{esc(cls)}" href="{esc(href_ja)}" '
            f'data-node-id="{esc(node["id"])}" '
            f'data-entry-ja="{esc(ja_title)}" data-entry-en="{esc(en_title)}" '
            f'data-meta-ja="{esc(ja_meta)}" data-meta-en="{esc(en_meta)}" '
            f'data-entry-ja-label="{esc(ja_aria)}" data-entry-en-label="{esc(en_aria)}" '
            f'data-entry-ja-href="{esc(href_ja)}" data-entry-en-href="{esc(href_en)}" '
            f'aria-label="{esc(ja_aria)}">'
            f'<span class="ib-node-icon">{entry_icons.icon_use(node["icon"], "ib-icon")}</span>'
            f'<span class="ib-node-text">'
            f'<span class="ib-node-title">{esc(ja_title)}</span>'
            f'<span class="ib-node-meta">{esc(ja_meta)}</span>'
            f'</span>'
            f'</a></li>'
        )

    sec_html = []
    for item in nav_cfg["secondary"]:
        sec_html.append(
            f'<a class="ib-sec-link" href="{esc(item["href"]["ja"])}" '
            f'data-entry-ja="{esc(item["ja"])}" data-entry-en="{esc(item["en"])}" '
            f'data-entry-ja-href="{esc(item["href"]["ja"])}" data-entry-en-href="{esc(item["href"]["en"])}">'
            f'{esc(item["ja"])}</a>'
        )

    en_latest_link = (
        f'<a href="{esc(report_en)}" lang="en">Latest in English</a>'
        if en_report_exists
        else ""
    )

    boot = nav_cfg["boot"]
    boot_lines_html = "".join(
        f'<li class="ib-boot-line" data-boot-step="{idx}" '
        f'data-i18n-ja="{esc(line_ja)}" data-i18n-en="{esc(boot["en"]["lines"][idx])}">'
        f'{esc(line_ja)}</li>'
        for idx, line_ja in enumerate(boot["ja"]["lines"])
    )

    profiles = nav_cfg["profiles"]["ja"]
    profile_options = "".join(
        f'<option value="{esc(key)}">{esc(val)}</option>'
        for key, val in profiles.items()
    )

    sprite = entry_icons.render_sprite()
    mesh = render_hub_mesh()

    return (
        "<!-- entry-hub:start -->\n"
        f"{sprite}\n"
        '<div id="ib-boot" class="ib-boot" role="dialog" aria-modal="true" '
        'aria-labelledby="ib-boot-heading" hidden>\n'
        '  <div class="ib-boot-scan" aria-hidden="true"></div>\n'
        '  <div class="ib-boot-dots" aria-hidden="true"></div>\n'
        '  <div class="ib-boot-frame">\n'
        '    <div class="ib-boot-top">\n'
        '      <div class="ib-boot-brand">\n'
        '        <svg class="ib-boot-emblem" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">\n'
        '          <path fill="currentColor" d="M1 2h14v1H1zm0 1h1v9H1zm13 0h1v9h-1zM1 12h14v1H1zm5 2h4v1H6zM4 5h2v1H4zm0 2h4v1H4zm0 2h6v1H4z"/>\n'
        '          <rect class="ib-boot-pixel-pulse" x="11" y="5" width="2" height="2" fill="#a5f5bd"/>\n'
        '        </svg>\n'
        '        <div>\n'
        f'          <p id="ib-boot-heading" class="ib-boot-title">{esc(boot["ja"]["heading"])}</p>\n'
        f'          <p class="ib-boot-sub">{esc(boot["ja"]["sub"])}</p>\n'
        '        </div>\n'
        '      </div>\n'
        f'      <button type="button" id="ib-boot-skip" class="ib-boot-skip" '
        f'data-i18n-ja="{esc(boot["ja"]["skip"])}" data-i18n-en="{esc(boot["en"]["skip"])}" '
        f'data-label-ja="{esc(boot["ja"]["skip_label"])}" data-label-en="{esc(boot["en"]["skip_label"])}" '
        f'aria-label="{esc(boot["ja"]["skip_label"])}">{esc(boot["ja"]["skip"])}</button>\n'
        '    </div>\n'
        f'    <ul class="ib-boot-log" id="ib-boot-log" aria-live="polite">{boot_lines_html}</ul>\n'
        '    <div class="ib-boot-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="ib-boot-progress">\n'
        '      <span class="ib-boot-meter-label">LOAD</span>\n'
        '      <span class="ib-boot-blocks" id="ib-boot-blocks" aria-hidden="true">[····················]</span>\n'
        '      <span class="ib-boot-pct" id="ib-boot-pct">000%</span>\n'
        '    </div>\n'
        f'    <p class="ib-boot-ready" id="ib-boot-ready">{esc(boot["ja"]["ready"])} <span class="ib-boot-cursor" aria-hidden="true">█</span></p>\n'
        '  </div>\n'
        '</div>\n'
        '<div class="cover ib-hub-shell" id="cover">\n'
        '  <picture class="entry-backdrop" aria-hidden="true">\n'
        '    <source media="(max-width:600px)" srcset="./images/entry-map-768.webp">\n'
        '    <img src="./images/entry-map-1440.webp" width="1439" height="810" alt="" loading="lazy" decoding="async" fetchpriority="low" draggable="false">\n'
        '  </picture>\n'
        '  <div class="ib-hub-frame">\n'
        '    <header class="ib-hub-header">\n'
        '      <div class="ib-brand">\n'
        f'        <h1 class="ib-brand-title">{esc(ident["title"])}</h1>\n'
        f'        <p class="ib-brand-sub" data-i18n-ja="{esc(ident["ja"]["subtitle"])}" data-i18n-en="{esc(ident["en"]["subtitle"])}">{esc(ident["ja"]["subtitle"])}</p>\n'
        '      </div>\n'
        '      <div class="ib-hub-meta">\n'
        f'        <p class="ib-cutoff"><span class="ib-cutoff-label" data-i18n-ja="{esc(ident["ja"]["latest_prefix"])}" data-i18n-en="{esc(ident["en"]["latest_prefix"])}">{esc(ident["ja"]["latest_prefix"])}</span> '
        f'<time datetime="{esc(cutoff_iso)}">{esc(cutoff_full)}</time></p>\n'
        '        <div class="ib-hub-controls">\n'
        f'          <div class="ib-lang-switch" role="group" aria-label="{esc(ident["ja"]["lang_label"])} / {esc(ident["en"]["lang_label"])}">\n'
        f'            {entry_icons.icon_use("language", "ib-util-icon")}\n'
        '            <a class="ib-lang-btn" href="/?lang=ja" data-lang-choice="ja" aria-current="true">JA</a>\n'
        '            <a class="ib-lang-btn" href="/?lang=en" data-lang-choice="en">EN</a>\n'
        '          </div>\n'
        '          <label class="ib-profile-wrap">\n'
        f'            {entry_icons.icon_use("profile", "ib-util-icon")}\n'
        f'            <span class="ib-sr-only" data-i18n-ja="{esc(ident["ja"]["profile_label"])}" data-i18n-en="{esc(ident["en"]["profile_label"])}">{esc(ident["ja"]["profile_label"])}</span>\n'
        f'            <select id="ib-profile-select" class="ib-profile-select" aria-label="{esc(ident["ja"]["profile_label"])} / {esc(ident["en"]["profile_label"])}">{profile_options}</select>\n'
        '          </label>\n'
        '        </div>\n'
        '      </div>\n'
        '    </header>\n'
        f'    <nav class="ib-hub-nav entry-links" id="ib-hub-nav" aria-label="{esc(ident["ja"]["hub_nav_label"])} / {esc(ident["en"]["hub_nav_label"])}">\n'
        f'      {mesh}\n'
        f'      <ul class="ib-hub-grid">{"".join(nodes_html)}</ul>\n'
        '    </nav>\n'
        '    <footer class="ib-hub-footer">\n'
        f'      <nav class="ib-secondary-nav" aria-label="{esc(ident["ja"]["secondary_nav_label"])} / {esc(ident["en"]["secondary_nav_label"])}">{"".join(sec_html)}'
        '<button type="button" class="ib-sec-link ib-cookie-trigger" data-privacy-open data-i18n-ja="Cookie設定" data-i18n-en="Cookie settings">Cookie設定</button>'
        '</nav>\n'
        f'      <!-- english-entry:start --><nav class="english-entry" aria-label="English research"><a href="/en/" lang="en">English briefings</a>{en_latest_link}</nav><!-- english-entry:end -->\n'
        '    </footer>\n'
        '  </div>\n'
        '</div>\n'
        "<!-- entry-hub:end -->\n"
    )
