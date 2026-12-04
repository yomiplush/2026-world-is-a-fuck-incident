#!/usr/bin/env python3
"""Apply canonical identity and discovery metadata to the generated static site.
Run after every page builder. No network or third-party dependencies.
"""
import html
from functools import lru_cache
import json
import re
from datetime import datetime, timezone
from email.utils import format_datetime
from html.parser import HTMLParser
from pathlib import Path
import importlib.util

def sibling(name):
    spec=importlib.util.spec_from_file_location(name,Path(__file__).with_name(name+".py"))
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
    return module

research_scope=sibling("research_scope")
impact_pages=sibling("impact_pages")
advisory_details=sibling("advisory_details")
article_languages=sibling("article_languages")
monthly_pages=sibling("monthly_pages")
from urllib.parse import urlsplit, urlunsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'site'
CONFIG = json.loads((ROOT/'content/site.json').read_text())
ENGLISH_SEO = json.loads((ROOT/'content/english-seo.json').read_text())
PUBLICATION_DATES = json.loads((ROOT/'content/publication-dates.json').read_text())
BASE = CONFIG['base_url']
LATEST = json.loads((ROOT/'data/latest.json').read_text())
REPO = 'https://github.com/yomiplush/2026-world-is-a-fuck-incident/'
OLD_HOSTS = {'infosec-briefing.yomiplush.dev','www.infosec-briefing.yomiplush.dev','infosec-briefing.net'}
LANGUAGE_ROWS = json.loads((ROOT/'content/site-languages.json').read_text())['languages']
LANGUAGES = [(row['html'],row['native']) for row in LANGUAGE_ROWS]
LANGUAGE_CODES = {row['html']:row['code'] for row in LANGUAGE_ROWS}
esc = lambda s: html.escape(str(s), quote=True)

def clean_url(url):
    u=urlsplit(url)
    if u.scheme and u.scheme not in ('http','https'):return url
    if u.netloc and u.netloc not in OLD_HOSTS | {urlsplit(BASE).netloc}:return url
    path=u.path
    if path.endswith('/index.html'):path=path[:-10]
    elif path.endswith('.html'):path=path[:-5]
    if path=='./index':path='./'
    if path=='/privacypolicy':path='/privacypolicy/'
    if u.netloc:return urlunsplit(('https',urlsplit(BASE).netloc,path or '/',u.query,u.fragment))
    return urlunsplit(('', '', path, u.query, u.fragment))

def canonical(file):
    relative=file.relative_to(SITE).as_posix()
    url=clean_url(BASE+relative)
    if relative=='tailworm.html':url+='?lang=ja'
    return url

class Info(HTMLParser):
    def __init__(self,text):
        super().__init__();self.title='';self.description='';self.language='ja';self.in_title=False;self.sources=[];self.noindex=False;self.feed(text)
    def handle_starttag(self,t,a):
        a=dict(a)
        if t=='title':self.in_title=True
        if t=='html':self.language=a.get('lang','ja')
        if t=='meta' and a.get('name')=='description':self.description=a.get('content','')
        if t=='meta' and a.get('name','').lower() in ('robots','googlebot'):
            directives={part.strip().lower() for part in a.get('content','').split(',')}
            self.noindex=self.noindex or bool(directives & {'noindex','none'})
        if t=='a' and a.get('href','').startswith('https://') and urlsplit(a['href']).netloc not in OLD_HOSTS | {urlsplit(BASE).netloc}:self.sources.append(a['href'])
    def handle_endtag(self,t):
        if t=='title':self.in_title=False
    def handle_data(self,data):
        if self.in_title:self.title+=data

def shell(title,description,body):
    return f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{esc(title)} | Infosec Briefing</title><meta name="description" content="{esc(description)}"><link rel="stylesheet" href="/update.css"><link rel="stylesheet" href="/daily.css"><link rel="stylesheet" href="/privacy.css"><script defer src="/privacy.js"></script></head><body><a class="skip" href="#content">本文へ</a><main id="content"><nav class="global"><a href="/">モーション</a><a href="{esc(clean_url(LATEST['site_report']))}">最新レポート</a><a href="/search">検索</a><a href="/database">調査データ</a><a href="/ultra-lite/">超軽量版</a><a href="/impact">現実への影響</a><a href="/timeline">日付別</a><a href="/about">編集方針</a></nav>{body}</main></body></html>'''

def language_select(rows,current,label):
    options=''.join(f'<option value="{esc(row["url"])}" data-code="{esc(row["code"])}"'+(' selected' if row['code']==current else '')+f'>{esc(row["native"])}</option>' for row in rows)
    if current is None:options='<option value="" selected disabled>—</option>'+options
    links=' · '.join(f'<a href="{esc(row["url"])}" lang="{esc(row.get("html",row["code"]))}">{esc(row["native"])}</a>' for row in rows)
    return f'<div class="language-select-control"><label>{esc(label)}<select data-language-navigation>{options}</select></label><noscript><p>{links}</p></noscript></div>'

def database_choices():
    return [dict(row,url='/database' if row['code']=='ja' else '/database.'+row['code']) for row in LANGUAGE_ROWS if (SITE/('database.html' if row['code']=='ja' else 'database.'+row['code']+'.html')).is_file()]

def extra_pages():
    about='''<header><p class="kicker">ABOUT / EDITORIAL POLICY</p><h1>このサイトと、情報の読み方。</h1><p class="intro">Infosec Briefingは、インシデント・脆弱性と対策を、公開一次資料から整理する独立した調査サイトです。</p></header>
<section><h2>運営・お問い合わせ</h2><p>運営・編集：YomiPlush（yomiplush）。開発元、行政機関、被害企業の公式発表を代行するサイトではありません。</p><p><a href="https://github.com/yomiplush">運営者のGitHub</a> · <a href="mailto:contact@yomiplush.dev">contact@yomiplush.dev</a> · <a href="/privacypolicy/">プライバシーポリシー</a></p></section>
<section><h2>確認する資料</h2><p>ベンダーの勧告、公式リリース、公開ソースコード、JVN・JPCERT/CC・IPA、NVDやGitHub Advisory Databaseなどを照合します。二次報道は手がかりとして扱い、重要な条件や対策は一次資料へ戻って確認します。</p><p>収集と整理にはAI支援を用います。出典、対象条件、不明点を記載し、必要に応じて訂正します。製品の利用環境によって影響は異なるため、最終的には公式の案内と実際の稼働版を確認してください。</p></section>
<section><h2>時刻と件数の意味</h2><p>各レポートの「基準時刻」は調査対象の区切りです。ページの公開時刻や事件の発生時刻ではありません。実際の取得は基準時刻後になることがあり、その時点の本文を保存します。</p><p>発生・検知・公表・DB登録・改訂・取得を区別します。公開時刻を確認できない同日資料は参考情報として分けます。脆弱性件数、勧告件数、論点の数を、そのまま被害事件の数にはしません。</p></section>
<section><h2>修正と復旧の確認</h2><p>ソースコードへの修正、修正版の提供、利用環境への配置、侵害調査、サービス復旧はそれぞれ異なる段階です。予定を実施済みとせず、最低修正版が不明なときは不明と記します。</p></section>
<section><h2>訂正と原本</h2><p>調査対象時刻ごとの記録を残し、新しいレポートから前回の記録へ戻れるようにします。URL・取得日時・保存本文のSHA-256・失敗した取得を公開し、後から照合できる形にします。取得原本には各権利者の権利があり、本サイト独自のライセンスへ読み替えません。</p><p>誤りや分かりにくい表現は、出典と該当ページを添えて<a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/issues">GitHub Issues</a>またはメールでお知らせください。公開の場に認証情報や未公表の個人情報を記載しないでください。</p></section>'''
    about += '''<section id="research-open-source"><h2>Research & Open Source（研究とオープンソース）</h2><p>Infosec Briefingは、開発者、運用担当者、独立研究者が公開セキュリティ情報の条件と根拠を確認できるようにするプロジェクトです。日付別レポート、構造化JSON、出典付きモーション図で、DB登録、脆弱性、侵害被害の混同を減らすことを目指します。</p><p>一次資料で確認できた事実、当事者・研究者が報告した内容、未確認の条件を区別します。NVDの未解析記録やGHSAのunreviewed記録を、悪用や被害の確認とは扱いません。取得失敗や修正版不明も明記します。</p><p>コードと独自文書はMITライセンスで公開しています。取得した第三者資料の権利は各提供元に帰属します。リポジトリの原本、マニフェスト、索引、検証スクリプトを使って、出典と集計を独立に点検できます。</p><p><a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/">公開リポジトリ</a> · <a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/LICENSE">MITライセンス</a> · <a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-methodology.ja.md" lang="ja">研究資料と再現手順</a> · <a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-methodology.md" lang="en">English</a> · <a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/latest.json">構造化データへの入口</a></p></section>
<section id="research-methodology"><h2>研究方法</h2><p>収集：固定したUTC窓でNVDのpublishedとlastModifiedを別々に照会し、ページを取得します。例えばsnapshot-1847.pyはGHSAのpublishedとmodifiedをreviewed・unreviewed・malware別に取得し、Linkヘッダーで次ページを追います。収集・索引生成・ハッシュ照合にはスクリプトがありますが、論点選定や一次資料の解釈をすべて自動化したものではありません。</p><p>照合・分類：CVEとGHSA ID、参照URL、開発元の勧告・リリース・公開コードを照合し、影響条件と修正状況の差を記録します。IDの集合の重なりを調べ、公開・改訂やNVD・GHSAを単純加算しません。論点はdelta、scope-complement、reference-onlyに分類します。これは編集上の区分で、危険度や確度の点数ではありません。</p><p>時刻・完全性：公表、DB登録、改訂、取得、修正提供、復旧を分けます。JST表示とUTC窓を記録し、境界の重複に注意します。SHA-256の対象はマニフェストごとに異なります。10月27日18:47の主収集は展開後本文、当事者資料は保存バイト列、広域収集は両方です。10月29日の独立証拠マニフェストはgzip圧縮後を含む保存バイト列です。ハッシュ一致は保存内容の整合性を示し、主張の正しさを証明しません。</p><p>限界：取得は基準時刻後の現行改訂であり、再取得で過去の本文を復元できるとは限りません。API制限、取得失敗、本文のないJavaScript画面、anti-botページ、公開時刻不明、出典間の不一致、未再精査の過去行を留保します。網羅的な被害統計ではなく、未掲載やKEV非掲載は安全の証明ではありません。</p><ul><li><a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-methodology.ja.md" lang="ja">手順・検証コマンドと制約</a> · <a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-methodology.md" lang="en">English</a></li><li><a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/tools/intel/snapshot-1847.py">収集スクリプト（固定窓の例）</a></li><li><a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/tools/intel/verify-1847.py">オフライン検証スクリプト</a></li><li><a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-10-27-1847/collection-summary.json">取得マニフェスト</a></li><li><a href="https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/tests/evidence_manifest_test.py">最新調査の証拠検証テスト</a></li></ul></section>
<section id="sustainability"><h2>継続的な開発・研究への支援</h2><p>寄付は、オープンソース開発、研究インフラ、保守、公開技術資料の継続を支えます。</p><p><a href="https://github.com/sponsors/yomiplush">GitHub Sponsorsで支援</a></p></section>
'''
    (SITE/'about.html').write_text(shell('このサイト・編集方針と訂正窓口','一次情報の選び方、基準時刻・取得時刻・件数の読み方、AI支援、運営者と訂正窓口を説明します。',about))
    register=json.loads((ROOT/'data'/LATEST['incident_register']).read_text())
    cutoff=datetime.fromisoformat(LATEST['cutoff_jst']).strftime('%Y-%m-%d %H:%M JST')
    kinds={'delta':'今回確認した登録・勧告の更新','scope-complement':'既存事案の対応・条件の補完','reference-only':'公開時刻などが未確定の参考情報'}
    body=impact_pages.tabs('database')+f'<header><p class="kicker">RESEARCH DATABASE</p><h1>インシデント・脆弱性の調査データ</h1><p class="intro">影響条件と対策を、一次資料へ戻って確認できる一覧です。</p><p class="date">最新の調査基準：{esc(cutoff)}。論点の数は新しい被害事件の件数ではありません。</p><p><a href="{esc(clean_url(LATEST["site_report"]))}">忙しい人向けの最新レポート →</a> · <a href="/about">収集・編集方針</a> · <a href="/feed.xml">更新RSS</a></p></header>'
    scope_path=ROOT/"data"/LATEST["incident_register"]
    body+=research_scope.intro(register,scope_path,"ja")
    for scope,rows in research_scope.groups(register,scope_path):
        label=research_scope.labels("ja")[scope]
        body+=f'<section id="scope-{scope}"><h2>{label} · {len(rows)}論点</h2>'
        for row in rows:
            sources=' / '.join(f'<a href="{esc(s["url"])}">{esc(s["name"])}</a>' for s in row['sources'])
            body+=f'<article id="{esc(row["id"])}"><p class="event-type">{esc(kinds[row["kind"]])} · {esc(row["time"])}</p><h3>{esc(row["title"])}</h3><p>{esc(row["body"])}</p><p class="action"><strong>確認すること：</strong>{esc(row["action"])}</p>{advisory_details.render(row,esc)}{research_scope.reason(register,scope_path,row,"ja")}<p class="sources">{sources}</p></article>'
        body+='</section>'
    body+='<section><h2>機械可読データと取得原本</h2><p>JSONの条件・留保もあわせて確認してください。網羅的な全世界の被害統計ではありません。</p><ul>'
    for key in ('incident_register','collection_summary','vendor_summary'):
        if LATEST.get(key):
            p='data/'+LATEST[key];body+=f'<li><a href="{REPO}blob/main/{esc(p)}">{esc(p)}</a></li>'
    body+='</ul><h2>過去の調査</h2><ul>'
    for p in sorted((ROOT/'data').glob('*/incident-register.json'),reverse=True):
        if p.parent.name.endswith('-vendors'):continue
        r=json.loads(p.read_text());report=r.get('report',{}).get('path')
        label=r.get('cutoff_jst',r.get('cutoff',p.parent.name))
        body+=f'<li><a href="{REPO}blob/main/{p.relative_to(ROOT)}">{esc(label)}：構造化記録</a>'+(f' · <a href="/{esc(report.removesuffix(".html"))}">読むレポート</a>' if report else '')+'</li>'
    body+='</ul></section>'
    body=body.replace('</header>', '<p><a href="/data/latest.json" download>現在の調査データをJSONで取得</a> · <a href="/languages">保存したAI翻訳を読む</a></p></header>',1)
    (SITE/'data').mkdir(exist_ok=True)
    public={k:register[k] for k in ('cutoff','cutoff_jst','counts','collection_scope','kev','caveats','records') if k in register}
    public['research_scope']=research_scope.decisions(register,scope_path)
    (SITE/'data/research-scope.json').write_text(json.dumps(research_scope.export(register,scope_path),ensure_ascii=False,indent=2)+'\n')
    public['source_register']=REPO+'blob/main/data/'+LATEST['incident_register']
    public['note']='Curated topic groups; not a worldwide incident count. See original evidence and caveats.'
    (SITE/'data/latest.json').write_text(json.dumps(public,ensure_ascii=False,indent=2)+'\n')
    body=body.replace('</header>',language_select(database_choices(),'ja','言語')+'</header>',1)
    (SITE/'database.html').write_text(shell('インシデント・脆弱性の調査データと対策一覧','一次資料付きの調査データ。影響条件、対策、修正・復旧の状態を確認し、時刻別のJSONと取得原本へ戻れます。',body))
    if LATEST.get('impact_register'):impact_pages.build(ROOT,LATEST,shell,esc)
    (SITE/'404.html').write_text(shell('ページが見つかりません','ページが見つかりません。最新レポート、日付別の記録、調査データからお探しください。','<header><p class="kicker">404 / NOT FOUND</p><h1>ページが見つかりません。</h1><p>URLが変わったか、このページは公開されていません。</p><p><a href="/database">調査データから探す</a> · <a href="/timeline">日付から読む</a> · <a href="/">トップへ</a></p></header>').replace('</head>','<meta name="robots" content="noindex,follow"></head>'))

def root_reading(text):
    text=re.sub(r'<!-- english-entry:start -->.*?<!-- english-entry:end -->\n?','',text,flags=re.S)
    text=re.sub(r'<!-- reading:start -->.*?<!-- reading:end -->\n?','',text,flags=re.S)
    label=datetime.fromisoformat(LATEST['cutoff_jst']).strftime('%m/%d %H:%M JST')
    # Rebuild a native navigation group so entrance links never collide with icons.
    report=urlsplit(LATEST['site_report']).path
    text=re.sub(r'<nav class="entry-links"[^>]*>.*?</nav>\n?','',text,flags=re.S)
    text=re.sub(r'<a class="entry-(?:latest|impact|motion)"[^>]*>.*?</a>\n?','',text,flags=re.S)
    copy=json.loads((ROOT/'content/entry-languages.json').read_text())
    def entry_link(kind,href,label_key=None):
        attrs=''
        for code in ('ja','en'):
            value=copy[code][kind].replace('{date}',label.removesuffix(' JST'))
            attrs+=f' data-entry-{code}="{esc(value)}"'
            if label_key:attrs+=f' data-entry-{code}-label="{esc(copy[code][label_key].replace("{date}",label))}"'
            target=href
            if code=='en':
                if href.startswith('/?lang=ja'):target=href.replace('lang=ja','lang=en',1)
                elif href=='/ultra-lite/':target='/ultra-lite/en/'
                elif (SITE/(href.lstrip('/')+'.en.html')).is_file():target=href+'.en'
            attrs+=f' data-entry-{code}-href="{esc(target)}"'
        return f'<a class="entry-{kind}" href="{esc(href)}"{attrs}'+(f' aria-label="{esc(copy["ja"][label_key].replace("{date}",label))}"' if label_key else '')+'>'+esc(copy['ja'][kind].replace('{date}',label.removesuffix(' JST')))+'</a>'
    link=entry_link('search','/search','search_label')
    link+=entry_link('latest',report,'latest_label')
    config=ROOT/'content/motion-reviews.json'
    motion=json.loads(config.read_text()).get(report.lstrip('/')+'.html') if config.exists() else None
    if motion:link+=entry_link('motion','/?lang=ja#'+str(motion['start']))
    link+=entry_link('ultralite','/ultra-lite/','ultralite_label')
    link+=entry_link('impact','/impact','impact_label')
    group='<nav class="entry-links" aria-label="最新の調査資料 / Latest research">'+link+'</nav>\n'
    english_report=SITE/(report.lstrip('/')+'.en.html')
    english_latest=(f'<a href="{esc(report)}.en" lang="en">Latest in English</a>' if english_report.exists() else '')
    group+='<!-- english-entry:start --><nav class="english-entry" aria-label="English research"><a href="/en/" lang="en">English briefings</a>'+english_latest+'</nav><!-- english-entry:end -->\n'
    text=re.sub(r'(<a class="entry-library"[^>]*>.*?</a>)\n?',lambda m:m[1]+'\n'+group,text,flags=re.S)
    text=text.replace('<title>'+Info(text).title+'</title>','<title>インシデント・脆弱性と対策 | Infosec Briefing</title>')
    text=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="'+esc(CONFIG['description']+' 最新調査：'+label)+'">',text)
    return text

def english_hub():
    """Publish a static research entrance using only complete English pages."""
    copy=ENGLISH_SEO['hub']
    report=clean_url(urlsplit(LATEST['site_report']).path)+'.en'
    latest=SITE/(report.lstrip('/')+'.html')
    intro=''
    if latest.is_file():
        article=Info(latest.read_text())
        cutoff=datetime.fromisoformat(LATEST['cutoff_jst'])
        intro=f'<section><h2>Latest research briefing</h2><p><a href="{esc(report)}">{esc(article.title)}</a></p><p>{esc(article.description)}</p><p>Research cutoff: <time datetime="{esc(LATEST["cutoff_jst"])}">{cutoff:%B %d, %Y, %H:%M} JST</time>. This is the research cutoff, not the publication time.</p></section>'
    sections=[('/database.en','Vulnerability and incident research','Check affected products, conditions, mitigations, and the evidence behind each record.'),('/months.en','Monthly research archive','Browse October and November reviews, including multiple updates on the same day.'),('/impact.en','Real-world impact','Review operational disruption, data exposure claims, and recovery status.'),('/timeline.en','Daily incident reports','Follow dated research records and return to their original sources.'),('/briefing.en','Visual briefing transcript','Read the full incident narrative without playing the motion graphics.'),('/tailworm.en','Tailworm research','Review the historical findings, affected boundaries, and response conditions.'),('/about.en','Editorial policy and methodology','Learn who maintains the site, how sources are checked, and how to request corrections.')]
    cards=''.join(f'<section><h2><a href="{route}">{title}</a></h2><p>{description}</p></section>' for route,title,description in sections if (SITE/(route.lstrip('/')+'.html')).is_file())
    page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{esc(copy['title'])}</title><meta name="description" content="{esc(copy['description'])}"><link rel="stylesheet" href="/update.css"><link rel="stylesheet" href="/daily.css"><link rel="stylesheet" href="/privacy.css"><script defer src="/privacy.js"></script></head><body><a class="skip" href="#content">Skip to content</a><main id="content"><nav class="global" aria-label="Site navigation"><a href="/en/" aria-current="page">English briefings</a><a href="/?lang=en">Visual briefing</a><a href="/">日本語 / Japanese</a><a href="/feed.en.xml">English RSS</a></nav><header><p class="kicker">INFOSEC BRIEFING / INDEPENDENT RESEARCH</p><h1>{esc(copy['heading'])}</h1><p class="intro">{esc(copy['description'])}</p></header>{intro}{cards}<section><h2>Evidence before conclusions</h2><p>We distinguish publication, observed exploitation, patch availability, and recovery. Dated reports retain their historical context; check the latest report and vendor guidance for current actions. These records are curated research, not a worldwide count of incidents.</p><p><a href="/about.en">Editorial policy and corrections</a> · <a href="/feed.en.xml">Subscribe to English updates via RSS</a></p></section></main></body></html>'''
    path=SITE/'en/index.html';path.parent.mkdir(exist_ok=True)
    path.write_text(metadata(path,page))

def publication_dates(url):
    """Accept documented, timezone-aware publication dates; never infer cutoffs."""
    record=PUBLICATION_DATES.get(urlsplit(url).path,{})
    values={}
    for field in ('published','modified'):
        if field not in record:continue
        value=record[field]
        parsed=datetime.fromisoformat(value)
        if parsed.tzinfo is None:raise ValueError('Publication dates require a timezone: '+url)
        values[field]=value
    if 'modified' in values and 'published' not in values:
        raise ValueError('A modified date requires a documented publication date: '+url)
    if 'modified' in values and datetime.fromisoformat(values['modified'])<datetime.fromisoformat(values['published']):
        raise ValueError('Modification predates publication: '+url)
    return values

@lru_cache(maxsize=1)
def database_alternates():
    # Parse each language once per build; do not reparse every page for every alternate.
    return [(Info(path.read_text()).language,canonical(path)) for path in sorted(SITE.glob('database*.html')) if path.name=='database.html' or path.name.startswith('database.')]

def metadata(file,text):
    relative=file.relative_to(SITE).as_posix()
    copy=ENGLISH_SEO['pages'].get(relative)
    if copy:
        text=re.sub(r'<title>.*?</title>',lambda m:'<title>'+esc(copy['title'])+'</title>',text,count=1,flags=re.S)
        text=re.sub(r'<meta name="description" content="[^"]*">',lambda m:'<meta name="description" content="'+esc(copy['description'])+'">',text,count=1)
    relative_early=file.relative_to(SITE).as_posix()
    is_low_bandwidth=relative_early.startswith(('ultra-lite/','lite/'))
    if (file.name != 'index.html' or file.parent != SITE) and not is_low_bandwidth:
        if '/language-preference.js' not in text:
            text=re.sub(r'(<head\b[^>]*>)',r'\1<script defer src="/language-preference.js"></script>',text,count=1)
    # Public contact information must remain readable without CDN-injected JS.
    # Cloudflare documents these comments as a per-address opt-out.
    text=re.sub(r'<!--email_off-->(.*?)<!--/email_off-->',r'\1',text,flags=re.S)
    text=re.sub(r'<a\b[^>]*href=["\']mailto:[^"\']+["\'][^>]*>.*?</a>',
                lambda m:'<!--email_off-->'+m[0]+'<!--/email_off-->',text,flags=re.S|re.I)
    # The block can be regenerated repeatedly without accumulating metadata.
    text=re.sub(r'<link\b[^>]*\brel=["\'](?:icon|shortcut icon)["\'][^>]*>','',text,flags=re.I)
    text=re.sub(r'<link rel="stylesheet" href="/publishing.css">','',text)
    text=re.sub(r'<!-- publication:start -->.*?<!-- publication:end -->\n?','',text,flags=re.S)
    # Canonical/OG/alternate values are wholly owned by this publisher.
    text=re.sub(r'<link\b[^>]*\brel=["\'](?:canonical|alternate)["\'][^>]*>','',text,flags=re.I)
    text=re.sub(r'<meta\b[^>]*(?:property=["\'](?:og:|article:)[^"\']+["\']|name=["\']twitter:[^"\']+["\'])[^>]*>','',text,flags=re.I)
    info=Info(text);url=canonical(file);relative=file.relative_to(SITE).as_posix()
    text=re.sub(r'<!-- english-home:start -->.*?<!-- english-home:end -->','',text,flags=re.S)
    if info.language=='en' and relative!='en/index.html':
        text=re.sub(r'(<nav\b[^>]*>)',r'\1<!-- english-home:start --><a href="/en/">English briefings</a> · <!-- english-home:end -->',text,count=1)
    if relative!='404.html' and not info.noindex:
        text=re.sub(r'<meta\b[^>]*name=["\']robots["\'][^>]*>','',text,flags=re.I)
    is_root=relative=='index.html';is_article=relative.startswith(('update-','tailworm'));is_english=info.language=='en'
    webpage_type='AboutPage' if relative=='about.html' else ('CollectionPage' if relative in ('database.html','timeline.html','impact.html') else 'WebPage')
    org={'@type':'Person','@id':BASE+'about#operator','name':CONFIG['operator'],'url':CONFIG['operator_url']}
    webpage={'@type':webpage_type,'@id':url+'#page','url':url,'name':info.title,'description':info.description,'inLanguage':info.language,'isPartOf':{'@id':BASE+'#website'}}
    graph=[{'@type':'WebSite','@id':BASE+'#website','url':BASE,'name':CONFIG['name'],'alternateName':CONFIG['alternate_name'],'publisher':{'@id':org['@id']}},org,webpage]
    if not is_root:
        graph.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Infosec Briefing','item':BASE+('en/' if is_english else '')},{'@type':'ListItem','position':2,'name':info.title,'item':url}]})
    text=re.sub(r'<!-- publication-dates:start -->.*?<!-- publication-dates:end -->','',text,flags=re.S)
    if is_article:
        article={'@type':'Article','@id':url+'#article','headline':info.title,'description':info.description,'mainEntityOfPage':{'@id':url+'#page'},'inLanguage':info.language,'author':{'@id':org['@id']},'publisher':{'@id':org['@id']},'image':[BASE+CONFIG['image']],'citation':list(dict.fromkeys(info.sources))}
        dates=publication_dates(url)
        date_labels={'published':('datePublished','Published' if is_english else '公開'),'modified':('dateModified','Updated' if is_english else '更新')}
        visible=[]
        for field,value in dates.items():
            schema_key,label=date_labels[field];article[schema_key]=value
            visible.append(f'{label}: <time datetime="{esc(value)}">{esc(value)}</time>')
        if visible:
            credit='<!-- publication-dates:start --><p class="publication-dates">'+' · '.join(visible)+'</p><!-- publication-dates:end -->'
            text=text.replace('</header>',credit+'</header>',1) if '</header>' in text else text.replace('</main>',credit+'</main>',1)
        graph.append(article)
    if relative=='database.html':
        graph.append({'@type':'Dataset','@id':url+'#dataset','name':'Infosec Briefing 調査記録','description':info.description,'url':url,'creator':{'@id':org['@id']},'distribution':[{'@type':'DataDownload','encodingFormat':'application/json','contentUrl':BASE+'data/latest.json'}],'isAccessibleForFree':True})
    tags=([] if is_low_bandwidth else ['<link rel="stylesheet" href="/publishing.css">'])+[f'<meta property="og:site_name" content="{esc(CONFIG["name"])}">',f'<meta property="og:title" content="{esc(info.title)}">',f'<meta property="og:description" content="{esc(info.description)}">',f'<meta property="og:url" content="{esc(url)}">',f'<meta property="og:type" content="{"article" if is_article else "website"}">',f'<meta property="og:image" content="{BASE}{CONFIG["image"]}">',f'<meta property="og:image:width" content="{CONFIG["image_width"]}">',f'<meta property="og:image:height" content="{CONFIG["image_height"]}">','<meta name="twitter:card" content="summary_large_image">',f'<meta name="twitter:title" content="{esc(info.title)}">',f'<meta name="twitter:description" content="{esc(info.description)}">',f'<meta name="twitter:image" content="{BASE}{CONFIG["image"]}">',f'<link rel="canonical" href="{esc(url)}">','<link rel="alternate" type="application/rss+xml" title="Infosec Briefing 更新" href="/feed.xml">','<link rel="icon" type="image/svg+xml" href="/favicon.svg">']
    if is_english:
        tags=[tag.replace('title="Infosec Briefing 更新" href="/feed.xml"','title="Infosec Briefing — English updates" href="/feed.en.xml"') for tag in tags]
    if relative=='database.html' or relative.startswith('database.'):
        for language,href in database_alternates():
            tags.append(f'<link rel="alternate" hreflang="{esc(language)}" href="{esc(href)}">')
        tags.append(f'<link rel="alternate" hreflang="x-default" href="{BASE}database">')
    if relative=='languages.html' or relative=='database.html' or relative.startswith('database.'):
        tags.append('<script src="/language-select.js?v=20261026major" defer></script>')
    if relative in ('briefing.html','briefing.en.html'):
        tags.extend([f'<link rel="alternate" hreflang="ja" href="{BASE}briefing">',f'<link rel="alternate" hreflang="en" href="{BASE}briefing.en">',f'<link rel="alternate" hreflang="x-default" href="{BASE}briefing">'])
    if relative!='404.html' and not info.noindex:tags.append('<meta name="robots" content="index,follow,max-image-preview:large">')
    if relative.startswith('tailworm'):
        for lang,_ in LANGUAGES:
            code=LANGUAGE_CODES[lang]
            href=BASE+('tailworm?lang=ja' if code=='ja' else 'tailworm.'+code)
            tags.append(f'<link rel="alternate" hreflang="{lang}" href="{href}">')
        tags.append(f'<link rel="alternate" hreflang="x-default" href="{BASE}tailworm">')
    schema=json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    tags.append('<script type="application/ld+json">'+schema+'</script>')
    text=text.replace('</head>','<!-- publication:start -->\n'+'\n'.join(tags)+'\n<!-- publication:end -->\n</head>')
    if not is_root and not is_low_bandwidth and relative!='404.html' and not is_english and not relative.startswith('database.') and not relative.startswith('impact.'):
        text=re.sub(r'<!-- editorial:start -->.*?<!-- editorial:end -->','',text,flags=re.S)
        credit='<footer class="editorial-credit"><p>編集・調査：<a href="/about">YomiPlush / Infosec Briefing</a> · <a href="/about">編集方針・訂正窓口</a> · <a href="/database">調査データ</a> · <a href="/feed.xml">RSS</a></p></footer>'
        text=text.replace('</body>','<!-- editorial:start -->'+credit+'<!-- editorial:end --></body>')
    text=re.sub(r'<!-- language-nav:start -->.*?<!-- language-nav:end -->','',text,flags=re.S)
    if not is_low_bandwidth and relative!='404.html' and not is_english and not relative.startswith('database.') and not relative.startswith('impact.'):
        nav='<a href="/languages">言語 / Languages</a>'
        if is_root:
            text=text.replace('<nav aria-label="読む資料">','<nav aria-label="読む資料"><!-- language-nav:start -->'+nav+' · <!-- language-nav:end -->',1)
        else:
            text=text.replace('</nav>','<!-- language-nav:start -->'+nav+'<!-- language-nav:end --></nav>',1)
    # Only links to our HTML pages change. JS/CSS/media and primary-source URLs stay intact.
    text=re.sub(r'\bhref=(["\'])(.*?)\1',lambda m:'href='+m[1]+esc(clean_url(html.unescape(m[2])))+m[1],text)
    if is_english:
        text=re.sub(r'(<a\b[^>]*\bhref=)(["\'])/feed\.xml\2',r'\1\2/feed.en.xml\2',text)
    return text

def discovery(pages):
    ns='http://www.sitemaps.org/schemas/sitemap/0.9';xhtml='http://www.w3.org/1999/xhtml'
    ET.register_namespace('',ns);ET.register_namespace('xhtml',xhtml)
    tree=ET.Element('{'+ns+'}urlset')
    languages={code:ET.Element('{'+ns+'}urlset') for code in ('en','ja')}
    for file in pages:
        if file.name in ('404.html','404.en.html'):continue
        info=Info(file.read_text())
        if info.noindex:continue
        if info.language not in languages:raise ValueError('Unsupported sitemap language: '+str(file))
        node=ET.SubElement(tree,'{'+ns+'}url');ET.SubElement(node,'{'+ns+'}loc').text=canonical(file)
        dates=publication_dates(canonical(file))
        if dates:ET.SubElement(node,'{'+ns+'}lastmod').text=dates.get('modified',dates['published'])
        if file.name.startswith('tailworm'):
            for lang,_ in LANGUAGES:
                code=LANGUAGE_CODES[lang]
                ET.SubElement(node,'{'+xhtml+'}link',rel='alternate',hreflang=lang,href=BASE+('tailworm?lang=ja' if code=='ja' else 'tailworm.'+code))
            ET.SubElement(node,'{'+xhtml+'}link',rel='alternate',hreflang='x-default',href=BASE+'tailworm')
        # ElementTree can serialize the same completed node in separate trees.
        languages[info.language].append(node)
    ET.indent(tree);ET.ElementTree(tree).write(SITE/'sitemap.xml',encoding='utf-8',xml_declaration=True)
    index=ET.Element('{'+ns+'}sitemapindex')
    for language,group in languages.items():
        filename='sitemap-'+language+'.xml'
        ET.indent(group);ET.ElementTree(group).write(SITE/filename,encoding='utf-8',xml_declaration=True)
        entry=ET.SubElement(index,'{'+ns+'}sitemap');ET.SubElement(entry,'{'+ns+'}loc').text=BASE+filename
    ET.indent(index);ET.ElementTree(index).write(SITE/'sitemap-index.xml',encoding='utf-8',xml_declaration=True)
    (SITE/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+BASE+'sitemap.xml\nSitemap: '+BASE+'sitemap-index.xml\n')
    cutoffs={'update-20261025.html':'2026-10-25T16:34', 'update-20261025-2318.html':'2026-10-25T23:18', 'update-20261026.html':'2026-10-26T10:27', 'update-20261026-1301.html':'2026-10-26T13:01'}
    for source in (ROOT/'data').glob('*/incident-register.json'):
        record=json.loads(source.read_text())
        if record.get('report',{}).get('path'):cutoffs[record['report']['path']]=record.get('cutoff_jst','')[:16]
    for language,filename in [('ja','feed.xml'),('en','feed.en.xml')]:
        rss=ET.Element('rss',version='2.0');channel=ET.SubElement(rss,'channel')
        title='Infosec Briefing — English updates' if language=='en' else 'Infosec Briefing — 調査レポート更新'
        description=ENGLISH_SEO['hub']['description'] if language=='en' else CONFIG['description']
        for key,value in [('title',title),('link',BASE+('en/' if language=='en' else '')),('description',description),('language',language)]:ET.SubElement(channel,key).text=value
        articles=[p for p in SITE.glob('update-*.html') if (p.name.endswith('.en.html'))==(language=='en')]
        for file in sorted(articles,key=lambda p:cutoffs.get(p.name.replace('.en.html','.html'),p.stem),reverse=True):
            p=Info(file.read_text());item=ET.SubElement(channel,'item')
            for key,value in [('title',p.title),('link',canonical(file)),('guid',canonical(file)),('description',p.description)]:ET.SubElement(item,key).text=value
            dates=publication_dates(canonical(file))
            if dates:ET.SubElement(item,'pubDate').text=format_datetime(datetime.fromisoformat(dates['published']))
        ET.indent(rss);ET.ElementTree(rss).write(SITE/filename,encoding='utf-8',xml_declaration=True)

def main():
    extra_pages()
    monthly_pages.build(__import__('types').SimpleNamespace(ROOT=ROOT,SITE=SITE,shell=shell,clean_url=clean_url,LATEST=LATEST))
    root=SITE/'index.html'
    root.write_text(root_reading(root.read_text()))
    pages=sorted(SITE.rglob('*.html'))
    for file in pages:
        text=file.read_text()
        text=monthly_pages.navigation(text,Info(text).language=='en')
        file.write_text(metadata(file,text))
    article_languages.publish(__import__('types').SimpleNamespace(metadata=metadata,clean_url=clean_url,language_select=language_select,BASE=BASE,impact_en=bool(impact_pages.locale_package(ROOT,LATEST,"en"))))
    impact_pages.publish_locales(__import__('types').SimpleNamespace(ROOT=ROOT,LATEST=LATEST,BASE=BASE,shell=shell,esc=esc,metadata=metadata,language_select=language_select))
    english_hub()
    root.write_text(root_reading(root.read_text()))
    pages=sorted(SITE.rglob('*.html'))
    discovery(pages)
    print('Published metadata, clean canonicals, structured data, RSS and language sitemaps')

if __name__=='__main__':main()
