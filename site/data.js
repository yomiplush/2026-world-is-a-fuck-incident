/* Bilingual scene data (ja / en).
   Facts are the same in both languages and come from the repository's docs/,
   which cite primary sources. Numbers live in shared fields; only copy differs. */
/* Dropdown languages are generated from content/site-languages.json.
   Locale prose is lazy-loaded from i18n/; only complete translations are selectable. */
window.LANGUAGES = [
  {
    "code": "en",
    "native": "English",
    "html": "en",
    "dir": "ltr"
  },
  {
    "code": "ja",
    "native": "日本語",
    "html": "ja",
    "dir": "ltr"
  }
];

window.CONTENT = {
  ui: {
    ja: {
      chapter: "BRIEFING", sound: "サウンド", on: "ON", off: "OFF",
      sources: "出典", close: "閉じる", tap: "つぎへ", replay: "最初から",
      hint: "タップ / クリック / スペース",
      hintEnd: "最後です。タップで最初に戻ります",
      coverKicker: "INCIDENT BRIEFING · 2026-10",
      coverTitleA: "ひと月で、", coverTitleB: "15件。",
      coverSub: "2026年10月に重なった15件を、時系列で。<br>Apache・カーネルと10-23追記に加え、10-24広域調査、10-25追補、Tailworm大特集6画面と10-26朝の4画面。全65画面を日付順に。夜のアカウント確認と、00:18の復旧状態・Brotli到達を追加。07:47のConsul・sandbox対策と18:47の確認状態・出荷・MPC・package対策を追加。広域調査は読むレポートへ。タップで進みます。音が出ます。",
      coverStart: "TAP TO BEGIN",
      coverFoot: "出典付き。ConnectWiseは10/25調査で一次確認。古い場面は当時の記録です。",
      drawerTitle: "出典 / SOURCES",
      drawerFoot: "最新レポートは10/27 07:47基準。画面は各日付の記録で、追補はその確認日順。実取得は基準後です。",
      asof: "2026-10-27 07:47 JST 基準",
      lang: "JA"
    },
    en: {
      chapter: "BRIEFING", sound: "SOUND", on: "ON", off: "OFF",
      sources: "SOURCES", close: "CLOSE", tap: "NEXT", replay: "REPLAY",
      hint: "tap / click / space",
      hintEnd: "end of briefing — tap to restart",
      coverKicker: "INCIDENT BRIEFING · 2026-10",
      coverTitleA: "ONE MONTH,", coverTitleB: "15 INCIDENTS.",
      coverSub: "The fifteen October incidents, in order.<br>Plus the broad updates, six Tailworm scenes, evening account checks, and two 00:18 diagrams for restoration status and Brotli reach. 61 chronological scenes. The 07:47 update adds Consul and sandbox authentication responses; see the latest reading report. Tap to advance.",
      coverStart: "TAP TO BEGIN",
      coverFoot: "Sources included. ConnectWise now has primary confirmation; earlier scenes retain historical context.",
      drawerTitle: "SOURCES",
      drawerFoot: "Latest reading report: October 27, 07:47 JST. Scenes retain their dated context; addenda follow their review dates. Retrieved after cutoff.",
      asof: "cutoff 2026-10-27 07:47 JST",
      lang: "EN"
    }
  },

  scenes: [
    {
      id: "intro", stamp: "OCT 2026",
      metric: { val: "15", label: { ja: "incidents · 1 month", en: "incidents · 1 month" } },
      visual: { type: "radar" }, cue: "alarm",
      sources: [{ name: "Repository", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident",
        note: { ja: "docs/14 が15件を1件ずつ検証", en: "docs/14 checks all fifteen rows" } }],
      ja: {
        kicker: "INCIDENT BRIEFING · 2026-10",
        title: "10月の事案を、時系列で。",
        lede: "互いに無関係に見える事案が、同じ種類の弱点に集まった月。タップで時系列に進みます。",
        points: [
          "初期調査15件と、その後の広域追補。件数は全世界の被害総数ではありません",
          '<a href="./update-20261027-0747.html">10/27 07:47 最新調査 →</a> · <a href="./timeline.html">日付から読む →</a>',
          "音が出ます。右上の SOUND で消せます"
        ]
      },
      en: {
        kicker: "INCIDENT BRIEFING · 2026-10",
        title: "October incidents, in date order.",
        lede: "Unrelated failures that kept landing on the same kind of weakness. Tap through them in order.",
        points: [
          "The initial 15 cases plus later broad reviews; these are not a worldwide victim count",
          "<a href=\"./update-20261027-0747.html\">07:47 JST report (Japanese) →</a> · <a href=\"./timeline.html\">Read by date →</a>",
          "Sound is on — toggle it top-right"
        ]
      }
    },
    {
      id: "php-silence", stamp: "08.11",
      metric: { val: "70", label: { ja: "days from report to public", en: "days from report to public" } },
      visual: { type: "timeline", marks: ["08.01", "08.11", "10.20", "10.21"] }, cue: "whoosh",
      sources: [
        { name: "docs/00 timeline", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/00-timeline.md",
          note: { ja: "UTC / JST", en: "UTC / JST" } },
        { name: "php.net", url: "https://www.php.net/archive/2026.php",
          note: { ja: "8.5.12 ほか", en: "8.5.12 and siblings" } }
      ],
      ja: {
        kicker: "PHP CORE · COORDINATED DISCLOSURE",
        title: "70日間、静かだった。",
        lede: "発見から公開まで70日。危険だったのは公開後の24時間ではなく、公開の直前。",
        points: [
          "08-01 Calif が複数の RCE 経路を発見 / 08-11 PHP へ報告",
          "10-20 詳細が漏えい、watchTowr が RCE を確認",
          "10-21 <b>07:43 UTC</b> 修正公開の前に攻撃試行を観測（Cloudflare）",
          "10-21 14:00 修正版 — 8.5.12 / 8.4.27 / 8.3.36 / 8.2.35"
        ]
      },
      en: {
        kicker: "PHP CORE · COORDINATED DISCLOSURE",
        title: "Seventy quiet days.",
        lede: "Seventy days from report to release. The dangerous window was not after publication — it was just before it.",
        points: [
          "08-01 Calif finds several RCE paths / 08-11 reported to PHP",
          "10-20 details leak; watchTowr confirms RCE",
          "10-21 <b>07:43 UTC</b> attack attempts observed before the fix (Cloudflare)",
          "10-21 14:00 fixed releases — 8.5.12 / 8.4.27 / 8.3.36 / 8.2.35"
        ]
      }
    },
    {
      id: "zeabur", stamp: "10.14",
      metric: { val: "865", label: { ja: "database services touched", en: "database services touched" } },
      visual: { type: "grid", cols: 9, rows: 5, hot: [3, 7, 11, 16, 22, 28, 31, 37, 41] }, cue: "alarm",
      sources: [{ name: "Zeabur report (2026-10-19)", url: "https://zeabur.com/blogs/october-2026-security-incident",
        note: { ja: "confirmed / assessed を使い分けた一次報告", en: "the vendor's own vocabulary for evidence quality" } }],
      ja: {
        kicker: "ZEABUR · INFRASTRUCTURE",
        title: "平文の管理者鍵が、9リージョンを開けた。",
        lede: "8月に続いて2回目。ローテーションは「今回使われた鍵」をカバーしていなかった。",
        points: [
          "10-14 01:36 内部 AWS キーで侵入 / 01:51 にシステム秘密",
          "12:39 から全サービスの環境変数へ拡大、<b>865</b> の DB サービスでコマンド実行",
          "原因は平文・無期限の管理者資格情報と、公開されていた管理画面",
          "利用者は全環境変数をローテート（8月に実施済みでも、もう一度）"
        ]
      },
      en: {
        kicker: "ZEABUR · INFRASTRUCTURE",
        title: "A plaintext admin key opened nine regions.",
        lede: "The second incident since August. The August rotation did not cover the credentials used this time.",
        points: [
          "10-14 01:36 entry via internal AWS keys / 01:51 system secrets",
          "from 12:39 all service environment variables; commands ran in <b>865</b> database services",
          "root cause: plaintext, non-expiring admin credentials and a publicly reachable admin plane",
          "customers: rotate every environment variable again, even if you did in August"
        ]
      }
    },
    {
      id: "rankmath", stamp: "10.15",
      metric: { val: "9.8", label: { ja: "CVSS · CVE-2026-111862", en: "CVSS · CVE-2026-111862" } },
      visual: { type: "grid", cols: 12, rows: 6, hot: [34] }, cue: "glitch",
      sources: [{ name: "Wordfence PSA", url: "https://www.wordfence.com/blog/2026/10/rank-math-seo-pro-3-0-123-malware/",
        note: { ja: "2026-10-17", en: "2026-10-17" } }],
      ja: {
        kicker: "RANK MATH SEO PRO · PLUGIN CHANNEL",
        title: "11時間だけ、公式配布物が汚染された。",
        lede: "プラグインの更新経路は、そのまま攻撃経路になる。CVSS は 9.8。",
        points: [
          "10-15 20:02 → 10-16 07:12 UTC に取得した <b>3.0.123</b>",
          "<b>CVE-2026-111862</b> / CVSS 9.8 / 修正は 3.0.124",
          "更新は対策にならない — 管理者アカウント・追加ファイル・定期タスクを探す",
          "Wordfence は緊急ファイアウォールルールを前倒しで配布"
        ]
      },
      en: {
        kicker: "RANK MATH SEO PRO · PLUGIN CHANNEL",
        title: "For eleven hours, the official download was poison.",
        lede: "A plugin's update channel is an attack path. CVSS 9.8.",
        points: [
          "3.0.123 downloaded between 10-15 20:02 and 10-16 07:12 UTC",
          "<b>CVE-2026-111862</b> / CVSS 9.8 / fixed in 3.0.124",
          "updating is not remediation — hunt for admin accounts, extra files, scheduled tasks",
          "Wordfence shipped an emergency firewall rule early"
        ]
      }
    },
    {
      id: "teamupdraft", stamp: "10.17",
      metric: { val: "3", label: { ja: "key types abused", en: "key types abused" } },
      visual: { type: "fanout", nodes: 14 }, cue: "crack",
      sources: [
        { name: "TeamUpdraft notice", url: "https://teamupdraft.com/blog/security-incident-october-2026/",
          note: { ja: "10-19 公開 / 10-21 更新", en: "published 10-19, updated 10-21" } },
        { name: "Wordfence PSA", url: "https://www.wordfence.com/blog/2026/10/updraftcentral-connection-key-compromise/",
          note: { ja: "署名付きコマンドの分析", en: "analysis of the signed commands" } }
      ],
      ja: {
        kicker: "TEAMUPDRAFT · CONNECTION KEYS",
        title: "DBにあった鍵が、数千サイトの入口だった。",
        lede: "接続キーは「署名付きの正規コマンド」として使える。だから既存の修正では止まらない。",
        points: [
          "顧客DBが読まれた: 連絡先、ハッシュ化パスワード、2FA設定、<b>接続キー3種</b>",
          "UpdraftCentral / UpdraftVault / UpdraftClone のキーで悪性プラグインを投入",
          "署名が本物なので、CVE-2026-10795 適用済みでも受理された",
          "UpdraftPlus 1.26.13 / 2.26.13 が 10-18 22:00 BST 以前の接続を自動切断"
        ]
      },
      en: {
        kicker: "TEAMUPDRAFT · CONNECTION KEYS",
        title: "Keys in a database were the door to thousands of sites.",
        lede: "Connection keys work as validly signed commands, so the previous security fix did not stop them.",
        points: [
          "customer DB read: contact data, hashed passwords, 2FA settings, <b>three kinds of connection key</b>",
          "UpdraftCentral / UpdraftVault / UpdraftClone keys used to upload, activate and delete plugins",
          "the signatures were real, so sites with CVE-2026-10795 patched still accepted them",
          "UpdraftPlus 1.26.13 / 2.26.13 auto-disconnect anything connected before 10-18 22:00 BST"
        ]
      }
    },
    {
      id: "emudhra", stamp: "10.17",
      metric: { val: "4", label: { ja: "one private key, literally", en: "one private key, literally" } },
      visual: { type: "keys", count: 8, weakIndex: 3 }, cue: "crack",
      sources: [
        { name: "Google (Chrome Root Program)", url: "https://blog.google/security/protecting-chrome-and-android-users-from-compromised-emudhra-intermediate-ca-certificates/",
          note: { ja: "SPKI 遮断 / ルート削除", en: "SPKI block, root removal" } },
        { name: "Scott Helme", url: "https://scotthelme.co.uk/eight-bits-of-trust-emudhras-ca-keys-cracked-in-milliseconds/",
          note: { ja: "鍵の復元", en: "recovering the keys" } },
        { name: "Cisco Talos", url: "https://blog.talosintelligence.com/compromised-intermediate-certificates/",
          note: { ja: "8本の一覧・原因・Go の CVE（2026-10-21）", en: "the eight certs, the cause, Go's CVE (2026-10-21)" } },
        { name: "Ars Technica", url: "https://arstechnica.com/security/2026/10/the-internet-goes-on-high-alert-after-discovery-of-8-compromised-tls-certs/",
          note: { ja: "二次: 鍵の値と Heartbleed 比較", en: "secondary: the key values and the Heartbleed comparison" } },
        { name: "Mozilla bug 2083449", url: "https://bugzilla.mozilla.org/show_bug.cgi?id=2083449",
          note: { ja: "証明書一覧の原典", en: "source of the certificate table" } },
        { name: "Tailscale TS-2026-013", url: "https://tailscale.com/security-bulletins",
          note: { ja: "2026-10-21", en: "2026-10-21" } }
      ],
      ja: {
        kicker: "EMUDHRA · CERTIFICATE AUTHORITY",
        title: "鍵は盗まれていない。弱すぎた。",
        lede: "P-384 の秘密鍵が、小さい整数だった。当てられたのは「4, 56, 66, 115, 155, 156, 230, 237」。3〜8ビットしかない。",
        points: [
          "中間CA <b>8本</b>（TLS 6＋コード署名 2）。2025-04-30 の鍵生成で <b>24本</b>の下位CAを作る際、wrap/unwrap の不具合が「弱い鍵の2セット目」を生んだ",
          "10-17 18:05 UTC 報告 → 19:45 Chrome が SPKI で遮断 → 22:59 Firefox 全台。**Apple は TLS 6本、Microsoft はコード署名2本**を遮断",
          "ブラウザは自分の分を片付けただけ。残るのは Docker・Kubernetes・IoT・Python 同梱ルート——Go は <b>CVE-2026-111943</b> として 1.27.3 / 1.26.10 で拒否",
          "直近で鋭いのは <b>VPN クライアント</b>（Talos / Ars）。「Heartbleed より大きい後片付け」と Go の暗号担当"
        ]
      },
      en: {
        kicker: "EMUDHRA · CERTIFICATE AUTHORITY",
        title: "The keys were not stolen. They were too weak to be secret.",
        lede: "P-384 private keys that were small integers — 4, 56, 66, 115, 155, 156, 230, 237. Between 3 and 8 bits of entropy.",
        points: [
          "<b>eight</b> intermediate CAs (six TLS, two code signing). A 2025-04-30 ceremony for <b>24 subordinates</b> produced a second, weak key set through a wrap/unwrap flaw",
          "10-17 18:05 UTC report → 19:45 Chrome blocks by SPKI → 22:59 all Firefox. <b>Apple blocked the six TLS, Microsoft the two code-signing</b>",
          "Browsers only cleaned up their own copy: Docker, Kubernetes, IoT and Python bundles remain. Go shipped <b>CVE-2026-111943</b> in 1.27.3 / 1.26.10",
          "The sharpest near-term risk is <b>VPN clients</b> (Talos, Ars): \u201cbigger cleanup than Heartbleed\u201d, per Go's crypto maintainer"
        ]
      }
    },
    {
      id: "ovh", stamp: "10.19",
      metric: { val: "94", label: { ja: "minutes of exposure", en: "minutes of exposure" } },
      visual: { type: "ladder", steps: ["v0.11", "v0.12", "v0.13", "v0.14", "v0.15"], hot: 2 }, cue: "whoosh",
      sources: [{ name: "GHSA-862f-55f5-vmvw", url: "https://github.com/ovh/ovhcloud-cli/security/advisories/GHSA-862f-55f5-vmvw",
        note: { ja: "2026-10-20 公開", en: "published 2026-10-20" } }],
      ja: {
        kicker: "OVHCLOUD CLI · RELEASE ASSETS",
        title: "94分間、公式バイナリは別物だった。",
        lede: "ソースもビルドも無事。壊れたのは「リリース資産を差し替えられない」という前提。",
        points: [
          "10-19 14:47〜16:21（UTC+2）に資産が差し替え",
          "対象は <b>v0.11.0〜v0.15.0</b>、影響はその時間帯の取得のみ",
          "原因: リポジトリがリリースの不変性（immutability）を保証していなかった",
          "対策は設定ひとつ: 不変リリース＋署名検証"
        ]
      },
      en: {
        kicker: "OVHCLOUD CLI · RELEASE ASSETS",
        title: "For 94 minutes, the official binary was something else.",
        lede: "Source and build chain were fine. What broke was the assumption that release assets cannot be replaced.",
        points: [
          "assets replaced 10-19 between 14:47 and 16:21 UTC+2",
          "releases <b>v0.11.0–v0.15.0</b>; only downloads inside that window are affected",
          "root cause: the repository was not configured for release immutability",
          "the fix is a setting plus verification: immutable releases and signature checks"
        ]
      }
    },
    {
      id: "oracle", stamp: "10.20",
      metric: { val: "55", label: { ja: "CVEs · 49 remote, no auth", en: "CVEs · 49 remote, no auth" } },
      visual: { type: "matrix", cols: 11, rows: 5, swap: true }, cue: "confirm",
      sources: [
        { name: "Oracle CPU 2026-10", url: "https://www.oracle.com/security-alerts/cpuoct2026.html",
          note: { ja: "Java SE Risk Matrix", en: "Java SE risk matrix" } },
        { name: "IPA alert", url: "https://www.ipa.go.jp/security/security-alert/2026/1021-jre.html",
          note: { ja: "2026-10-21", en: "2026-10-21" } }
      ],
      ja: {
        kicker: "ORACLE · JAVA SE CRITICAL PATCH UPDATE",
        title: "55件。最大は 7.5。厄介なのは版。",
        lede: "「影響を受ける版」と「修正版」は別の列。21.0.12.1 は影響版で、修正は 21.0.13。",
        points: [
          "55件 / 認証不要でリモート 49件 / 最大 CVSS 7.5 / KEV 0件",
          "影響: 8u503, 11.0.32.1, 17.0.20.1, 21.0.12.1, 25.0.4.1, 26.0.2, 27",
          "修正（10-20）: <b>8u511 / 11.0.33 / 17.0.21 / 21.0.13 / 25.0.5 / 27.0.1</b>",
          "JDK 26 に修正は無い（26.0.3 は存在しない）→ 27 へ"
        ]
      },
      en: {
        kicker: "ORACLE · JAVA SE CRITICAL PATCH UPDATE",
        title: "55 fixes, highest 7.5 — and the version column is the trap.",
        lede: "\u201cAffected\u201d and \u201cfixed\u201d are different columns. 21.0.12.1 is affected; the fix is 21.0.13.",
        points: [
          "55 CVEs / 49 exploitable remotely without auth / highest CVSS 7.5 / zero in KEV",
          "affected: 8u503, 11.0.32.1, 17.0.20.1, 21.0.12.1, 25.0.4.1, 26.0.2, 27",
          "fixed on 10-20: <b>8u511 / 11.0.33 / 17.0.21 / 21.0.13 / 25.0.5 / 27.0.1</b>",
          "JDK 26 gets no fix (there is no 26.0.3) — move to 27"
        ]
      }
    },
    {
      id: "plex", stamp: "10.20",
      metric: { val: "4/5", label: { ja: "CVEs in KEV · due 10-23", en: "CVEs in KEV · due 10-23" } },
      visual: { type: "chain", nodes: ["TOKEN", "SSRF", "PLUGIN", "ADMIN", "EXEC"], deadline: true }, cue: "alarm",
      sources: [
        { name: "CISA CSAF VA-26-266-01", url: "https://github.com/cisagov/CSAF/blob/develop/csaf_files/IT/white/2026/va-26-266-01.json",
          note: { ja: "5件と修正版", en: "five CVEs and the fixed build" } },
        { name: "CISA KEV", url: "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json",
          note: { ja: "期限と連鎖の注記", en: "due dates and the chain note" } }
      ],
      ja: {
        kicker: "PLEX MEDIA SERVER · KEV",
        title: "4.3 の SSRF が、コード実行への入口になる。",
        lede: "個々のスコアは平凡。CISA の KEV は、その4件が連鎖すると明記している。",
        points: [
          "KEV 追加 10-20 / 期限 <b>10-23</b>（96656 と 96654）",
          "連鎖: 任意の X-Plex-Token → SSRF → プラグイン呼び出し → 管理書き込み → 起動時に .so 実行",
          "96651 は KEV 外だが <b>PlexOnlineToken</b> を読む＝アカウント掌握",
          "修正 <b>1.43.3.10861</b>、最新は <b>1.43.5.11029</b>（2026-10-23 10:36 JST 時点）。NAS のパッケージは遅れる"
        ]
      },
      en: {
        kicker: "PLEX MEDIA SERVER · KEV",
        title: "A 4.3 SSRF is the front door to code execution.",
        lede: "No individual score is remarkable. CISA's KEV entry says the four chain together.",
        points: [
          "added to KEV 10-20 / due <b>10-23</b> for 96656 and 96654",
          "chain: any X-Plex-Token → SSRF → plugin call → admin file write → .so executed at startup",
          "96651 is not in KEV, yet it reads <b>PlexOnlineToken</b> — account takeover",
          "fixed in <b>1.43.3.10861</b>, but the current release is <b>1.43.5.11029</b>; NAS stores lag"
        ]
      }
    },
    {
      id: "apache", stamp: "10.20",
      metric: { val: "9.1", label: { ja: "Tomcat · auth bypass (CVSS 4.0)", en: "Tomcat auth bypass · CVSS 4.0" } },
      visual: { type: "ladder", steps: ["11.0.27", "10.1.61", "9.0.123"], hot: 0, wide: true }, cue: "confirm",
      sources: [
        { name: "Apache Tomcat security", url: "https://tomcat.apache.org/security-11.html",
          note: { ja: "ラベル・影響範囲・修正版", en: "labels, affected ranges, fixed versions" } },
        { name: "Apache httpd 2.4", url: "https://httpd.apache.org/security/vulnerabilities_24.html",
          note: { ja: "2.4.69", en: "2.4.69" } },
        { name: "NVD (CVE-2026-101356)", url: "https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=CVE-2026-101356",
          note: { ja: "security@apache.org 起票", en: "filed by security@apache.org" } }
      ],
      ja: {
        kicker: "ADDENDUM · APACHE TOMCAT / HTTPD / TRAFFIC SERVER",
        title: "「Important」の中身は、利用者間の混線だった。",
        lede: "Tomcat の3件は仕組みが違って結末が同じ。httpd の「low」は 7.5。深刻度は1つの数字ではない。",
        points: [
          "Tomcat: 認証バイパス（JNDIRealm 非GSSAPI SASL）＋ HTTP/2 / AJP の応答混線 — <b>11.0.27 / 10.1.61 / 9.0.123</b>",
          "httpd <b>2.4.69</b>: mod_rewrite の UAF と mod_proxy_html の範囲外書き込み。Apache は low、NVD は 7.5",
          "Traffic Server: リクエストスマグリング2件（8.9 / 8.7）",
          "KEV は0件。ただし「未公開」＝安全ではない"
        ]
      },
      en: {
        kicker: "ADDENDUM · APACHE TOMCAT / HTTPD / TRAFFIC SERVER",
        title: "Three \u201cImportant\u201d bugs, one outcome: another user's data.",
        lede: "Tomcat's three differ in mechanism and share a result. httpd's \u201clow\u201d is scored 7.5. Severity is not one number.",
        points: [
          "Tomcat: auth bypass in JNDIRealm (non-GSSAPI SASL) plus HTTP/2 and AJP response mix-ups — <b>11.0.27 / 10.1.61 / 9.0.123</b>",
          "httpd <b>2.4.69</b>: mod_rewrite UAF and a mod_proxy_html out-of-bounds write. Apache says low; NVD says 7.5",
          "Traffic Server: two request-smuggling CVEs (8.9 / 8.7)",
          "Nothing in KEV — no published exploitation is not the same as safe"
        ]
      }
    },
    {
      id: "php-race", stamp: "10.21",
      metric: { val: "6h17m", label: { ja: "probes before the fix", en: "probes before the fix" } },
      visual: { type: "clock", marks: [["07:43", 0.32], ["14:00", 0.58], ["14:17", 0.61]] }, cue: "alarm",
      sources: [
        { name: "docs/00 timeline", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/00-timeline.md",
          note: { ja: "07:43 / 14:00 / 14:17", en: "07:43 / 14:00 / 14:17" } },
        { name: "CISA alert", url: "https://www.cisa.gov/news-events/alerts/2026/10/21/critical-vulnerabilities-php-require-immediate-patching",
          note: { ja: "2026-10-21", en: "2026-10-21" } }
      ],
      ja: {
        kicker: "PHP · THE SIX-HOUR GAP",
        title: "修正の6時間前に、試行は来ていた。",
        lede: "「PoC が出てから慌てる」では間に合わない種類の脆弱性。同じ日に Node.js も動いた。",
        points: [
          "<b>07:43 UTC</b> Cloudflare が修正公開前の攻撃試行を観測",
          "<b>14:00</b> PHP が修正版を公開 / <b>14:17</b> NVD が CVE を公開",
          "同じ日: Node.js 22.23.4 / 24.22.1 / 26.12.1（CAバンドル更新も同梱）",
          "公開の24時間、露出していた構成は侵害有無を別途確認する"
        ]
      },
      en: {
        kicker: "PHP · THE SIX-HOUR GAP",
        title: "The probes arrived six hours before the fix.",
        lede: "The kind of bug where waiting for a public PoC is already too late. Node.js moved the same day.",
        points: [
          "<b>07:43 UTC</b> Cloudflare observes attempts before the fix ships",
          "<b>14:00</b> PHP releases / <b>14:17</b> NVD publishes the CVE",
          "same day: Node.js 22.23.4 / 24.22.1 / 26.12.1, including the CA bundle",
          "anything exposed during those 24 hours needs a separate compromise check"
        ]
      }
    },
    {
      id: "gitlab", stamp: "10.21",
      metric: { val: "10.0", label: { ja: "CVSS · unauthenticated", en: "CVSS · unauthenticated" } },
      visual: { type: "ladder", steps: ["19.5.1", "19.4.3", "19.3.6", "19.2.9", "19.1.9", "19.0.10", "18.11.13"], hot: 3, wide: true }, cue: "confirm",
      sources: [{ name: "GitLab patch release", url: "https://docs.gitlab.com/releases/patches/patch-release-gitlab-19-5-1-released/",
        note: { ja: "影響範囲・検知2つ", en: "affected ranges and two detections" } }],
      ja: {
        kicker: "GITLAB · CVSS 10.0",
        title: "先週パッチを当てていても、該当する。",
        lede: "10月12日の更新は 19.2 以降のみ。今回の修正版は、その1つ上。",
        points: [
          "<b>CVE-2026-110264</b> / Onigmo の整数オーバーフロー / 未認証 RCE / 7.0（2014）以降すべて",
          "修正: 19.5.1 / 19.4.3 / 19.3.6 / 19.2.9 / 19.1.9 / 19.0.10 / 18.11.13",
          "10月12日にパッチを当てた環境も、19.2.9 未満なら再び該当（修正版はその1つ上）",
          "公開された回避策は無い。下げるなら到達性を消す"
        ]
      },
      en: {
        kicker: "GITLAB · CVSS 10.0",
        title: "Patching last week does not put you on the fix.",
        lede: "The 12 October update covered 19.2 and later. This fix sits one release above it.",
        points: [
          "<b>CVE-2026-110264</b> / integer overflow in Onigmo / unauthenticated RCE / every release since 7.0 (2014)",
          "fixed: 19.5.1 / 19.4.3 / 19.3.6 / 19.2.9 / 19.1.9 / 19.0.10 / 18.11.13",
          "an instance updated on 12 October is affected again below 19.2.9",
          "no published workaround — if you cannot upgrade, remove internet reachability"
        ]
      }
    },
    {
      id: "npm", stamp: "10.21",
      metric: { val: "345", label: { ja: "repos swept · 16 minutes", en: "repos swept · 16 minutes" } },
      visual: { type: "packages", items: ["litellm", "tensorlake", "subql", "ghostaction", "railway", "zeabur", "opencode"] }, cue: "glitch",
      sources: [
        { name: "StepSecurity (tensorlake)", url: "https://www.stepsecurity.io/blog/tensorlake-npm-compromised-hostage-token-worm",
          note: { ja: "2026-10-08", en: "2026-10-08" } },
        { name: "StepSecurity (SubQuery)", url: "https://www.stepsecurity.io/blog/subql-ecosystem-compromised",
          note: { ja: "2026-10-05", en: "2026-10-05" } },
        { name: "StepSecurity (GhostAction)", url: "https://www.stepsecurity.io/blog/ghostaction-returns",
          note: { ja: "2026-10-09", en: "2026-10-09" } }
      ],
      ja: {
        kicker: "PACKAGE CHANNELS · FOUR INCIDENTS",
        title: "配布物そのものが、攻撃面になった。",
        lede: "10月の8件はコード配布の問題。provenance は「どこで作られたか」しか言わない。",
        points: [
          "LiteLLM 1.107.0: 起動時に窃取。そっくりリポジトリ <b>Berri-AI</b> からビルド",
          "tensorlake@0.5.144: 失効させると <b>$HOME</b> を消す「人質トークン」",
          "@subql/common@5.8.3: インストール時と import 時の両方で起動",
          "GhostAction: 偽 security-audit.yml が <b>345</b> リポジトリの秘密と履歴を送出"
        ]
      },
      en: {
        kicker: "PACKAGE CHANNELS · FOUR INCIDENTS",
        title: "The distribution itself became the attack surface.",
        lede: "Eight of October's incidents are about how code is delivered. Provenance only says where it was built.",
        points: [
          "LiteLLM 1.107.0: runs a stealer on any Python start, built from the lookalike <b>Berri-AI</b>",
          "tensorlake@0.5.144: a hostage token that wipes <b>$HOME</b> if you revoke it",
          "@subql/common@5.8.3: executes at install and again on import",
          "GhostAction: a fake security-audit.yml shipped secrets and git history out of <b>345</b> repos"
        ]
      }
    },
    {
      id: "railway", stamp: "10.21",
      metric: { val: "ALL", label: { ja: "env vars to rotate", en: "env vars to rotate" } },
      visual: { type: "pillars" }, cue: "whoosh",
      sources: [{ name: "Railway disclosure", url: "https://blog.railway.com/p/security-disclosure-wednesday-october-21st",
        note: { ja: "2026-10-21", en: "2026-10-21" } }],
      ja: {
        kicker: "RAILWAY · ENVIRONMENT VARIABLES",
        title: "環境変数は、秘密の置き場所だった。",
        lede: "「AI推論プロバイダを狙う一連の攻撃の一部」——ベンダ自身がそう書いた。",
        points: [
          "顧客の環境変数が暗号化のまま読まれ、一部は復号された可能性",
          "調査中は全デプロイを停止、上流プロバイダへ鍵の先制失効を依頼",
          "必要なのは「漏れたかもしれない鍵」ではなく<b>全部</b>のローテート",
          "SMTP パスワード、webhook 署名秘密、JWT_SECRET も環境変数の中にある"
        ]
      },
      en: {
        kicker: "RAILWAY · ENVIRONMENT VARIABLES",
        title: "Environment variables were the secret store.",
        lede: "\u201cPart of a series of attacks on platform companies aimed at AI inference providers\u201d — the vendor's own words.",
        points: [
          "customer environment variables read encrypted, some possibly decrypted",
          "all deployments paused; upstream providers asked to revoke keys proactively",
          "the job is <b>every</b> variable, not the one you think leaked",
          "SMTP passwords, webhook signing secrets and JWT_SECRET live in there too"
        ]
      }
    },
    {
      id: "bind", stamp: "10.21",
      metric: { val: "8.1", label: { ja: "CVSS · 回避策なし", en: "CVSS · no workaround" } },
      visual: { type: "dns", clients: 7 }, cue: "alarm",
      sources: [
        { name: "ISC advisory", url: "https://kb.isc.org/docs/cve-2026-94300",
          note: { ja: "深刻度・影響版・修正版・「回避策なし」の正", en: "severity, versions, \"no workarounds\"" } },
        { name: "CVE.org", url: "https://www.cve.org/CVERecord?id=CVE-2026-94300",
          note: { ja: "CNA（ISC）の原文", en: "the CNA (ISC) text" } },
        { name: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-94300",
          note: { ja: "CVSS 8.1 / AV:N/AC:H", en: "CVSS 8.1 / AV:N/AC:H" } },
        { name: "docs/18", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/18-bind-cve-2026-94300.md",
          note: { ja: "設定の確認方法", en: "how to check your config" } }
      ],
      ja: {
        kicker: "ADDENDUM · ISC BIND 9 / DNS",
        title: "再送された1パケットが、メモリを壊す。",
        lede: "GSS-TSIG で署名された UDP を再生されると named が壊れる。ISC は「回避策なし」と明記。",
        points: [
          "<b>CVE-2026-94300</b> / CVSS 8.1（AV:N・AC:H）/ 深刻度 <b>High</b> / リモートから",
          "影響: 9.11.0–9.18.50、9.20.0–9.20.29、9.21.0–9.21.26（S1 系も）→ 修正 <b>9.20.30 / 9.21.27</b>",
          "入口は GSS-TSIG ハンドラ。`named-checkconf -p | grep -i gssapi` で設定の有無を確認",
          "回避策は無い。EOL ブランチ（9.11〜9.18）は 9.20 / 9.21 へ移すしかない"
        ]
      },
      en: {
        kicker: "ADDENDUM · ISC BIND 9 / DNS",
        title: "One replayed packet corrupts memory.",
        lede: "Replaying a GSS-TSIG-signed UDP message breaks `named`. ISC states there is no workaround.",
        points: [
          "<b>CVE-2026-94300</b> / CVSS 8.1 (AV:N, AC:H) / ISC severity <b>High</b> / remotely exploitable",
          "Affected 9.11.0–9.18.50, 9.20.0–9.20.29, 9.21.0–9.21.26 (and S1) → fixed in <b>9.20.30 / 9.21.27</b>",
          "The path is the GSS-TSIG handler: `named-checkconf -p | grep -i gssapi` tells you if it is configured",
          "No workaround. EOL branches (9.11–9.18) have to move to 9.20 / 9.21"
        ]
      }
    },
    {
      id: "lkml", stamp: "10.22",
      metric: { val: "6", label: { ja: "reports sent public", en: "reports sent public" } },
      visual: { type: "leak", ids: ["33549", "33774", "33367", "34068", "34076", "32005"] }, cue: "glitch",
      sources: [
        { name: "Phoronix (2026-10-22)", url: "https://www.phoronix.com/news/LKML-New-Trend-Vulnerabilities",
          note: { ja: "二次。全件の LKML リンク付き", en: "secondary, but links every report" } },
        { name: "lore.kernel.org", url: "https://lore.kernel.org/lkml/",
          note: { ja: "一次メッセージ。Anubis が自動取得をブロック", en: "the primary messages — Anubis blocks automated fetch" } },
        { name: "torvalds/linux", url: "https://github.com/torvalds/linux/commits/master",
          note: { ja: "ZDI ID を参照するコミットは無い（10-22）", en: "no commit references the ZDI ids (10-22)" } },
        { name: "docs/17", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/17-lkml-oct2026.md",
          note: { ja: "何を検証できた/できなかったか", en: "what was and was not verifiable" } }
      ],
      ja: {
        kicker: "ADDENDUM · LINUX KERNEL / LKML",
        title: "公開リストに、0day が6件流れた。",
        lede: "ZDI が非公開の security リストではなく公開の LKML に投稿。Greg Kroah-Hartman が各件に返信している。",
        points: [
          "SMB Direct の整数アンダーフロー（<b>9.0</b>）と ksmbd の競合（<b>9.0</b>）——どちらもリモート RCE",
          "skb_zerocopy の LPE、vmwgfx の範囲外書き込み、nvmet の未初期化、TCP クエリのスタック溢れ",
          "mainline は<b>未修正</b>。v7.5 向けブランチと -next にパッチ（10-22 時点）。ZDI ID を参照する mainline コミットは無い",
          "露出削減: 使っていない <b>ksmbd</b> を止める / SMB Direct を untrusted に晒さない"
        ]
      },
      en: {
        kicker: "ADDENDUM · LINUX KERNEL / LKML",
        title: "Six 0-days went to the public list.",
        lede: "ZDI sent the reports to the public LKML instead of the private security list, and Greg Kroah-Hartman replied to each one asking why.",
        points: [
          "SMB Direct integer underflow (<b>9.0</b>) and a ksmbd race (<b>9.0</b>) — both remote code execution",
          "skb_zerocopy LPE, a vmwgfx out-of-bounds write, an nvmet uninitialised resource, a TCP search-domain overflow",
          "Mainline is <b>unpatched</b>: fixes sit in a v7.5 branch and -next (10-22), and no mainline commit references the ZDI ids",
          "Reduce exposure: stop <b>ksmbd</b> if unused, never expose SMB Direct to untrusted networks"
        ]
      }
    },
    {
      id: "sweep", stamp: "10.23",
      metric: { val: "104 : 1", label: { ja: "critical CVEs : known exploited", en: "critical CVEs : known exploited" } },
      visual: { type: "bars", values: [104, 1], labels: ["CRITICAL", "KEV"] }, cue: "confirm",
      sources: [
        { name: "NVD API 2.0", url: "https://services.nvd.nist.gov/rest/json/cves/2.0?cvssV3Severity=CRITICAL",
          note: { ja: "2026-10-08〜10-22", en: "2026-10-08 to 10-22" } },
        { name: "EPSS API", url: "https://api.first.org/data/v1/epss",
          note: { ja: "確率は遅れる", en: "the probability lags" } },
        { name: "docs/13", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/13-recent-criticals.md",
          note: { ja: "生き残った12件", en: "the twelve that survived" } }
      ],
      ja: {
        kicker: "THE SWEEP · NVD, 14 DAYS",
        title: "同じコマンドで 125 → 104。世界は変わっていない。",
        lede: "窓は「今日」で終わる。だから数字は時計と一緒に動く。件数はリスクではなく、開示と解析のまとめ方を測っている。",
        points: [
          "9時間前は125件、いまは104件。内訳は <b>−17（窓の端）−4（CRITICAL から離脱）＋0（新規）</b>",
          "NVD の CPE 紐付けは <b>26%</b>。直近24時間に公開された381件は <b>0%</b>（解析がまだ）",
          "EPSS 最高は <b>5.76%</b> — php2shell の 109619。ただし 8.1 に下がって CRITICAL の外",
          "CNA と NVD でスコアが割れる: MOVEit / TeamCity は 8.1（AC:H）と 9.8（AC:L）"
        ]
      },
      en: {
        kicker: "THE SWEEP · NVD, 14 DAYS",
        title: "Same command: 125, then 104. Nothing was fixed.",
        lede: "The window ends \'today\', so the number moves with the clock. A count measures disclosure and analysis batching, not risk.",
        points: [
          "125 nine hours ago, 104 now: <b>-17</b> at the window edge, <b>-4</b> left the CRITICAL band, <b>+0</b> new",
          "only <b>26%</b> have an NVD CPE mapping — and of the 381 CVEs published in the last 24 h, <b>0%</b> do",
          "highest EPSS: <b>5.76%</b> (php2shell 109619) — which has since dropped to 8.1, outside the band",
          "CNA and NVD disagree: MOVEit and TeamCity are 8.1 (AC:H) from the vendor, 9.8 (AC:L) from NVD"
        ]
      }
    },
    {
      id: "infinity-core", stamp: "10.16",
      metric: { val: "6 : 5", label: { ja: "CVE : root 取得 PoC", en: "CVEs : root PoCs" } },
      visual: { type: "core", parts: ["TIMER", "SIGNAL", "MM", "FUTEX", "SCHED", "SLAB"],
        fixed: "FIXED: 6.6.158 / 6.12.112 / 6.18.54 / 7.2.8" }, cue: "crack",
      sources: [
        { name: "V4bel/InfinityCore", url: "https://github.com/V4bel/InfinityCore",
          note: { ja: "研究者本人による一次文書。PoC と修正コミット", en: "the researcher's own document, PoCs and fix commits" } },
        { name: "oss-security 2026-10-16", url: "https://openwall.com/lists/oss-security/2026/10/16/36",
          note: { ja: "エンバーゴ終了後の公開", en: "published after the linux-distros embargo" } },
        { name: "linux-cve-announce (98260)", url: "https://lists.openwall.net/linux-cve-announce/2026/10/06/118",
          note: { ja: "Fixed in 6.6.158 / 6.12.112 / 6.18.54 / 7.2.8 / 7.3-rc4", en: "the per-branch fixed-in lines" } },
        { name: "docs/20", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/20-infinity-core.md",
          note: { ja: "docs/17 の6件との違いもここ", en: "including why this is not the six in docs/17" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · LINUX KERNEL",
        title: "カーネルの中核に、root への近道が6本。",
        lede: "Hyunwoo Kim が oss-security に公開した「Infinity Core」。5件で非特権から root、同じ5件でコンテナからホストへ抜ける。",
        points: [
          "timer / signal / mm / futex / scheduler / SLAB。ネットワークも BPF も user namespace も使わない",
          "NVD は4件に <b>7.8</b>、2件はスコア無し。6件とも解析前（<code>Received</code>）で KEV には無い",
          "<b>修正は既に出ている</b>。6.6.158 / 6.12.112 / 6.18.54 / 7.2.8、スケジューラは 7.2.9。現行 stable はすべて超えている",
          "効くのは<b>再起動</b>。入れただけで古いカーネルで動いていれば、開いたまま"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · LINUX KERNEL",
        title: "Six shortcuts to root, in the kernel\'s own core.",
        lede: "Hyunwoo Kim published \'Infinity Core\' on oss-security: five of the six take an unprivileged user to root, and the same five escape a container to the host.",
        points: [
          "timer, signal, mm, futex, scheduler, SLAB — no networking, no BPF, no user namespaces needed",
          "NVD scores four at <b>7.8</b> and two not at all; all six sit at <code>Received</code> and none is in KEV",
          "<b>The fix already shipped</b>: 6.6.158 / 6.12.112 / 6.18.54 / 7.2.8, scheduler in 7.2.9 — every current stable line is above it",
          "What works is the <b>reboot</b>. A patched package next to a running old kernel leaves it open"
        ]
      }
    },
    {
      id: "blindspot", stamp: "10.23",
      metric: { val: "0", label: { ja: "この6件を報じたフィード", en: "feeds that carried this" } },
      visual: { type: "channels" }, cue: "glitch",
      sources: [
        { name: "seclists / oss-sec", url: "https://seclists.org/rss/oss-sec.rss",
          note: { ja: "13本目として追加した開示チャネル", en: "the thirteenth feed, added for this" } },
        { name: "NVD API 2.0 (pubStartDate)", url: "https://services.nvd.nist.gov/rest/json/cves/2.0",
          note: { ja: "公開日で引くと 9/4〜10/12 の CVE は出ない", en: "a publication-date sweep cannot see 9/4-10/12 CVEs" } },
        { name: "docs/21 §3", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/21-snapshot-1036jst.md",
          note: { ja: "広域スイープで分かった盲点", en: "the blind spot the broad sweep found" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · THE BLIND SPOT",
        title: "スイープは、データベースの仕事しか見ていない。",
        lede: "公開日で引いても、更新日で引いても、12本のフィードを読んでも、Infinity Core は出てこなかった。",
        points: [
          "CVE の公開日は <b>9/4〜10/12</b>。PoC が出たのは <b>10/16</b> — 6週間のずれ",
          "NVD レコードは6時間の更新スイープで動いていない。6件とも <code>Received</code>",
          "フィード13本のタイトルに <code>infinity</code> は <b>0件</b>。RSS もまた窓で、記録はアーカイブ側",
          "足した軸は<b>開示チャネル</b>。<code>oss-sec</code> を足した回で、他12本が落とした4件が拾えた"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · THE BLIND SPOT",
        title: "A sweep only sees what the database did.",
        lede: "Not by publication date, not by modification date, and not in any of twelve feeds — Infinity Core appeared in none of them.",
        points: [
          "the CVEs were published <b>9/4-10/12</b>; the PoCs landed <b>10/16</b> — a six-week gap",
          "their NVD records did not move in the 6-hour modification sweep; all six sit at <code>Received</code>",
          "<code>infinity</code> appears in <b>0</b> of the 13 feeds\' titles — an RSS head is a window too; the archive is the record",
          "the missing axis is the <b>disclosure channel</b>: adding <code>oss-sec</code> picked up four items the other twelve missed"
        ]
      }
    },
    {
      id: "ecosystem", stamp: "10.23",
      metric: { val: "58", label: { ja: "24時間のパッケージ勧告", en: "package advisories in 24 h" } },
      visual: { type: "stack",
        cards: [
          { name: "NEXT.JS use cache", sev: "crit", fix: "16.4.1", cve: null },
          { name: "NEXT.JS /_next/image", sev: "crit", fix: "15.5.28", cve: null },
          { name: "DOMPURIFY", sev: "crit", fix: "3.4.17", cve: null },
          { name: "PILLOW", sev: "crit", fix: "13.0.0", cve: "CVE-2026-96639" },
          { name: "GITPYTHON", sev: "high", fix: "3.2.1", cve: "CVE-2026-114145" },
          { name: "STORYBOOK", sev: "high", fix: "8.6.19", cve: "CVE-2026-114126" }
        ] }, cue: "blip",
      sources: [
        { name: "GitHub Advisory DB", url: "https://api.github.com/advisories",
          note: { ja: "エコシステム側の見え方。修正版つき", en: "the ecosystem view, with patched versions" } },
        { name: "certifi / pip / uv / sigstore", url: "https://pypi.org/pypi/certifi/json",
          note: { ja: "CA バンドルの下限（2026-10-22 公表）", en: "the CA bundle floors published 2026-10-22" } },
        { name: "docs/21 §2.3", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/21-snapshot-1036jst.md",
          note: { ja: "24時間のエコシステム一覧", en: "the 24-hour ecosystem list" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · THE ECOSYSTEM",
        title: "CVE になっていない critical が、2件あった。",
        lede: "GitHub Advisory Database の24時間。Next.js の未認証 RCE 2件には、まだ CVE が付いていない。",
        points: [
          "Next.js の <code>use cache</code> と画像最適化（SVG）の未認証 RCE。修正は <b>16.4.1</b> / <b>15.5.28</b>",
          "DOMPurify 3.4.17、Pillow 13.0.0、GitPython 3.2.1、<code>toml</code> 5.0.1、Storybook 8.6.19",
          "CVE で絞るプロセスには、この2件は最後まで見えない。判断はパッケージ名と修正版で",
          "同じ日に Python の CA バンドルも版番号が出た: <code>certifi</code> 2026.10.19 / <code>pip</code> 26.2.2"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · THE ECOSYSTEM",
        title: "Two criticals that are not CVEs.",
        lede: "24 hours of the GitHub Advisory Database. Both Next.js unauthenticated RCE advisories still have no CVE id.",
        points: [
          "Next.js <code>use cache</code> and image-optimisation (SVG) RCE: fixed in <b>16.4.1</b> / <b>15.5.28</b>",
          "DOMPurify 3.4.17, Pillow 13.0.0, GitPython 3.2.1, <code>toml</code> 5.0.1, Storybook 8.6.19",
          "a process that filters on CVE ids never sees these; decide on package name and patched version",
          "the same day named the Python CA floors: <code>certifi</code> 2026.10.19, <code>pip</code> 26.2.2"
        ]
      }
    },
    {
      id: "node2shell", stamp: "10.22",
      metric: { val: "24.22.0", label: { ja: "動いた版 : 拒否した版は 24.22.1", en: "exploited build : 24.22.1 rejects it" } },
      visual: { type: "decode" }, cue: "crack",
      sources: [
        { name: "Imperva · Node2Shell", url: "https://www.imperva.com/blog/node2shell-from-brotli-data-to-remote-code-execution/",
          note: { ja: "公式 24.22.0 arm64 イメージでの実証。両経路と固定したミドルウェア版", en: "the demonstration on the stock 24.22.0 arm64 image, both paths, pinned middleware" } },
        { name: "The Hacker News on X", url: "https://x.com/TheHackersNews/status/2113538808126038500",
          note: { ja: "この回の出発点になった投稿（07:51 UTC）", en: "the post that started this read (07:51 UTC)" } },
        { name: "Node.js advisory", url: "https://nodejs.org/en/blog/vulnerability/october-2026-security-releases",
          note: { ja: "CVE-2026-111497 と修正版 22.23.4 / 24.22.1 / 26.12.1", en: "CVE-2026-111497 and the fixed 22.23.4 / 24.22.1 / 26.12.1" } },
        { name: "docs/22 §2", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/22-snapshot-2015jst.md",
          note: { ja: "到達経路の訂正と、検証していない範囲", en: "the reachability correction and what was not tested" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · NODE.JS",
        title: "公式ビルドで、動いてしまった。",
        lede: "Imperva が、配布されている Node.js 24.22.0 のイメージ上で、細工した Brotli データからコード実行に成功しました。デバッガも、計測ビルドも要りません。",
        points: [
          "入口は2つ。<code>fetch()</code> が信頼できない Brotli 応答を消費する経路と、Express 5 / body-parser 2 がリクエストボディを展開する経路。素の <code>http.createServer()</code> は自動では展開しない",
          "検証は 24.22.0 Linux arm64 の1ビルド。22.x / 26.x と他のアーキテクチャは未検証で、成功まで複数回の試行を要した",
          "同じ入力は <b>24.22.1</b> が拒否する。実環境の悪用報告はまだ無い",
          "NVD のレコードは CVSS 4.0 の <b>9.2</b> だけで、3.1 が無い。深刻度で絞った CRITICAL 一覧には出てこない"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · NODE.JS",
        title: "On an official build, it worked.",
        lede: "Imperva ran code on the stock Node.js 24.22.0 image from crafted Brotli data — no debugger, no instrumented build.",
        points: [
          "Two entry paths: <code>fetch()</code> consuming an untrusted Brotli response, and Express 5 / body-parser 2 inflating a request body. A bare <code>http.createServer()</code> inflates neither",
          "One build was tested (24.22.0, Linux arm64); 22.x, 26.x and other architectures were not, and it took several attempts",
          "<b>24.22.1</b> rejects the same bytes. No in-the-wild exploitation is reported",
          "The NVD record carries CVSS 4.0 <b>9.2</b> and no 3.1 score, so a severity-filtered CRITICAL list never shows it"
        ]
      }
    },
    {
      id: "prepatch", stamp: "10.17",
      metric: { val: "4 days", label: { ja: "最初の試行 → 勧告", en: "first attempt → advisory" } },
      visual: { type: "before" }, cue: "alarm",
      sources: [
        { name: "AWS · MadPot telemetry", url: "https://aws.amazon.com/blogs/security/amazon-threat-intelligence-identifies-php2shell-exploitation-prior-to-public-disclosure-in-madpot/",
          note: { ja: "2026-10-17 の悪用試行、10-21 02:00 UTC の PoC、IOC", en: "the 2026-10-17 attempt, PoCs from 10-21 02:00 UTC, IOCs" } },
        { name: "Imperva · first 24 hours", url: "https://www.imperva.com/blog/php2shell-early-attack-activity-through-impervas-lens/",
          note: { ja: "482,342 リクエスト / 21,998 サイト / 103 か国。試行であって侵害ではない", en: "482,342 requests / 21,998 sites / 103 countries — attempts, not compromises" } },
        { name: "docs/01", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/01-php2shell.md",
          note: { ja: "修正版と検知の手順", en: "the fixed versions and the hunt" } },
        { name: "docs/22 §3", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/22-snapshot-2015jst.md",
          note: { ja: "「試行」と「侵害」を混ぜない整理", en: "why attempts and compromises are kept apart" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · PHP2SHELL",
        title: "勧告の4日前に、試行は始まっていた。",
        lede: "AWS のハニーポットには 2026-10-17 の悪用試行が残り、公開 PoC はエンバーゴ解除の12時間前から出ていました。開示日は、最初の攻撃日ではありません。",
        points: [
          "修正前の24時間で <b>482,342</b> リクエスト / 122,311 セッション / 21,998 サイト / 103 か国（Imperva の観測）",
          "ただし<b>試行</b>であって侵害ではない。Sophos は Mirai 派生の設置に失敗したとし、Dataminr は既知の侵害ゼロ",
          "KEV は依然として未収載。EPSS は 5.31% / 5.76%",
          "調査の起点は <b>10-17</b>。開示日から始めると、最初の4日が抜ける"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · PHP2SHELL",
        title: "The attempts began four days before the advisory.",
        lede: "AWS honeypot telemetry holds an exploitation attempt dated 2026-10-17, and working PoCs were seen twelve hours before the embargo lifted. Disclosure day was not day one.",
        points: [
          "<b>482,342</b> requests / 122,311 sessions / 21,998 sites / 103 countries in the first 24 hours (Imperva)",
          "Those are <b>attempts</b>, not compromises: Sophos saw the Mirai install fail, and Dataminr reports no known compromises",
          "Still not in KEV. EPSS 5.31% / 5.76%",
          "Hunt from <b>10-17</b>. Starting at the disclosure date loses the first four days"
        ]
      }
    },
    {
      id: "filters", stamp: "10.23",
      metric: { val: "0 rows", label: { ja: "CNA の 9.9 に対する返答", en: "the answer for a CNA 9.9" } },
      visual: { type: "funnel" }, cue: "glitch",
      sources: [
        { name: "NVD API · filtered", url: "https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=CVE-2026-91637&cvssV3Severity=CRITICAL",
          note: { ja: "9.9 があるのに totalResults は 0", en: "totalResults 0, despite a 9.9 on the record" } },
        { name: "NVD · CVE-2026-111497", url: "https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=CVE-2026-111497",
          note: { ja: "CVSS 4.0 のみ。3.1 は無い", en: "CVSS 4.0 only; no 3.1 metric" } },
        { name: "docs/22 §1.2", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/22-snapshot-2015jst.md",
          note: { ja: "6件が出て0件が入った、104 → 98 の内訳", en: "the 104 → 98 accounting: six out, zero in" } },
        { name: "docs/13 §5.4", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/13-recent-criticals.md",
          note: { ja: "件数はリスクではなく開示のまとめ方を測る", en: "a count measures disclosure batching, not risk" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · THE FILTER",
        title: "9.9 でも、一覧には出ない。",
        lede: "NVD の深刻度フィルタは、自分（Primary）の CVSS 3.x だけを数えます。CNA が付けた 9.9 は、同じレコードに載っていても 0 件の答えになります。",
        points: [
          "<code>?cveId=CVE-2026-91637&amp;cvssV3Severity=CRITICAL</code> は <b>0件</b>。レコードには 9.9（Secondary）がある",
          "同じ理由で、悪用中の <code>CVE-2026-111497</code>（CVSS 4.0 のみ 9.2）と <code>CVE-2026-114625</code>（CNA 9.9）も一覧に出ない",
          "10時間で <b>104 → 98</b>。6件が出て0件が入り、直ったものは無い",
          "全深刻度の公開スイープとベンダフィードは、両方を拾っている。絞った一覧は「何が悪用されているか」に答えない"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · THE FILTER",
        title: "A 9.9 that the list cannot show.",
        lede: "NVD's severity filter counts only its own (primary) CVSS 3.x score. A 9.9 attached by the CNA is a zero-row answer, even though the record carries it.",
        points: [
          "<code>?cveId=CVE-2026-91637&amp;cvssV3Severity=CRITICAL</code> returns <b>0 rows</b>; the record holds a 9.9, marked <code>Secondary</code>",
          "Same for the exploited <code>CVE-2026-111497</code> (CVSS 4.0 only, 9.2) and <code>CVE-2026-114625</code> (CNA 9.9)",
          "Ten hours: <b>104 → 98</b>. Six rows out, zero in, nothing fixed",
          "The all-severity sweep and the vendor feeds caught both. A filtered list does not answer \'what is being exploited\'"
        ]
      }
    },
    {
      id: "wide", stamp: "10.22–23",
      metric: { val: "4", label: { ja: "CVE 一覧が名指ししない事案", en: "incidents no CVE list named" } },
      visual: { type: "ledger" }, cue: "confirm",
      sources: [
        { name: "Arista advisory 0199", url: "https://www.arista.com/en/support/advisories-notices/security-advisory/24838-security-advisory-0199",
          note: { ja: "CVE-2026-114625。10/24は一次告知を直接取得、KEV追加も確認", en: "CVE-2026-114625; primary page retrieved and KEV addition confirmed on October 24" } },
        { name: "Capcom · 2026-10-22", url: "https://www.capcom.co.jp/ir/news/html/261022.html",
          note: { ja: "11,774,247件の内訳と経緯", en: "the 11,774,247 breakdown and timeline" } },
        { name: "Onamae.com · 2026-10-21", url: "https://www.onamae.com/news/article/11584",
          note: { ja: "最大 26,739 台を停止、資格情報の変更依頼", en: "up to 26,739 servers suspended, credential rotation" } },
        { name: "docs/22 §4", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/22-snapshot-2015jst.md",
          note: { ja: "確認できたこと / できていないことの表", en: "the verified / not-verified table" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · THE WIDE SWEEP",
        title: "CVE 一覧が名指ししない4件。",
        lede: "この回はニュースと X も取りました。そこから先に見つかり、一次ソースで裏を取った4件。数字はベンダが公表したままです。",
        points: [
          "Arista VeloCloud Orchestrator <code>CVE-2026-114625</code>: 悪用中の 0-day、<b>9.9</b>。ログイン済みなら superuser。オンプレは 5.2.3.18 / 6.1.3.10 / 6.4.2.12",
          "Linux KSMBD: <code>ZDI-CAN-33774</code> は認証不要の 9.0。CVE も mainline 修正もまだ無い",
          "カプコン CAPCOM ID <b>11,774,247</b> 件。お名前.com デスクトップクラウドは最大 <b>26,739</b> 台を停止",
          "報道は導線、根拠はベンダのページ。Arista は10/24に一次告知を直接取得。実悪用・認証条件・修正版を再確認した"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · THE WIDE SWEEP",
        title: "Four incidents no CVE list named.",
        lede: "This read also collected the news and X. Four incidents were found there first, then checked against the vendor's own page. Figures are the vendors'.",
        points: [
          "Arista VeloCloud Orchestrator <code>CVE-2026-114625</code>: an exploited 0-day at <b>9.9</b>; any logged-in user becomes a superuser. On-prem fix 5.2.3.18 / 6.1.3.10 / 6.4.2.12",
          "Linux KSMBD: <code>ZDI-CAN-33774</code> needs no authentication, scores 9.0, and has neither a CVE nor a mainline fix",
          "Capcom CAPCOM ID: <b>11,774,247</b> records. Onamae Desktop Cloud suspended up to <b>26,739</b> servers",
          "The press is the lead, the vendor page is the evidence. Arista’s primary page was retrieved on October 24; exploitation, authentication requirements and fixes were rechecked"
        ]
      }
    },
    {
      id: "php-next", stamp: "10.23",
      metric: { val: "1 line", label: { ja: "次の定期リリースまでの緩和", en: "the mitigation until the next release" } },
      visual: { type: "checklist" }, cue: "confirm",
      sources: [
        { name: "PHP · 2026-10-23-1", url: "https://www.php.net/archive/2026.php#2026-10-23-1",
          note: { ja: "情報提供アドバイザリの全文。4条件と1行の緩和", en: "the whole advisory: four conditions, one mitigation" } },
        { name: "NVD · CVE-2026-115560", url: "https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=CVE-2026-115560",
          note: { ja: "2026-10-23 時点で 0件（スコアも影響版も無い）", en: "0 results on 2026-10-23 — no score, no versions" } },
        { name: "GHSA-6wmf-4rv5-p3rp", url: "https://github.com/php/php-src/security/advisories/GHSA-6wmf-4rv5-p3rp",
          note: { ja: "緩和策の参照先は 10-21 の php2shell 勧告（115560 のものではない）", en: "the mitigation reference: the 10-21 php2shell advisory, not one for 115560" } },
        { name: "docs/23", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/23-php-cve-2026-115560.md",
          note: { ja: "確認コマンドと、PHP が言っていないことの一覧", en: "the check commands, and what PHP has not said" } }
      ],
      ja: {
        kicker: "POSTSCRIPT · PHP, TWO DAYS LATER",
        title: "緊急修正は、出ていません。",
        lede: "PHP が 10-23 に公表した CVE-2026-115560 は、別の RCE 経路。影響版もスコアも修正版も示さず、次の定期リリースで完全な勧告を出すとしています。",
        points: [
          "条件は4つすべて。設定で <code>php_binary</code> / <code>php_serialize</code>、実行中に <code>ini_set</code> で <code>php</code> へ、<code>session_start()</code> より前、そして upload progress が有効",
          "実行中に handler を変えないアプリは、機能を有効のままで構わない — PHP 自身がそう書いています",
          "対策は1行: <b><code>session.upload_progress.enabled=0</code></b>。10-21 の 109619 の緩和と同じで、適用済みなら追加作業は無い",
          "前回10/23取得ではNVDレコード無し。今回のPHP告知は変わらず、KEV追加17件にも115560は無し。未掲載は安全の証明ではない"
        ]
      },
      en: {
        kicker: "POSTSCRIPT · PHP, TWO DAYS LATER",
        title: "No emergency patch this time.",
        lede: "CVE-2026-115560, published on 10-23, is a different RCE path. PHP gives no affected versions, no score and no fix, and promises a full advisory with the next routine release.",
        points: [
          "All four conditions: set <code>php_binary</code> / <code>php_serialize</code>, switch to <code>php</code> at runtime with <code>ini_set</code>, before <code>session_start()</code>, with upload progress on",
          "Applications that never change the handler at runtime can leave the feature enabled — PHP says so itself",
          "The mitigation is one line: <b><code>session.upload_progress.enabled=0</code></b> — the same one from 10-21, so if it is already in place, nothing more to do",
          "No NVD record at the October 23 check. PHP’s advisory is unchanged; the 17 recent KEV additions do not include 115560. Absence is not proof of safety"
        ]
      }
    },
    {
      "id": "update-scope",
      "stamp": "10.24",
      "metric": {
        "val": "24",
        "label": {
          "ja": "reviewed groups",
          "en": "reviewed groups"
        }
      },
      "visual": { "type": "intelConfluence" },
      "cue": "blip",
      "sources": [
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-SCOPE",
        "title": "CVEの外まで、もう一度。",
        "lede": "10-24の広域調査。新着と更新、開示チャネルと国内製品まで見直し、重点24事案群を出典付きで整理しました。",
        "points": [
          "直近30時間のNVDは<b>新規526 / 更新3,531</b>。重複するため合算しません",
          "GitHubは窓内<b>82勧告</b>、うちCritical 6。CVE未付与も対象",
          "KEVは10/10以降の追加<b>17件</b>。研究者・公式14フィードとJVNも取得",
          "24は製品・事案をまとめた群の数。新規侵害24件という意味ではありません"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-SCOPE",
        "title": "Beyond the CVE list, again.",
        "lede": "The October 24 sweep checks new and modified records, disclosure channels and domestic products. Twenty-four priority groups now have conditions, actions and sources.",
        "points": [
          "NVD, last 30 hours: <b>526 published / 3,531 modified</b>. The sets overlap; do not add them",
          "<b>82 GitHub advisories</b> in-window, six critical. Items without CVEs count too",
          "All <b>17 KEV additions</b> since October 10, plus 14 research/official feeds and JVN",
          "24 counts reviewed product/incident groups, not 24 newly confirmed breaches"
        ]
      }
    },
    {
      "id": "update-exploited",
      "stamp": "10.24",
      "metric": {
        "val": "2",
        "label": {
          "ja": "KEV additions · 10.23",
          "en": "KEV additions · 10.23"
        }
      },
      "visual": { "type": "exploitIsolation" },
      "cue": "blip",
      "sources": [
        {
          "name": "Arista VeloCloud Orchestrator",
          "url": "https://www.arista.com/en/support/advisories-notices/security-advisory/24838-security-advisory-0199",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Nextcloud Built-in CODE Server",
          "url": "https://github.com/CollaboraOnline/online/security/advisories/GHSA-g3vx-3m76-fghh",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-EXPLOITED",
        "title": "まず、悪用されている2件。",
        "lede": "Arista VCOとNextcloud Built-in CODEが10-23にKEV追加。CISAは両方にフォレンジック調査を要求しています。",
        "points": [
          "VCOは<b>低権限の有効アカウント</b>でも昇格。オンプレ5.2.3.18 / 6.1.3.10 / 6.4.2.12以降へ",
          "Built-in CODEは<b>26.4.303以降へ更新、または削除</b>。アプリ無効化だけでは防げない",
          "CODE停止中のproxy.phpが条件。Standalone Collabora Onlineは対象外",
          "CISA期限は<b>10/26</b>（米連邦向け）。修正前の証拠保全、修正後も侵害調査"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-EXPLOITED",
        "title": "Start with the two being exploited.",
        "lede": "Arista VCO and Nextcloud Built-in CODE entered KEV on October 23. Both entries require forensic triage.",
        "points": [
          "VCO: a <b>valid low-privilege account</b> can escalate. On-prem fixes: 5.2.3.18 / 6.1.3.10 / 6.4.2.12",
          "Built-in CODE: <b>update to 26.4.303 or remove it</b>. Disabling the app is insufficient",
          "The vulnerable proxy.php path requires the CODE process to be stopped. Standalone Collabora is unaffected",
          "CISA federal due date: <b>October 26</b>. Preserve evidence and investigate compromise alongside patching"
        ]
      }
    },
    {
      "id": "update-packages",
      "stamp": "10.24",
      "metric": {
        "val": "4",
        "label": {
          "ja": "package boundaries",
          "en": "package boundaries"
        }
      },
      "visual": { "type": "packageBoundaries" },
      "cue": "blip",
      "sources": [
        {
          "name": "Pillow",
          "url": "https://github.com/python-pillow/Pillow/security/advisories/GHSA-5x8w-8jj5-q52h",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Pillow",
          "url": "https://pillow.readthedocs.io/en/stable/releasenotes/13.0.0.html",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Wasmtime / Cranelift",
          "url": "https://github.com/bytecodealliance/wasmtime/security/advisories/GHSA-897f-g5gm-fmxm",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Laravel TokenGuard",
          "url": "https://github.com/laravel/framework/security/advisories/GHSA-f9x3-7vq9-cph6",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Echo Proxy middleware",
          "url": "https://github.com/labstack/echo/security/advisories/GHSA-cxf3-9h37-7rr8",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-PACKAGES",
        "title": "画像、Wasm、認証、プロキシ。",
        "lede": "名前の違う4つの境界を、別々の条件で確認します。どれも点数だけでは自分の露出が分かりません。",
        "points": [
          "<b>Pillow 13.0.0</b>へ。FPXはolefile導入時、拡張子に関係なく画像処理へ届く。公開PoCは固定構成での実証",
          "<b>Wasmtime -115889</b>: 36系列は36.0.19、37〜42は43.0.0以降。Craneliftで非信頼Wasmを処理する境界",
          "<b>Laravel 12.68.0 / 13.29.0</b>へ。TokenGuard + 特定MySQL/MariaDB構成で認証回避",
          "<b>Echo 4.16.1 / 5.4.1</b>へ。WebSocket拒否後の接続がroute認可を迂回。upstream側の独立認可は別"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-PACKAGES",
        "title": "Images, Wasm, auth, proxies.",
        "lede": "Four boundaries, four sets of conditions. A severity label alone cannot establish whether your deployment is exposed.",
        "points": [
          "<b>Pillow 13.0.0</b>: FPX reaches image processing when olefile is installed, regardless of extension. The PoC uses a pinned setup",
          "<b>Wasmtime -115889</b>: 36.0.19 on the 36 line; 43.0.0+ for lines 37–42. Check untrusted Wasm compiled by Cranelift",
          "<b>Laravel 12.68.0 / 13.29.0</b>: TokenGuard bypass with particular MySQL/MariaDB configurations",
          "<b>Echo 4.16.1 / 5.4.1</b>: rejected WebSocket upgrades can bypass route-level checks, not independent upstream authorization"
        ]
      }
    },
    {
      "id": "update-runtime",
      "stamp": "10.24",
      "metric": {
        "val": "3",
        "label": {
          "ja": "runtime checks",
          "en": "runtime checks"
        }
      },
      "visual": { "type": "bundledLayers" },
      "cue": "blip",
      "sources": [
        {
          "name": "Ruby Onigmo",
          "url": "https://www.ruby-lang.org/en/news/2026/10/23/regexp-fixes-for-gitlab-cves/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "IO::Compress::Brotli",
          "url": "https://seclists.org/oss-sec/2026/q4/367",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "NGINX Open Source / Plus",
          "url": "https://nginx.org/en/security_advisories.html",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "NGINX Open Source / Plus",
          "url": "https://seclists.org/oss-sec/2026/q4/362",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-RUNTIME",
        "title": "アプリの下も、同梱物も。",
        "lede": "GitLab名義のCVEでもRuby利用者に関係し、OSのBrotliを更新してもPerlの同梱コピーは残ります。",
        "points": [
          "<b>Ruby 4.0.9 / 3.4.12 / 3.3.13</b>へ。攻撃者の正規表現をコンパイルするアプリが対象",
          "<code>Regexp.timeout</code>や長さ制限では不十分。4.0.8は全修正ではない",
          "<b>IO::Compress::Brotli 0.023</b>へ。対象は0.004001以上0.023未満。OSライブラリ更新だけでは直らない",
          "<b>NGINX 1.30.6 / 1.31.7</b>へ。5件は構成依存で、一部のRCEにはASLR回避等も必要"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-RUNTIME",
        "title": "Below the app, inside the bundle.",
        "lede": "GitLab-named CVEs can affect Ruby users, and an OS Brotli update leaves Perl’s bundled copy unchanged.",
        "points": [
          "<b>Ruby 4.0.9 / 3.4.12 / 3.3.13</b>: applications compiling attacker-controlled regexp patterns are affected",
          "<code>Regexp.timeout</code> and length limits are insufficient. 4.0.8 lacks the complete fix",
          "<b>IO::Compress::Brotli 0.023</b>: affected range starts at 0.004001. Updating system Brotli alone does not fix it",
          "<b>NGINX 1.30.6 / 1.31.7</b>: five configuration-dependent issues; some execution paths also need ASLR bypass"
        ]
      }
    },
    {
      "id": "update-agents",
      "stamp": "10.24",
      "metric": {
        "val": "4",
        "label": {
          "ja": "agent boundaries",
          "en": "agent boundaries"
        }
      },
      "visual": { "type": "agentPermissions" },
      "cue": "blip",
      "sources": [
        {
          "name": "PraisonAI AgentOS",
          "url": "https://github.com/MervinPraison/PraisonAI/security/advisories/GHSA-892r-p3jq-jp24",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "ReqLLM WebSocket",
          "url": "https://github.com/agentjido/req_llm/security/advisories/GHSA-6vww-5m28-f26v",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "obsidian-tc MCP HTTP transport",
          "url": "https://github.com/The-40-Thieves/obsidian-tc/security/advisories/GHSA-pqh8-4pj7-32xx",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "obsidian-tc MCP HTTP transport",
          "url": "https://github.com/The-40-Thieves/obsidian-tc/security/advisories/GHSA-84c9-qqpq-2pq5",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "AWS Multi Model Server",
          "url": "https://aws.amazon.com/security/security-bulletins/2026-148-aws/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "x402 SDK",
          "url": "https://v12.sh/blog/x402",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "x402 SDK",
          "url": "https://github.com/x402-foundation/x402/pull/3124",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "x402 SDK",
          "url": "https://github.com/x402-foundation/x402/pull/3132",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "x402 SDK",
          "url": "https://github.com/x402-foundation/x402/pull/3133",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-AGENTS",
        "title": "エージェントの権限を、誰が使えるか。",
        "lede": "認証、TLS、ノートの分離、モデル読込。AIの名前がつく前からある境界が、秘密とツールを守っています。",
        "points": [
          "<b>PraisonAI 4.6.59</b>へ。AgentOSは旧修正版4.5.128でも無認証chatが残った",
          "<b>req_llm 1.29.0</b>へ。1.9.0以降のWebSocket経路でTLS検証欠如。HTTP経路は別",
          "<b>obsidian-tc 1.3.1</b>へ。loopbackでもOrigin/DNS rebindingとvault分離を確認",
          "<b>AWS Multi Model ServerはEOL</b>。修正版なし、移行が必要。x402は支出上限と署名originを別途確認"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-AGENTS",
        "title": "Who can use the agent’s authority?",
        "lede": "Authentication, TLS, vault isolation and model loading guard the tools and secrets an agent can reach.",
        "points": [
          "<b>PraisonAI 4.6.59</b>: AgentOS chat remained unauthenticated even after the older 4.5.128 fix claim",
          "<b>req_llm 1.29.0</b>: WebSocket TLS verification missing since 1.9.0. HTTP paths differ",
          "<b>obsidian-tc 1.3.1</b>: loopback still needs Origin/DNS-rebinding checks and vault isolation",
          "<b>AWS Multi Model Server is EOL</b>: no fixed release; migrate. Separately review x402 spending limits and signing origins"
        ]
      }
    },
    {
      "id": "update-japan",
      "stamp": "10.24",
      "metric": {
        "val": "3",
        "label": {
          "ja": "domestic checks",
          "en": "domestic checks"
        }
      },
      "visual": { "type": "domesticRoutes" },
      "cue": "blip",
      "sources": [
        {
          "name": "プリザンター LDAP",
          "url": "https://jvn.jp/jp/JVN82312317/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "LINE LIFF SDK",
          "url": "https://jvn.jp/vu/JVNVU91023667/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "国内Web/API連続不正アクセス",
          "url": "https://www.jpcert.or.jp/at/2026/at260030.html",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-JAPAN",
        "title": "国内の業務システムも。",
        "lede": "外部公開する開発基盤だけではありません。業務アプリ、LINE連携、管理APIの境界を確認します。",
        "points": [
          "<b>プリザンター1.5.9.1</b>へ。Linux/Docker等 + LDAPの特定構成で、有効IDだけのログインが可能",
          "<b>LIFF SDK 2.31.1</b>へ。2.20.0〜2.31.0にDOM XSS",
          "<b>JPCERT 10/23更新</b>: AIペネトレーション基盤の悪用試行をcase Eとして追加",
          "API単位の認可、token最小権限/期限、rate limit、不要な管理公開停止。IPやJA4だけで侵害を断定しない"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-JAPAN",
        "title": "Include domestic business systems.",
        "lede": "The review also covers business apps, LINE integrations and management APIs.",
        "points": [
          "<b>Pleasanter 1.5.9.1</b>: particular LDAP deployments on Linux/Docker and other affected configurations allow passwordless login with a valid ID",
          "<b>LIFF SDK 2.31.1</b>: DOM XSS affects 2.20.0 through 2.31.0",
          "<b>JPCERT October 23 update</b>: case E adds abuse of AI penetration-testing platforms",
          "Check authorization per API, token scope/expiry, rate limits and exposed admin services. IP or JA4 alone is not proof of compromise"
        ]
      }
    },
    {
      "id": "update-devices",
      "stamp": "10.24",
      "metric": {
        "val": "72",
        "label": {
          "ja": "HPE AOS CVEs",
          "en": "HPE AOS CVEs"
        }
      },
      "visual": { "type": "firmwareFleet" },
      "cue": "blip",
      "sources": [
        {
          "name": "HPE Aruba AOS",
          "url": "https://csaf.arubanetworking.hpe.com/2026/hpe_networking_-_hpesbnw05162.json",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "三菱電機 GENESIS / ICONICS等",
          "url": "https://jvn.jp/vu/JVNVU93251594/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Lenovo Tablet AVB",
          "url": "https://jvn.jp/jp/JVN33436631/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-DEVICES",
        "title": "機器は、製品系列まで。",
        "lede": "HPEの公式CSAFは72件、うち8件がCVSS10.0。産業製品や端末では、修正版が出ない機種もあります。",
        "points": [
          "<b>HPE AOS</b>: 10.8.1.2 / 10.7.2.7 / 10.4.1.14 / 8.13.3.1 / 8.10.0.24。CVEと製品系列を照合",
          "<b>三菱電機 GENESIS / ICONICS等</b>: 固定challenge response、DCOM、libwebpなど。製品別修正/回避策へ",
          "<b>Lenovo AVB</b>: 公開テスト鍵を使用した複数端末。物理アクセスが条件。EOLは修正なし",
          "満点や機種数を、実悪用確認と混同しない。対応不能の製品は移行も判断"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-DEVICES",
        "title": "Match devices to their release line.",
        "lede": "HPE’s official CSAF contains 72 CVEs, eight at 10.0. Industrial products and devices can also lack a fixed release.",
        "points": [
          "<b>HPE AOS</b>: 10.8.1.2 / 10.7.2.7 / 10.4.1.14 / 8.13.3.1 / 8.10.0.24. Match each CVE to its product line",
          "<b>Mitsubishi GENESIS / ICONICS and others</b>: fixed challenge responses, DCOM and libwebp. Follow product-specific fixes or mitigations",
          "<b>Lenovo AVB</b>: public test keys in multiple tablets; physical access required. EOL models receive no fix",
          "Maximum severity is not confirmed exploitation. Consider migration where a product cannot be repaired"
        ]
      }
    },
    {
      "id": "update-trust",
      "stamp": "10.24",
      "metric": {
        "val": "3",
        "label": {
          "ja": "trust checks",
          "en": "trust checks"
        }
      },
      "visual": { "type": "trustRenewal" },
      "cue": "blip",
      "sources": [
        {
          "name": "Firefox / Thunderbird",
          "url": "https://www.mozilla.org/en-US/security/advisories/mfsa2026-111/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Firefox / Thunderbird",
          "url": "https://www.mozilla.org/en-US/security/advisories/mfsa2026-116/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "Firefox / Thunderbird",
          "url": "https://www.mozilla.org/en-US/security/advisories/mfsa2026-115/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "BlackX UEFI bootkit",
          "url": "https://securelist.com/uefi-bootkit-blackx/121539/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "k0t network-edge intrusion",
          "url": "https://www.group-ib.com/blog/stray-cat-network-edge/",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "jxrlib JPEG XR",
          "url": "https://seclists.org/oss-sec/2026/q4/368",
          "note": {
            "ja": "影響条件・対応の一次根拠",
            "en": "Primary evidence for conditions and response"
          }
        },
        {
          "name": "10-24 detailed snapshot / register",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/24-snapshot-20261024.ja.md",
          "note": {
            "ja": "取得窓・全24事案群・KEV17件・保存データ",
            "en": "Collection windows, 24 reviewed groups, 17 KEV rows and evidence"
          }
        }
      ],
      "ja": {
        "kicker": "10-24 UPDATE · UPDATE-TRUST",
        "title": "更新した、その先の確認。",
        "lede": "ブロックリスト、起動の信頼、流出した資格情報。パッチの適用だけでは終わらない部分も記録しました。",
        "points": [
          "<b>Firefox 158.0.1 / Android 158.0.2</b>等はeMudhra中間CA遮断を組込。Thunderbird 153.5.1はメール認証関連も修正",
          "<b>BlackX</b>は管理者権限取得後のbootkit。OSパッチとSecure BootのDBX失効反映は別",
          "<b>k0t調査の70,000超</b>は資格情報等。被害企業数ではない。更新と並行して鍵・残存アクセスを調査",
          "JPEG XRの<b>jxrlib</b>も研究報告あり。CVE未確認、コード実行の証拠なし。配布元の修正状態を確認"
        ]
      },
      "en": {
        "kicker": "10-24 UPDATE · UPDATE-TRUST",
        "title": "Verify what follows the update.",
        "lede": "Block lists, boot trust and stolen credentials need checks beyond installing a patch.",
        "points": [
          "<b>Firefox 158.0.1 / Android 158.0.2</b> and other patched lines embed eMudhra blocks. Thunderbird 153.5.1 also fixes mail-auth issues",
          "<b>BlackX</b> follows administrator access. OS patching and Secure Boot DBX revocations are separate checks",
          "<b>70,000+ in the k0t report</b> counts credentials and related data, not companies. Investigate keys and persistent access",
          "<b>jxrlib</b> JPEG XR memory bugs were reported without known CVEs or evidence of code execution. Check distributor fixes"
        ]
      }
    },
    {
      "id": "oct25-priorities",
      "stamp": "10.25",
      "metric": null,
      "visual": {
        "type": "ledger",
        "rows": [{"name":"PUBLISHED CVEs","figure":"99","tone":"cyan"},{"name":"MODIFIED CVEs","figure":"5,432","tone":"amber"},{"name":"KEV VERSION","figure":"10.23","tone":"green"},{"name":"CUTOFF / JST","figure":"16:34","tone":"cyan"}]
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Patch the Planet",
          "url": "https://patchtheplanet.org/",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "CISA KEV",
          "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "10-25 snapshot",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/25-snapshot-20261025.ja.md",
          "note": {
            "ja": "基準時刻・取得時刻・留保事項",
            "en": "Cutoff, retrieval and limitations"
          }
        }
      ],
      "ja": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "更新を、届くところまで。",
        "lede": "10月25日16:34 JSTを基準に、前日の調査を補完。取得は基準時刻後で、すべてが今日の新規発生ではありません。",
        "points": [
          "<b>Patch the Planet</b> を推奨。オープンソースの脆弱性修正を支える取り組みです",
          "実悪用済みの公開資産 → 緊急更新 → 鍵と権限の調査 → 同梱コピーまで検証",
          "NVD固定窓は新規<b>99</b>件・更新<b>5,432</b>件。重複するため足さない",
          "KEVは10/23版のまま。新規掲載なしを安全宣言にしない"
        ]
      },
      "en": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "Take the update all the way through.",
        "lede": "Review cutoff: October 25, 16:34 JST. Retrieved afterward; newly covered information is not necessarily a new incident.",
        "points": [
          "Support open-source remediation through <b>Patch the Planet</b>",
          "Exploited exposure → urgent releases → keys and permissions → bundled copies",
          "Fixed-window NVD: <b>99</b> published / <b>5,432</b> modified. The sets overlap",
          "KEV remains October 23. No new catalog entries does not establish safety"
        ]
      }
    },
    {
      "id": "oct25-fortinet",
      "stamp": "10.25",
      "metric": null,
      "visual": {
        "type": "ladder",
        "steps": [
          "FortiOS",
          "Manager",
          "Analyzer",
          "Mail",
          "Authenticator"
        ]
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Fortinet",
          "url": "https://www.fortinet.com/blog/ciso-collective/fortinet-releases-security-hardening-release-for-multiple-products",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "10-25 snapshot",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/25-snapshot-20261025.ja.md",
          "note": {
            "ja": "基準時刻・取得時刻・留保事項",
            "en": "Cutoff, retrieval and limitations"
          }
        }
      ],
      "ja": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "CVEの公開を、待たない。",
        "lede": "Fortinetは5製品の緊急hardening更新を案内。詳細PSIRTは11月10日予定です。",
        "points": [
          "<b>FortiOS</b>: 8.0.2 / 7.6.8 / 7.4.13 / 7.2.14",
          "<b>Manager / Analyzer</b>: 8.0.2 / 7.6.8 / 7.4.12 / 7.2.13",
          "<b>Mail</b>: 8.0.2 / 7.6.7 / 7.4.9。<b>Authenticator</b>: 8.0.4 / 6.6.11",
          "機種・系列・更新経路を照合。管理公開制限は暫定策。告知から実悪用を推定しない"
        ]
      },
      "en": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "Do not wait for the CVE list.",
        "lede": "Fortinet urges priority hardening updates across five products. Detailed PSIRT notices are planned for November 10.",
        "points": [
          "<b>FortiOS</b>: 8.0.2 / 7.6.8 / 7.4.13 / 7.2.14",
          "<b>Manager / Analyzer</b>: 8.0.2 / 7.6.8 / 7.4.12 / 7.2.13",
          "<b>Mail</b>: 8.0.2 / 7.6.7 / 7.4.9. <b>Authenticator</b>: 8.0.4 / 6.6.11",
          "Match model, branch and upgrade path. Exposure controls are interim; this notice alone does not confirm exploitation"
        ]
      }
    },
    {
      "id": "oct25-runtime-trust",
      "stamp": "10.25",
      "metric": null,
      "visual": {
        "type": "chain",
        "nodes": ["CA KEY", "JAVA", "PYTHON", "TLS"]
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Oracle",
          "url": "https://www.oracle.com/security-alerts/alert-cve-2026-114820.html",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "Oracle operations",
          "url": "https://ops.java/emudhra",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "Python",
          "url": "https://mail.python.org/archives/list/security-announce%40python.org/message/FNAJMZV6XQYLVPABNINDMF3VF66AYLW4/",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "10-25 snapshot",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/25-snapshot-20261025.ja.md",
          "note": {
            "ja": "基準時刻・取得時刻・留保事項",
            "en": "Cutoff, retrieval and limitations"
          }
        }
      ],
      "ja": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "ブラウザーの外に残る、信頼。",
        "lede": "Javaには10/24の緊急更新、Python sslには侵害済み鍵のdenylist。定例更新だけで完了とは言えません。",
        "points": [
          "<b>Java CVE-2026-114820</b>: 緊急更新または公式keystore/失効確認手順。各JREを再起動",
          "Oracle表の8u511-b32等は<b>影響版</b>。修正版として転記しない",
          "<b>Python CVE-2026-115557</b>: mainマージと配布版への反映は別。配布元で確認",
          "OS、certifi、同梱JRE、コンテナ、独自ストアを棚卸し"
        ]
      },
      "en": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "Trust remains outside the browser.",
        "lede": "Java has an October 24 emergency alert; Python ssl adds a compromised-key denylist. Routine updates alone do not prove completion.",
        "points": [
          "<b>Java CVE-2026-114820</b>: emergency update or official keystore/revocation mitigation; restart each runtime",
          "Oracle’s table lists <b>affected</b> versions, not the builds to install",
          "<b>Python CVE-2026-115557</b>: main merged; confirm delivery in each installed distribution",
          "Inventory OS stores, certifi, bundled JREs, containers and custom trust stores"
        ]
      }
    },
    {
      "id": "oct25-dns",
      "stamp": "10.25",
      "metric": null,
      "visual": {
        "type": "ladder",
        "steps": [
          "BIND",
          "Unbound",
          "Recursor",
          "Auth DNS",
          "Knot DNS"
        ]
      },
      "cue": "blip",
      "sources": [
        {
          "name": "ISC",
          "url": "https://kb.isc.org/docs/cve-2026-94300",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "NLnet Labs",
          "url": "https://nlnetlabs.nl/projects/unbound/security-advisories/",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "PowerDNS Recursor",
          "url": "https://docs.powerdns.com/recursor/security-advisories/powerdns-advisory-2026-12.html",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "PowerDNS Authoritative",
          "url": "https://doc.powerdns.com/authoritative/security-advisories/powerdns-advisory-2026-13.html",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "Knot",
          "url": "https://www.knot-dns.cz/2026-10-21-version-362.html",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "10-25 snapshot",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/25-snapshot-20261025.ja.md",
          "note": {
            "ja": "基準時刻・取得時刻・留保事項",
            "en": "Cutoff, retrieval and limitations"
          }
        }
      ],
      "ja": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "DNSは、製品を分けて。",
        "lede": "BINDだけでなく、resolverと権威DNSにも更新。似た名前の製品でも更新先は異なります。",
        "points": [
          "<b>BIND</b>: 9.20.30 / 9.21.27。GSS-TSIG再送と構成依存の条件を照合",
          "<b>Unbound</b>: 1.26.2。DoQ・検証・負荷の5件",
          "<b>PowerDNS Recursor</b>: 5.3.12 / 5.4.8。<b>Authoritative</b>: 4.9.18 / 5.0.8 / 5.1.5",
          "<b>Knot DNS</b>: 3.6.2。Knot Resolverとは別。CVE数と実悪用数を混同しない"
        ]
      },
      "en": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "Separate the DNS products.",
        "lede": "Resolvers and authoritative servers also need review. Similar product names do not share update versions.",
        "points": [
          "<b>BIND</b>: 9.20.30 / 9.21.27; check GSS-TSIG replay and configuration prerequisites",
          "<b>Unbound</b>: 1.26.2 covers five DoQ, validation and load issues",
          "<b>PowerDNS Recursor</b>: 5.3.12 / 5.4.8. <b>Authoritative</b>: 4.9.18 / 5.0.8 / 5.1.5",
          "<b>Knot DNS</b>: 3.6.2; distinct from Knot Resolver. CVE counts do not count observed attacks"
        ]
      }
    },
    {
      "id": "oct25-cloud-access",
      "stamp": "10.25",
      "metric": null,
      "visual": {
        "type": "chain",
        "nodes": [
          "OAUTH",
          "GRAPH",
          "KEYS",
          "ROLES"
        ]
      },
      "cue": "blip",
      "sources": [
        {
          "name": "ConnectWise",
          "url": "https://www.connectwise.com/company/trust/advisories",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "Microsoft",
          "url": "https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "LiteLLM",
          "url": "https://docs.litellm.ai/blog/security-incident-oct-21-2026-attack-chain",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "10-25 snapshot",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/25-snapshot-20261025.ja.md",
          "note": {
            "ja": "基準時刻・取得時刻・留保事項",
            "en": "Cutoff, retrieval and limitations"
          }
        }
      ],
      "ja": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "直した後に、権限が残る。",
        "lede": "ConnectWiseの一次確認とLiteLLMの確定原因を反映。ベンダーの復旧だけで、顧客側の残存アクセスは消えません。",
        "points": [
          "<b>ConnectWise</b>: 正式な復旧指示まで無効維持。10/26は段階再開の目標",
          "削除を急がず証拠を保存。service principal認証、Graph操作、追加鍵・所有者・権限を調査",
          "<b>LiteLLM</b>: 未失効master key → GitHub OAuth token → CI秘密。初期推測を更新",
          "影響環境で先にpipを起動しない。隔離・再構築と到達可能な鍵の失効"
        ]
      },
      "en": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "Permissions can survive the repair.",
        "lede": "Primary ConnectWise evidence and final LiteLLM findings supersede earlier uncertainty. Provider recovery does not clear customer-side persistence.",
        "points": [
          "<b>ConnectWise</b>: keep connections disabled pending formal instructions; October 26 is a target",
          "Preserve evidence before deletion. Review service-principal sign-ins, Graph activity, new keys, owners and grants",
          "<b>LiteLLM</b>: unrevoked master key → GitHub OAuth token → CI secrets; replace early speculation",
          "Do not launch pip on suspect hosts first. Isolate, rebuild cleanly and revoke reachable credentials"
        ]
      }
    },
    {
      "id": "oct25-bundles",
      "stamp": "10.25",
      "metric": null,
      "visual": {
        "type": "ledger",
        "rows": [
          {
            "name": "BUN / BROTLI",
            "figure": "REBUILD",
            "tone": "cyan"
          },
          {
            "name": "POSTIZ",
            "figure": "2.25.3",
            "tone": "green"
          },
          {
            "name": "ATS 9.2.16",
            "figure": "EXCEPTION",
            "tone": "amber"
          },
          {
            "name": "OPC UA CLIENT",
            "figure": "1.5.7",
            "tone": "green"
          }
        ]
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Bun",
          "url": "https://github.com/oven-sh/bun/security/advisories/GHSA-663w-cv8g-jj2p",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "Python packages",
          "url": "https://github.com/advisories/GHSA-9v8h-qqgm-4m35",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "Postiz release",
          "url": "https://github.com/gitroomhq/postiz-app/releases/tag/v2.25.3",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "Apache",
          "url": "https://seclists.org/oss-sec/2026/q4/374",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "open62541",
          "url": "https://github.com/open62541/open62541/releases/tag/v1.5.7",
          "note": {
            "ja": "一次資料・影響条件と対応",
            "en": "Primary evidence, conditions and response"
          }
        },
        {
          "name": "10-25 snapshot",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/25-snapshot-20261025.ja.md",
          "note": {
            "ja": "基準時刻・取得時刻・留保事項",
            "en": "Cutoff, retrieval and limitations"
          }
        }
      ],
      "ja": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "同梱先と、例外を確認。",
        "lede": "圧縮処理、プロキシ、SNS連携、産業クライアント。同じ更新作業でも完了条件が違います。",
        "points": [
          "<b>Brotli</b>: Bun 1.4.4、brotli 1.2.1 / brotlicffi 1.2.1.0。コンパイル済みBun実行物も再ビルド",
          "<b>Postiz</b>: 2.25.3。登録ユーザーと連携機能の条件を確認",
          "<b>ATS</b>: 9.2.16 / 10.1.5 / 10.2.1。ただしCVE-2026-111817は<b>9.2.16で未修正</b>",
          "<b>open62541</b>: 1.5.7。悪性OPC UAサーバーから型定義を受けるクライアントも対象"
        ]
      },
      "en": {
        "kicker": "10-25 UPDATE · 16:34 JST",
        "title": "Check bundled copies and exceptions.",
        "lede": "Compression, proxies, social integrations and industrial clients have different completion criteria.",
        "points": [
          "<b>Brotli</b>: Bun 1.4.4, brotli 1.2.1 / brotlicffi 1.2.1.0; rebuild compiled Bun executables",
          "<b>Postiz</b>: 2.25.3; registered users and integration prerequisites matter",
          "<b>ATS</b>: 9.2.16 / 10.1.5 / 10.2.1, but CVE-2026-111817 is <b>not fixed in 9.2.16</b>",
          "<b>open62541</b>: 1.5.7; clients importing remote OPC UA type definitions also need review"
        ]
      }
    },
    {
      "id": "http2shell",
      "stamp": "10.24",
      "metric": {
        "val": "9.2",
        "label": {
          "ja": "Google CNA · CVSS v4.0",
          "en": "Google CNA · CVSS v4.0"
        }
      },
      "visual": {
        "type": "ledger",
        "rows": [
          {
            "name": "SHARED BROTLI DECODER",
            "figure": "1 CVE",
            "tone": "amber"
          },
          {
            "name": "ENVOY DECOMPRESSION",
            "figure": "PATCH",
            "tone": "green"
          },
          {
            "name": "ISTIO DECOMPRESSION",
            "figure": "PATCH",
            "tone": "green"
          },
          {
            "name": "FETCHED RESPONSES",
            "figure": "CHECK",
            "tone": "cyan"
          }
        ]
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Requested post",
          "url": "https://x.com/EdwardTWinz/status/2113965463931666585",
          "note": {
            "ja": "発見の入口。技術的根拠は下記一次資料",
            "en": "Discovery lead; primary technical evidence follows"
          }
        },
        {
          "name": "Patch the Planet · Brotli",
          "url": "https://patchtheplanet.org/brotli",
          "note": {
            "ja": "同梱先・系列別修正・展開前の緩和",
            "en": "Bundled consumers, fixes and pre-decode mitigation"
          }
        },
        {
          "name": "Envoy",
          "url": "https://github.com/envoyproxy/envoy/security/advisories/GHSA-3wvj-j6qm-62mr",
          "note": {
            "ja": "Brotli decompressorを設定した配置",
            "en": "Deployments configured for Brotli decompression"
          }
        },
        {
          "name": "Istio",
          "url": "https://istio.io/latest/news/security/istio-security-2026-007/",
          "note": {
            "ja": "系列別修正。1.29はEOL",
            "en": "Branch fixes; 1.29 is EOL"
          }
        },
        {
          "name": "Verified follow-up",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/26-brotli-http2shell.ja.md",
          "note": {
            "ja": "投稿時刻・確認したこと・留保事項",
            "en": "Post time, verification and limits"
          }
        }
      ],
      "ja": {
        "kicker": "POST FOLLOW-UP · CVE-2026-111497",
        "title": "HTTP2Shell。同じ欠陥、同梱先まで。",
        "lede": "指定投稿を一次資料と照合。Node.js以外にもBrotliの展開経路を確認します。HTTP/2限定の新しい脆弱性ではありません。",
        "points": [
          "Google CNAは<b>CVSS v4.0 9.2</b>。Node2Shellと同じCVE。実悪用の確認とは別",
          "<b>Envoy</b>: 1.40.0 / 1.39.3 / 1.38.6 / 1.37.8。Brotli展開の設定が条件",
          "<b>Istio</b>: 1.31.2 / 1.30.6 / 1.29.9。1.29はEOL。gatewayとsidecarも確認",
          "<b>curl・requests・httpx</b>: 実際の依存デコーダと自動展開を確認。Accept-Encodingの変更だけでは不足"
        ]
      },
      "en": {
        "kicker": "POST FOLLOW-UP · CVE-2026-111497",
        "title": "HTTP2Shell. Check the bundled decoder.",
        "lede": "The requested post is checked against primary evidence. This is the same Brotli CVE beyond Node.js, not a new HTTP/2-specific vulnerability.",
        "points": [
          "Google CNA: <b>CVSS v4.0 9.2</b>; same CVE as Node2Shell. Severity does not confirm real-world exploitation",
          "<b>Envoy</b>: 1.40.0 / 1.39.3 / 1.38.6 / 1.37.8, when Brotli decompression is configured",
          "<b>Istio</b>: 1.31.2 / 1.30.6 / 1.29.9; 1.29 is EOL. Check gateways and sidecars",
          "<b>curl, requests, httpx</b>: inspect the loaded decoder and automatic responses. Changing Accept-Encoding alone is insufficient"
        ]
      }
    },
    {
      "id": "tailworm-overview",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "tailwormMesh"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Tailworm · researcher report",
          "url": "https://tailworm.com/",
          "note": {
            "ja": "研究者の実験室報告。独立再現・実悪用確認ではない",
            "en": "Researcher lab claims; not our reproduction or field exploitation"
          }
        },
        {
          "name": "Tailscale engineering response",
          "url": "https://www.reddit.com/r/Tailscale/comments/1xeoj1l/recent_tailscale_vulnerability_reports/",
          "note": {
            "ja": "10/25当事者応答。影響構成は調査中、全員一律停止の勧告なし",
            "en": "October 25 first-party response; scope under review, no blanket shutdown recommendation"
          }
        },
        {
          "name": "Tailworm special report",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/27-tailworm.ja.md",
          "note": {
            "ja": "基準23:18 JST、実取得は基準後",
            "en": "23:18 JST cutoff; retrieved afterwards"
          }
        }
      ],
      "ja": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "Tailworm。内側の境界を、見直す。",
        "lede": "Tailscale / headscaleの研究報告。許可済みの端末から先へ進める範囲と、接続後の権限が焦点です。",
        "points": [
          "研究対象は<b>Tailscale 1.104.2 / headscale 0.29.5</b>。この版を修正版とは呼ばない",
          "研究者の<b>11項目</b>には設定上の注意も含む。11件のCVE・実被害ではない",
          "ベンダーは調査・修正中。<b>全利用者にSSH停止を勧めてはいない</b>",
          "最初に確認：<b>Tailscale SSH有効端末と接続許可</b>。通常のOpenSSHとは分ける"
        ]
      },
      "en": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "Tailworm. Recheck the internal boundary.",
        "lede": "A report on Tailscale and headscale: which peers may connect, and which privileges a permitted session receives.",
        "points": [
          "Tested: <b>Tailscale 1.104.2 / headscale 0.29.5</b>. These are not confirmed fixed versions",
          "The researcher’s <b>11 headings</b> include configuration observations; not 11 CVEs or confirmed breaches",
          "Tailscale is investigating and fixing issues; <b>no blanket SSH shutdown recommendation</b>",
          "Start with <b>enabled Tailscale SSH hosts and access rules</b>; distinguish ordinary OpenSSH"
        ]
      }
    },
    {
      "id": "tailworm-ssh",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "tailwormPrivilege"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Tailworm · researcher report",
          "url": "https://tailworm.com/",
          "note": {
            "ja": "研究者の実験室報告。独立再現・実悪用確認ではない",
            "en": "Researcher lab claims; not our reproduction or field exploitation"
          }
        },
        {
          "name": "Tailscale engineering response",
          "url": "https://www.reddit.com/r/Tailscale/comments/1xeoj1l/recent_tailscale_vulnerability_reports/",
          "note": {
            "ja": "10/25当事者応答。影響構成は調査中、全員一律停止の勧告なし",
            "en": "October 25 first-party response; scope under review, no blanket shutdown recommendation"
          }
        },
        {
          "name": "Tailworm special report",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/27-tailworm.ja.md",
          "note": {
            "ja": "基準23:18 JST、実取得は基準後",
            "en": "23:18 JST cutoff; retrieved afterwards"
          }
        }
      ],
      "ja": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "接続できる。その先で、rootになる。",
        "lede": "研究者はSSH転送のUnix socket操作がrootで行われる問題と、パス検査の競合を報告。ベンダーも接続後の権限を調査中です。",
        "points": [
          "前提は<b>SSH接続の許可と該当する転送許可</b>。全端末への無認証侵入とはしない",
          "socket接続・置換の先にDockerや管理API。研究者は実験室で権限昇格を報告",
          "<b>必要な送信元→必要な宛先へ限定</b>し、不要な転送を削減",
          "<b>check modeは入口の追加認証</b>。接続後の権限昇格の修正にはならない"
        ]
      },
      "en": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "Allowed in. More privilege than intended.",
        "lede": "The researcher reports root-level Unix-socket forwarding and path races; the vendor is investigating post-authorization privilege handling.",
        "points": [
          "Requires <b>SSH access and the relevant forwarding permission</b>; not anonymous access to every node",
          "Privileged sockets can lead to Docker or management APIs; escalation is reported in the lab",
          "<b>Limit sources and destinations</b>, and remove unnecessary forwarding",
          "<b>Check mode adds entry authentication</b>; it does not fix escalation inside an allowed session"
        ]
      }
    },
    {
      "id": "tailworm-headscale",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "tailwormControl"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Tailworm · researcher report",
          "url": "https://tailworm.com/",
          "note": {
            "ja": "研究者の実験室報告。独立再現・実悪用確認ではない",
            "en": "Researcher lab claims; not our reproduction or field exploitation"
          }
        },
        {
          "name": "Tailscale engineering response",
          "url": "https://www.reddit.com/r/Tailscale/comments/1xeoj1l/recent_tailscale_vulnerability_reports/",
          "note": {
            "ja": "10/25当事者応答。影響構成は調査中、全員一律停止の勧告なし",
            "en": "October 25 first-party response; scope under review, no blanket shutdown recommendation"
          }
        },
        {
          "name": "Tailworm special report",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/27-tailworm.ja.md",
          "note": {
            "ja": "基準23:18 JST、実取得は基準後",
            "en": "23:18 JST cutoff; retrieved afterwards"
          }
        }
      ],
      "ja": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "headscaleは、別の対策が要る。",
        "lede": "自己ホストの制御面とTailscale SaaSを分けます。研究者は公開登録経路のメモリ枯渇やキャッシュ排出を報告しています。",
        "points": [
          "<b>headscale 0.29.5</b>の検証。登録経路の一部DoSはアカウント不要との報告",
          "研究者は<b>SSH転送を抑止できない</b>と指摘。SaaSの設定を流用せず、許可削減・停止を検討",
          "公開範囲・rate limit・メモリ上限・再起動監視を確認。<b>緩和は修正ではない</b>",
          "悪性DERP応答のclient DoSは、<b>悪性relayへ接続させられる</b>という別の前提"
        ]
      },
      "en": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "Headscale needs its own response.",
        "lede": "Separate a self-hosted control plane from Tailscale SaaS. The report describes registration-path resource exhaustion and cache eviction.",
        "points": [
          "Tested: <b>headscale 0.29.5</b>; some registration DoS paths reportedly need no account",
          "The researcher reports <b>forwarding cannot be denied</b> there; reassess SSH grants separately from SaaS",
          "Review exposure, rate limits, memory limits and restart monitoring; <b>mitigation is not a patch</b>",
          "DERP client exhaustion separately requires <b>directing a client to a hostile relay</b>"
        ]
      }
    },
    {
      "id": "tailworm-connector",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "tailwormConnector"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Tailworm · researcher report",
          "url": "https://tailworm.com/",
          "note": {
            "ja": "研究者の実験室報告。独立再現・実悪用確認ではない",
            "en": "Researcher lab claims; not our reproduction or field exploitation"
          }
        },
        {
          "name": "Tailscale engineering response",
          "url": "https://www.reddit.com/r/Tailscale/comments/1xeoj1l/recent_tailscale_vulnerability_reports/",
          "note": {
            "ja": "10/25当事者応答。影響構成は調査中、全員一律停止の勧告なし",
            "en": "October 25 first-party response; scope under review, no blanket shutdown recommendation"
          }
        },
        {
          "name": "Tailworm special report",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/27-tailworm.ja.md",
          "note": {
            "ja": "基準23:18 JST、実取得は基準後",
            "en": "23:18 JST cutoff; retrieved afterwards"
          }
        }
      ],
      "ja": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "アプリの許可が、別の宛先へ。",
        "lede": "対象は実験的conn25。研究者は利用権限を持つ端末が、コネクタに任意の実宛先を選ばせられると報告しています。",
        "points": [
          "<b>conn25と利用capability</b>が前提。全コネクタ構成へ一般化しない",
          "コネクタの先のLAN・クラウドmetadata・clusterサービスを、実宛先で確認",
          "不要な利用権限を外し、<b>出口側で宛先を制限</b>。IPv4/IPv6も確認",
          "Kubernetesのegress制限は<b>CNI・hostNetwork・転送経路</b>を実測。設定投入だけで完了にしない"
        ]
      },
      "en": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "One app entitlement. Other destinations.",
        "lede": "The experimental conn25 path reportedly lets an entitled client select destinations through its connector.",
        "points": [
          "Requires <b>conn25 and its client capability</b>; not every app-connector deployment",
          "Inspect real destinations: connector-side LAN, cloud metadata and cluster services",
          "Remove unneeded entitlement and <b>restrict destination egress</b>, including IPv4 and IPv6",
          "Verify Kubernetes controls against <b>CNI, host networking and forwarding paths</b>"
        ]
      }
    },
    {
      "id": "tailworm-serve",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "tailwormServe"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Tailworm · researcher report",
          "url": "https://tailworm.com/",
          "note": {
            "ja": "研究者の実験室報告。独立再現・実悪用確認ではない",
            "en": "Researcher lab claims; not our reproduction or field exploitation"
          }
        },
        {
          "name": "Tailscale engineering response",
          "url": "https://www.reddit.com/r/Tailscale/comments/1xeoj1l/recent_tailscale_vulnerability_reports/",
          "note": {
            "ja": "10/25当事者応答。影響構成は調査中、全員一律停止の勧告なし",
            "en": "October 25 first-party response; scope under review, no blanket shutdown recommendation"
          }
        },
        {
          "name": "Tailworm special report",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/27-tailworm.ja.md",
          "note": {
            "ja": "基準23:18 JST、実取得は基準後",
            "en": "23:18 JST cutoff; retrieved afterwards"
          }
        }
      ],
      "ja": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "Serveの設定から、管理口を確認。",
        "lede": "Unix socket宛のTCP転送、全interfaceへのbind、HTTP/2のmount間認可。設定と経路を分けて棚卸しします。",
        "points": [
          "<b>Serveの特権socket宛TCP転送</b>を探す。operatorの該当設定が必要な問題",
          "<b>TS_SERVE_ALLOW_ALL_INTERFACES</b>は設定上の注意。全Serveの既定動作ではない",
          "header依存のbackend認可・複数mountを確認。Funnelの指摘も脅威モデルを区別",
          "IP firewallは<b>ローカルUnix socket操作を検査しない</b>。不要な設定を除去する"
        ]
      },
      "en": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "Inspect what Serve exposes.",
        "lede": "Review Unix-socket TCP forwards, external interface binding and HTTP/2 cross-mount authorization separately.",
        "points": [
          "Find <b>TCP forwards to privileged Unix sockets</b>; the operator’s configuration is a prerequisite",
          "<b>TS_SERVE_ALLOW_ALL_INTERFACES</b> is a configuration note, not every Serve default",
          "Inspect header-based backend authorization and mounts; distinguish Funnel threat-model observations",
          "IP firewalls <b>do not inspect local Unix-socket operations</b>; remove unnecessary exposure"
        ]
      }
    },
    {
      "id": "tailworm-response",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "tailwormResponse"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "Tailworm · researcher report",
          "url": "https://tailworm.com/",
          "note": {
            "ja": "研究者の実験室報告。独立再現・実悪用確認ではない",
            "en": "Researcher lab claims; not our reproduction or field exploitation"
          }
        },
        {
          "name": "Tailscale engineering response",
          "url": "https://www.reddit.com/r/Tailscale/comments/1xeoj1l/recent_tailscale_vulnerability_reports/",
          "note": {
            "ja": "10/25当事者応答。影響構成は調査中、全員一律停止の勧告なし",
            "en": "October 25 first-party response; scope under review, no blanket shutdown recommendation"
          }
        },
        {
          "name": "Tailworm special report",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/27-tailworm.ja.md",
          "note": {
            "ja": "基準23:18 JST、実取得は基準後",
            "en": "23:18 JST cutoff; retrieved afterwards"
          }
        }
      ],
      "ja": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "確認して、狭めて、修正を追う。",
        "lede": "研究者の実験室での自動伝播と、現実のワーム流行を分けます。今回の一次資料では実環境のTailworm侵害は未確認です。",
        "points": [
          "SSH・headscale・conn25・Serveを棚卸し。<b>機能ごとの成立条件</b>に沿って許可を縮小",
          "<b>修正版・専用CVE/CVSSは未確定</b>。1.104.2の証明書修正と混ぜない",
          "侵害を疑えば証跡保全・隔離後、<b>制御面で端末を失効</b>し到達可能な鍵を更新",
          "再インストールだけではコピーされたidentityは失効しない。公式勧告と更新を継続確認"
        ]
      },
      "en": {
        "kicker": "TAILWORM · SPECIAL REPORT",
        "title": "Inventory. Restrict. Track the fix.",
        "lede": "Lab propagation is not evidence of a worm outbreak. Real-world Tailworm exploitation is not established by the sources reviewed.",
        "points": [
          "Inventory SSH, headscale, conn25 and Serve; <b>reduce grants by feature prerequisites</b>",
          "<b>Confirmed fixes and dedicated CVEs/CVSS remain unresolved</b>; 1.104.2 fixes a separate certificate issue",
          "If compromise is suspected, preserve evidence, isolate, <b>revoke the device identity</b> and rotate exposed keys",
          "Reimaging alone does not revoke copied identity; keep tracking official advisories"
        ]
      }
    },
    {
      "id": "night-delta",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "nightDelta"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "23:18 fixed-window collection",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-10-25-2318/collection-summary.json",
          "note": {
            "ja": "07:34–14:18 UTC、取得は基準後",
            "en": "07:34–14:18 UTC; retrieved afterwards"
          }
        },
        {
          "name": "Nightly review",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/28-snapshot-20261025-2318.ja.md",
          "note": {
            "ja": "優先度・一次資料・未確定事項",
            "en": "Priorities, primary sources and unresolved points"
          }
        }
      ],
      "ja": {
        "kicker": "NIGHT UPDATE · 23:18 JST",
        "title": "広域調査。件数より、成立条件。",
        "lede": "16:34→23:18 JSTの固定窓を追加取得。前回分に重複する更新を、被害件数として合算しません。",
        "points": [
          "<b>NVD新規87 / 更新87</b>。今回の両集合は同じ87件。全深刻度で収集",
          "<b>GitHub勧告16件</b>はunreviewed。package欄が空でも無影響とはしない",
          "<b>KEVは10/23版・1,756件</b>。新規追加なしは、攻撃なしの証明ではない",
          "Firecrawl・Dokploy・rotki等を一次資料で照合。<b>未確定の修正版を補完しない</b>"
        ]
      },
      "en": {
        "kicker": "NIGHT UPDATE · 23:18 JST",
        "title": "Broad review. Conditions before counts.",
        "lede": "A fixed 16:34–23:18 JST delta complements the earlier review. Database updates are not breach counts.",
        "points": [
          "<b>NVD: 87 published / 87 modified</b>; the same 87 identifiers in both sets, across all severities",
          "<b>16 GitHub advisories</b>, unreviewed; empty package metadata does not mean unaffected",
          "<b>KEV: October 23, 1,756 entries</b>; no new listing does not prove no attacks",
          "Trace Firecrawl, Dokploy and rotki to primary evidence; <b>do not invent a fixed version</b>"
        ]
      }
    },
    {
      "id": "night-restoration",
      "stamp": "10.25 · 23:18 JST",
      "metric": null,
      "visual": {
        "type": "nightRestoration"
      },
      "cue": "blip",
      "sources": [
        {
          "name": "ConnectWise · Oct 25 14:00 UTC",
          "url": "https://www.connectwise.com/company/trust/advisories",
          "note": {
            "ja": "基準時刻前18分の公式更新",
            "en": "Official update 18 minutes before cutoff"
          }
        },
        {
          "name": "23:18 fixed-window collection",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-10-25-2318/collection-summary.json",
          "note": {
            "ja": "07:34–14:18 UTC、取得は基準後",
            "en": "07:34–14:18 UTC; retrieved afterwards"
          }
        },
        {
          "name": "Nightly review",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/28-snapshot-20261025-2318.ja.md",
          "note": {
            "ja": "優先度・一次資料・未確定事項",
            "en": "Priorities, primary sources and unresolved points"
          }
        }
      ],
      "ja": {
        "kicker": "NIGHT UPDATE · 23:18 JST",
        "title": "復旧の目標は、再接続の許可ではない。",
        "lede": "ConnectWiseは本日23:00 JSTに更新。Cloud Backupは10/26の段階的onboardingを目標にしています。",
        "points": [
          "<b>まず既存バックアップの復元アクセス</b>、その後の再登録を案内する計画",
          "<b>個別の正式手順まで接続を無効維持</b>。基盤復旧は全機能復旧を意味しない",
          "バックアップの保全と、顧客M365側の認証・権限・メール操作の調査は別",
          "PHP・GitLab・Brotli、実悪用済みKEV、Fortinet hardeningも継続。<b>詳細レポートで役割別に確認</b>"
        ]
      },
      "en": {
        "kicker": "NIGHT UPDATE · 23:18 JST",
        "title": "A restoration target is not reconnect permission.",
        "lede": "ConnectWise updated at 23:00 JST. Phased Cloud Backup onboarding remains targeted for October 26.",
        "points": [
          "<b>Existing backup restoration access first</b>, followed by re-enrollment guidance",
          "<b>Keep connections disabled until individual instructions</b>; infrastructure recovery is not full service recovery",
          "Stored backup assurance and investigation of live M365 access remain separate",
          "Continue PHP, GitLab, Brotli, exploited KEV and Fortinet work; <b>use the role-based report</b>"
        ]
      }
    },
    {
      "id": "morning-cutoff",
      "stamp": "10.26 · 10:27 JST",
      "visual": {
        "type": "morningEvidence"
      },
      "cue": "whoosh",
      "sources": [
        {
          "name": "10/26 collection and limits",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-collection-2026-10-26-1027.md"
        },
        {
          "name": "Current report",
          "url": "https://infosec-briefing.yomiplush.dev/update-20261026.html"
        }
      ],
      "ja": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "10:27。何が変わったか。",
        "lede": "PHP以降を日付別に振り返り、今朝までの更新を追う。データベースへの収録と、事件の発生は別です。",
        "points": [
          "NVDは新規<b>28件</b>、更新<b>4,276件</b>。新規はすべて更新集合に含まれる",
          "GHSA <b>93件</b>は全件unreviewed。前回NVDの後追い登録を多数含む",
          "<b>政府機関への初期侵入＝PHP2Shell</b>というUnit 42の説明は撤回。AWSの試行観測とは別"
        ]
      },
      "en": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "10:27. What changed?",
        "lede": "A dated record from PHP onward, plus the overnight changes. A database entry is not an incident.",
        "points": [
          "NVD: <b>28 published / 4,276 modified</b>; the former are included in the latter",
          "<b>93 GHSAs</b>, all unreviewed; many follow earlier NVD entries",
          "Unit 42 <b>withdrew the PHP2Shell initial-access attribution</b> for a government incident. AWS attempt observations are separate"
        ]
      }
    },
    {
      "id": "morning-dotnet",
      "stamp": "10.26 · 10:27 JST",
      "visual": {
        "type": "socketRepair"
      },
      "cue": "whoosh",
      "sources": [
        {
          "name": "Microsoft official advisory",
          "url": "https://github.com/dotnet/announcements/issues/493"
        },
        {
          "name": "Research and exact timestamps",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-2026-10-26-1027.md"
        }
      ],
      "ja": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "更新した。それでも、修正がなかった。",
        "lede": "Windows .NETのCVE-2026-70197。Microsoftは10/13の更新に修正が含まれていなかったと説明し、臨時更新を公開。",
        "points": [
          "公表 <b>10/26 03:50 JST</b>。IPv4 / IPv6 datagram間でのSocketAsyncEventArgs再利用が条件",
          "対象系列は <b>8.0.33 / 9.0.22 / 10.0.14</b>等の修正版を照合",
          "self-containedアプリは<b>再ビルド・再配布</b>し、稼働するruntimeも確認"
        ]
      },
      "en": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "Updated. The fix was missing.",
        "lede": "Windows .NET CVE-2026-70197: Microsoft says the October 13 updates omitted this fix. An out-of-band update supplies it.",
        "points": [
          "Published <b>03:50 JST, October 26</b>; requires reuse across IPv4/IPv6 datagram sockets",
          "Check the matching fixed line: <b>8.0.33 / 9.0.22 / 10.0.14</b>, or the documented preview",
          "<b>Rebuild and redistribute self-contained apps</b>; verify the running runtime"
        ]
      }
    },
    {
      "id": "morning-ot",
      "stamp": "10.26 · 10:27 JST",
      "visual": {
        "type": "embeddedPhp"
      },
      "cue": "whoosh",
      "sources": [
        {
          "name": "JVN Siemens update",
          "url": "https://jvn.jp/vu/JVNVU90141693/"
        },
        {
          "name": "Siemens SSA-566512",
          "url": "https://cert-portal.siemens.com/productcert/html/ssa-566512.html"
        },
        {
          "name": "PAN-OS status",
          "url": "https://security.paloaltonetworks.com/CVE-2026-109618"
        }
      ],
      "ja": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "PHPは、機器の中にもある。",
        "lede": "今朝のJVN更新は、RUGGEDCOM上のPAN-OSへのPHP2Shell波及を含みます。Siemens全製品に同じ欠陥があるという話ではありません。",
        "points": [
          "<b>09:00 JST</b>のフィード更新。SSA-566512自体の公表日とは別",
          "PAN-OSは<b>一部系列で修正版提供済み</b>。他系列のETAと分ける",
          "Starman / Plackも追補。PHPだけでなく<b>HTTP処理の境界</b>を確認"
        ]
      },
      "en": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "PHP also lives inside appliances.",
        "lede": "This morning’s JVN update includes PHP2Shell in PAN-OS on RUGGEDCOM. It does not make every Siemens product affected.",
        "points": [
          "JVN feed updated at <b>09:00 JST</b>; the Siemens advisory has its own publication date",
          "PAN-OS: <b>some release lines now ship fixes</b>; other ETAs remain separate",
          "Starman and Plack also need checks at the <b>HTTP processing boundary</b>"
        ]
      }
    },
    {
      "id": "morning-dates",
      "stamp": "10.26 · 10:27 JST",
      "visual": {
        "type": "datedArchive"
      },
      "cue": "whoosh",
      "sources": [
        {
          "name": "Dated reading archive",
          "url": "https://infosec-briefing.yomiplush.dev/timeline.html"
        },
        {
          "name": "Current actions and scope",
          "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/29-snapshot-20261026-1027.ja.md"
        }
      ],
      "ja": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "日付から読む。今の対応へ戻る。",
        "lede": "10月17日から26日まで、10日分の独立したページ。観測日、公表日、修正日と、後日分かったことを分けました。",
        "points": [
          "<a href=\"./timeline.html\">日付別の記録 →</a> / <a href=\"./update-20261026.html\">10/26 10:27 総まとめ →</a>",
          "公開サービスの更新と侵害調査、資格情報の失効を継続",
          "Tailwormの最低修正版とConnectWiseの再開完了は<b>今回未確定</b>。予定を実績に置き換えない"
        ]
      },
      "en": {
        "kicker": "MORNING UPDATE · 2026-10-26",
        "title": "Read by date. Return to today’s actions.",
        "lede": "Ten independent pages, October 17–26. Observation, publication, fixes and later discoveries are labeled separately.",
        "points": [
          "<a href=\"./timeline.html\">Daily record (Japanese) →</a> / <a href=\"./update-20261026.html\">10:27 review (Japanese) →</a>",
          "Continue patching public services, investigating exposure and revoking credentials",
          "A minimum Tailworm fix and completed ConnectWise restoration remain <b>unconfirmed here</b>; a target is not completion"
        ]
      }
    },
    {
      id: "closing", stamp: "NOW",
      metric: null,
      visual: { type: "storm" }, cue: "whoosh",
      sources: [
        { name: "docs/14 supply chain", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/14-supply-chain-oct2026.md",
          note: { ja: "10/22当時の記録。ConnectWiseは10/25に一次確認", en: "Historical October 22 assessment; ConnectWise confirmed in October 25 review" } },
        { name: "docs/15 Apache", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/15-apache-oct2026.md",
          note: { ja: "深刻度ラベルの食い違い", en: "labels versus CVSS" } },
        { name: "docs/16 snapshot 21:20 JST", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/16-snapshot-2120jst.md",
          note: { ja: "当日2回目の取得と差分", en: "second read of the day, with the diff" } },
        { name: "docs/19 snapshot 07:25 JST", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/19-snapshot-0730jst.md",
          note: { ja: "夜間の再取得。NVD の再評価とエージェントの許可ゲート", en: "overnight re-read: NVD rescore, agent approval gates" } },
        { name: "docs/20 Infinity Core", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/20-infinity-core.md",
          note: { ja: "カーネル中核の LPE 6件。5件で PoC、修正は既出", en: "six kernel core LPEs, five with PoCs, fix already shipped" } },
        { name: "docs/21 broad sweep 10:36 JST", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/21-snapshot-1036jst.md",
          note: { ja: "全深刻度・パッケージ・開示チャネルまで", en: "every severity, the packages, and the disclosure channel" } },
        { name: "docs/22 wide read 20:15 JST", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/22-snapshot-2015jst.md",
          note: { ja: "Node2Shell、開示前の試行、フィルタの盲点、ニュース経由の4件", en: "Node2Shell, pre-disclosure attempts, the filter blind spot, four news-led incidents" } },
        { name: "docs/23 PHP follow-on", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/23-php-cve-2026-115560.md",
          note: { ja: "CVE-2026-115560: 4条件と1行の緩和、そして未公表のこと", en: "CVE-2026-115560: four conditions, one line, and what is unstated" } },
        { name: "Repository", url: "https://github.com/yomiplush/2026-world-is-a-fuck-incident",
          note: { ja: "一次ソースと検証コマンド", en: "primary sources and re-fetch commands" } }
      ],
      ja: {
        kicker: "WHAT IT MEANS",
        title: "リスクは、書いたコードではない。",
        lede: "10月に壊れたのは「何のコードが動くかを決める信頼」の側。効く統制は地味で、ほとんどが設定です。",
        points: [
          "リリースの不変性と、インストール時の署名検証",
          "ハッシュ付きの版固定。`latest` を使わない。git タグとの差分を見る",
          "平文・長期の管理者資格情報を置かない。管理系は公開しない",
          "ベンダのDBは自分の鍵を保持していると考える（TeamUpdraft / Railway / Zeabur）",
          "カーネルは「アプリごとに直せない境界」。コンテナ内のコード実行は、ホストでは root の入口"
        ]
      },
      en: {
        kicker: "WHAT IT MEANS",
        title: "The risk is not the code you write.",
        lede: "What broke in October was the trust layer that decides which code runs. The controls that help are dull, and mostly configuration.",
        points: [
          "release immutability, plus signature verification at install time",
          "pin versions with hashes; no `latest`; read the diff against the git tag",
          "no plaintext, long-lived admin credentials; keep the admin plane private",
          "assume a vendor's database holds your keys (TeamUpdraft / Railway / Zeabur)",
          "the kernel is the boundary you cannot patch per app: code in a container is a step to host root"
        ]
      }
    }
  ]
};

/* Afternoon review additions retain new stable numerical links54/55. */
window.CONTENT.scenes.push({
  "id": "afternoon-deployment",
  "stamp": "10.26 · 14:56 JST",
  "metric": {
    "val": "3",
    "label": {
      "ja": "deployment paths · 模式図",
      "en": "deployment paths · schematic"
    }
  },
  "visual": {
    "type": "deploymentPaths"
  },
  "cue": "blip",
  "sources": [
    {
      "name": "Microsoft .NET Brotli advisory494",
      "url": "https://github.com/dotnet/announcements/issues/494"
    },
    {
      "name": "14:56 collection and conditions",
      "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-collection-2026-10-26-1456.md"
    }
  ],
  "ja": {
    "kicker": "14:56 UPDATE · 配置方法を確認",
    "title": "更新した。そのバイナリは置き換わった？",
    "lede": ".NET Brotli勧告を補完。共有runtime、self-contained、NativeAOTでは、修正を実行中のアプリへ届ける手順が異なります。図は配置経路の模式図です。",
    "points": [
      "ASP.NET Core / HttpClientのBrotli解凍は<b>既定では無効</b>。明示的有効化や直接APIの入力を確認",
      "8.0.33 /9.0.22 /10.0.14等を照合。self-containedは再配置、<b>NativeAOTはSDK等を更新して再publish・再配置</b>",
      "これは04:06 JSTの既公表勧告の補完。午後に発生した新しい侵害ではありません"
    ]
  },
  "en": {
    "kicker": "14:56 UPDATE · DEPLOYMENT PATHS",
    "title": "You updated. Did the running binary change?",
    "lede": "The .NET Brotli advisory distinguishes shared-runtime, self-contained and NativeAOT deployments. The diagram is a deployment schematic.",
    "points": [
      "ASP.NET Core /HttpClient Brotli decompression is <b>off by default</b>; check explicit opt-in and direct API input",
      "Check 8.0.33 / 9.0.22 / 10.0.14. Redeploy self-contained apps; <b>update SDK/packs and republish NativeAOT</b>",
      "This supplements an advisory published at 04:06 JST. It is not a new afternoon compromise"
    ]
  }
},
{
  "id": "afternoon-release",
  "stamp": "10.26 · 14:56 JST",
  "metric": null,
  "visual": {
    "type": "releaseStates"
  },
  "cue": "blip",
  "sources": [
    {
      "name": "PAN-OS official update timeline",
      "url": "https://security.paloaltonetworks.com/json/CVE-2026-109618"
    },
    {
      "name": "Neat26.5.4 release notes",
      "url": "https://support.neat.no/article/neat-devices-version-26-5-4/"
    },
    {
      "name": "ConnectWise advisories",
      "url": "https://www.connectwise.com/company/trust/advisories"
    }
  ],
  "ja": {
    "kicker": "14:56 UPDATE · 提供・展開・復旧を分ける",
    "title": "公開済み。配信中。再開目標。",
    "lede": "同じ「更新」でも状態は違います。提供済みの修正、端末ごとの段階配信、復旧目標を分けて、実際に使う版と個別案内を確認します。図は状態の模式図です。",
    "points": [
      "PAN-OS：11.1系列4hotfixの提供状態を更新。CNA JSONは<b>14:45 JST</b>、CSAF履歴との時刻差も記録",
      "Neat OS26.5.4は<b>段階配信</b>。26日になっただけで全端末修正済みとはしない",
      "ConnectWiseの次回案内予定は<b>23:00 JST</b>。再開目標を再接続許可に置き換えない",
      "<a href=\"./update-20261026-1456.html\">14:56の広域レポート・対策・一次資料 →</a>"
    ]
  },
  "en": {
    "kicker": "14:56 UPDATE · RELEASE IS NOT RESTORATION",
    "title": "Released. Rolling out. Targeted.",
    "lede": "A published patch, staged endpoint rollout and restoration target are different states. This schematic explains the distinction; verify the actual build and individual instructions.",
    "points": [
      "PAN-OS: four 11.1 hotfix states updated; CNA JSON says <b>14:45 JST</b>, with a conflicting CSAF history time documented",
      "Neat OS26.5.4 is a <b>staged rollout</b>; the calendar date does not establish every device is patched",
      "ConnectWise’s next notice is scheduled for <b>23:00 JST</b>. A target is not permission to reconnect",
      "<a href=\"./update-20261026-1456.html\">14:56 review, actions and primary sources (Japanese) →</a>"
    ]
  }
});

/* Evening review: stable scene links56–57. */
window.CONTENT.scenes.push(...[
  {
    "id": "night-account-controls",
    "stamp": "10.26 · 21:35 JST",
    "metric": null,
    "visual": {
      "type": "accountControls"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GMO：不正アクセスに関する第6報（21:00 JST）",
        "url": "https://group.gmo/info/alert/20261026/"
      },
      {
        "name": "21:35 JST 一次資料と条件",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-2026-10-26-2135.md"
      }
    ],
    "ja": {
      "kicker": "21:35 UPDATE · アカウントの確認",
      "title": "パスワードの変更と、残った接続の確認。",
      "lede": "GMOの21時続報は、FX口座に加え、証券・メール・Googleアカウントなどの保護を案内しています。図は確認する範囲の模式図です。",
      "points": [
        "別の信頼できる端末から、パスワード変更・<b>全端末のログアウト</b>・多要素認証を確認",
        "見覚えのない連携アプリ、メール転送、拡張機能、接続端末を点検。ブラウザー同期は確認が済むまで停止",
        "予防的な点検の案内であり、利用者全員の端末が感染したと確定したものではありません",
        "<a href=\"./update-20261026-2135.html#gmo-sixth\">公式案内と対応範囲を読む →</a>"
      ]
    },
    "en": {
      "kicker": "21:35 UPDATE · ACCOUNT CHECKS",
      "title": "Change credentials. Review the connections that remain.",
      "lede": "GMO’s 21:00 notice extends protective checks beyond FX to securities, mail and Google accounts. This is a schematic of the checks, not live telemetry.",
      "points": [
        "Use a separate trusted device to change passwords, <b>log out all devices</b> and check MFA",
        "Review linked apps, mail forwarding, extensions and devices. Keep browser sync paused until checked",
        "Preventive guidance does not establish that every customer device is infected",
        "<a href=\"./update-20261026-2135.html#gmo-sixth\">Official guidance and conditions (Japanese) →</a>"
      ]
    }
  },
  {
    "id": "night-package-response",
    "stamp": "10.26 · 21:35 JST",
    "metric": null,
    "visual": {
      "type": "packageResponse"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GitHub malware勧告：@worca/app",
        "url": "https://github.com/advisories/GHSA-rmc5-cxrx-5fh9"
      },
      {
        "name": "21:35 JST 保存原本・対象パッケージと版",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/docs/research-collection-2026-10-26-2135.md"
      }
    ],
    "ja": {
      "kicker": "21:35 UPDATE · 配布物と実行環境",
      "title": "悪意ある版を入れたとき、どこまで確認するか。",
      "lede": "npm・PyPIのmalware勧告を追加収集しました。既存の脆弱性とは分け、インストール時やimport時に何が実行されたかを確認します。図は対応経路の模式図です。",
      "points": [
        "@worca/appの対象RC版、npmの採掘・永続化処理、PyPI netweavexの外部コード取得など、<b>名前と対象版を照合</b>",
        "該当版が実行された場合は環境を隔離し、到達できた認証情報を安全な端末から失効。勧告に沿って再構築を検討",
        "分析上のPROBABLY_PENTEST分類を含む別の2件を、同じ被害が確認されたものとして扱いません",
        "<a href=\"./update-20261026-2135.html#npm-worca\">パッケージ別の条件と対策 →</a>"
      ]
    },
    "en": {
      "kicker": "21:35 UPDATE · PACKAGE RESPONSE",
      "title": "A malicious release requires checking the execution environment.",
      "lede": "New npm and PyPI malware records identify install-time or import-time execution. This response schematic is separate from a count of exploited vulnerabilities.",
      "points": [
        "Match <b>package names and affected versions</b>: @worca/app RCs, npm mining/persistence and the PyPI netweavex loader",
        "If an affected release ran, isolate the environment and revoke reachable credentials from a safe device; assess rebuilding under the advisory",
        "Two separate PROBABLY_PENTEST classifications do not establish the same observed harm",
        "<a href=\"./update-20261026-2135.html#npm-worca\">Package conditions and response (Japanese) →</a>"
      ]
    }
  }
]);

/* 00:18 JST review: stable scene links 58–59. Closing stays last via chronology.js. */
window.CONTENT.scenes.push(...[
  {
    "id": "night-restore-status",
    "stamp": "10.27 · 00:18 JST",
    "metric": null,
    "visual": { "type": "restoreStatus" },
    "cue": "blip",
    "sources": [
      { "name": "ConnectWise Trust Center（14:00 UTC）", "url": "https://www.connectwise.com/company/trust/advisories" },
      { "name": "GMO第7報（23:10 JST）", "url": "https://group.gmo/info/alert/2026102602/" },
      { "name": "ソフトバンク緊急速報の再開", "url": "https://www.softbank.jp/corp/news/info/2026/20261023_01/" }
    ],
    "ja": {
      "kicker": "00:18 UPDATE · 復旧と予告",
      "title": "準備継続、予告、配信再開は別の状態。",
      "lede": "ConnectWiseの23:00更新はオンボーディング準備の継続です。GMO第7報の12:00は攻撃者予告。ソフトバンクは災害・避難情報を23:17に再開しました。図は状態の模式図です。",
      "points": [
        "ConnectWise：既存バックアップからの復元開始報告ではない。<b>個別手順まで接続は無効</b>",
        "GMO：要求には応じない。第6報のアカウント点検は続く。00:20訂正は基準後",
        "ソフトバンク再開は当該メール経路。PHP全体の修正完了ではない",
        "<a href=\"./update-20261027-0018.html#connectwise-1400\">00:18の読むレポートへ →</a>"
      ]
    },
    "en": {
      "kicker": "00:18 UPDATE · RESTORE VS RESUME",
      "title": "Preparation, a threat deadline, and a resumed alert path.",
      "lede": "ConnectWise’s 14:00 UTC post continues onboarding preparation. GMO’s 12:00 time is an attacker deadline. SoftBank resumed disaster alerts at 23:17 JST. Schematic only.",
      "points": [
        "ConnectWise: not a report that partner restores started. <b>Keep connections disabled</b> until service-specific instructions",
        "GMO: they will not pay. Keep the sixth notice’s account checks. The 00:20 correction is after cutoff",
        "SoftBank’s resume is that carrier path, not a PHP-ecosystem close",
        "<a href=\"./update-20261027-0018.html#connectwise-1400\">00:18 reading report (Japanese) →</a>"
      ]
    }
  },
  {
    "id": "brotli-reach",
    "stamp": "10.27 · 00:18 JST",
    "metric": null,
    "visual": { "type": "brotliReach" },
    "cue": "blip",
    "sources": [
      { "name": "JFrog Brotli2Shell", "url": "https://research.jfrog.com/post/brotli2shell-beyond-node2shell-and-http2shell/" },
      { "name": "dotnet/announcements#494", "url": "https://github.com/dotnet/announcements/issues/494" },
      { "name": "Cloudflare emergency WAF", "url": "https://developers.cloudflare.com/changelog/post/2026-10-25-emergency-waf-release/" }
    ],
    "ja": {
      "kicker": "00:18 UPDATE · BROTLI REACH",
      "title": "HTTP/2という名前でも、欠陥はdecoder。",
      "lede": "HTTP2Shell / Node2Shell / Brotli2Shellは同じCVE-2026-111497です。到達経路はHTTP応答、.NET API、JPEG XL、ClickHouse、Parquetで異なります。図は到達の模式図です。",
      "points": [
        ".NETは修正ランタイムへ。<b>NativeAOTは再発行</b>。ASP.NET / HttpClientのbr展開は既定オフ",
        "FFmpeg/libjxl・ClickHouse・ArrowはRCE実証なし。修正リリース未確認のものを未修正として扱う",
        "Cloudflare緊急WAFは既定Log。Bandit HTTP/2一連は別クラスタ",
        "<a href=\"./update-20261027-0018.html#brotli-jfrog-reach\">下流の到達と対策 →</a>"
      ]
    },
    "en": {
      "kicker": "00:18 UPDATE · BROTLI REACH",
      "title": "The name says HTTP/2. The bug is the decoder.",
      "lede": "HTTP2Shell, Node2Shell and Brotli2Shell are CVE-2026-111497. Reach differs across HTTP responses, .NET APIs, JPEG XL, ClickHouse and Parquet. Schematic only.",
      "points": [
        "Patch .NET runtimes; <b>republish NativeAOT</b>. ASP.NET / HttpClient Brotli decompression is off by default",
        "FFmpeg/libjxl, ClickHouse and Arrow had no demonstrated RCE; treat unreleased fixes as unpatched",
        "Cloudflare emergency WAF still defaults to Log. Bandit’s HTTP/2 cluster is separate",
        "<a href=\"./update-20261027-0018.html#brotli-jfrog-reach\">Reachability and actions (Japanese) →</a>"
      ]
    }
  }
]);

/* 07:47 JST review: stable shared scene numbers 60–61. */
window.CONTENT.review = {"cutoff": "2026-10-26T22:47:00Z", "label": "2026-10-27 07:47 JST", "report": "/update-20261027-0747"};
window.CONTENT.scenes.push(...[
  {
    "id": "morning-consul-identity",
    "stamp": "10.27 · 07:47 JST",
    "metric": null,
    "visual": {
      "type": "consulIdentity"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "開発元・CNA参照 1",
        "url": "https://discuss.hashicorp.com/t/hcsec-2026-46-consul-vulnerable-to-an-authorization-bypass-in-the-agents-service-mesh-leaf-certificate-api/77911"
      }
    ],
    "ja": {
      "kicker": "07:47 UPDATE · SERVICE IDENTITY",
      "title": "APIの認可漏れは、証明書と秘密鍵に届く。",
      "lede": "CVE-2026-105765は、Consul agent HTTP APIにあるcached leaf証明書応答の認可回避です。図は成立条件と対応の模式図で、実被害の観測図ではありません。",
      "points": [
        "対象は<b>1.17.0〜2.0.4</b>のACL有効構成。HTTP APIは既定loopback。APIへの到達と、対象の証明書・秘密鍵のcacheが成立条件",
        "Community <b>2.1.0</b>、Enterprise <b>2.1.0 / 1.21.19</b>の系列別案内を照合",
        "APIの公開を制限。更新と、露出し得たservice identityの調査は別に実施",
        "<a href=\"./update-20261027-0747.html#consul-leaf\">条件と出典を読む →</a>"
      ]
    },
    "en": {
      "kicker": "07:47 UPDATE · SERVICE IDENTITY",
      "title": "A missing API check can expose a certificate and its private key.",
      "lede": "CVE-2026-105765 bypasses authorization for cached leaf certificate responses on the Consul agent HTTP API. This schematic shows conditions and response, not observed exploitation.",
      "points": [
        "Affected: <b>1.17.0–2.0.4</b> with ACLs enabled. The API defaults to loopback; reachability and a cached target certificate and private key are required",
        "Check the appropriate release line: Community <b>2.1.0</b>; Enterprise <b>2.1.0 / 1.21.19</b>",
        "Restrict API reachability. Patching and investigating potentially exposed service identities are separate tasks",
        "<a href=\"./update-20261027-0747.html#consul-leaf\">Conditions and primary sources (Japanese) →</a>"
      ]
    }
  },
  {
    "id": "morning-sandbox-auth",
    "stamp": "10.27 · 07:47 JST",
    "metric": null,
    "visual": {
      "type": "sandboxAuth"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "開発元・CNA参照 1",
        "url": "https://github.com/OpenHands/software-agent-sdk/releases/tag/v1.52.0"
      }
    ],
    "ja": {
      "kicker": "07:47 UPDATE · SANDBOX AUTH",
      "title": "sandboxでも、公開APIには認証が要る。",
      "lede": "OpenHands SDKのCVE-2026-112346は1.52.0未満。launcherが0.0.0.0へbindし、session_api_keysが空のとき、公開ポートから未認証でコマンドを実行できる条件です。",
      "points": [
        "root実行は<b>sandbox内</b>。mountされたworkspaceや渡したsecretにも影響し得る",
        "<b>1.52.0</b>以降の修正を照合し、公開ポートと認証設定を点検",
        "外部に到達可能だった環境はログ確認とsecretの失効・再発行を別途行う",
        "<a href=\"./update-20261027-0747.html#openhands-sdk\">条件と出典を読む →</a>"
      ]
    },
    "en": {
      "kicker": "07:47 UPDATE · SANDBOX AUTH",
      "title": "A sandbox still needs authentication on its public API.",
      "lede": "OpenHands SDK CVE-2026-112346 affects versions below 1.52.0. A launcher bound to 0.0.0.0 with empty session_api_keys can permit unauthenticated commands through a reachable published port.",
      "points": [
        "Root execution is <b>inside the sandbox</b>; mounted workspaces and supplied secrets can also be exposed",
        "Verify the fix in <b>1.52.0</b> or later, and review published ports and authentication settings",
        "For previously reachable environments, investigate logs and separately revoke and reissue exposed secrets",
        "<a href=\"./update-20261027-0747.html#openhands-sdk\">Conditions and primary sources (Japanese) →</a>"
      ]
    }
  }
]);

/* 18:47 JST review: stable scene numbers62–65; closing remains last. */
window.CONTENT.review = {"cutoff": "2026-11-01T12:33:30Z", "label": "2026-11-01 21:33 JST", "report": "/update-20261101-2133"};
window.CONTENT.scenes.push(...[
  {
    "id": "evening-disclosure",
    "stamp": "10.27 · 18:47 JST",
    "metric": null,
    "visual": {
      "type": "disclosureState"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GMO第10報",
        "url": "https://group.gmo/info/alert/2026102703/"
      },
      {
        "name": "GMO第11報",
        "url": "https://group.gmo/info/alert/2026102704/"
      },
      {
        "name": "GMO第9報",
        "url": "https://group.gmo/info/alert/2026102702/"
      }
    ],
    "ja": {
      "kicker": "18:47 UPDATE · EVIDENCE STATES",
      "title": "公開の確認と、内容の確認は別。",
      "lede": "GMOは12:30に会社・顧客の情報と称するものの公開を確認。内容は検証中、13:55時点のランサムウェア攻撃は未確認です。図は確認状態の模式図です。",
      "points": [
        "解析完了端末からマルウェア未確認という説明を、<b>全端末の安全確認</b>へ広げない",
        "公式の端末隔離と、別の信頼できる端末からのアカウント保護を確認",
        "公開情報へのアクセス・転載・誘導リンク拡散を控え、便乗フィッシングに注意",
        "<a href=\"./update-20261027-1847.html#gmo-publication\">第8〜11報と対応を読む →</a>"
      ]
    },
    "en": {
      "kicker": "18:47 UPDATE · EVIDENCE STATES",
      "title": "Publication confirmed. Contents still under review.",
      "lede": "GMO confirmed publication of purported company and customer information at 12:30 JST. Contents remain under review; ransomware was unconfirmed at 13:55 JST. This is a schematic of evidence states.",
      "points": [
        "No malware in completed endpoint analyses is <b>not clearance of every device</b>",
        "Follow official isolation instructions and protect accounts from a separate trusted device",
        "Avoid accessing or redistributing alleged data and links; watch for opportunistic phishing",
        "<a href=\"./update-20261027-1847.html#gmo-publication\">Reports8–11 and actions (Japanese) →</a>"
      ]
    }
  },
  {
    "id": "evening-release",
    "stamp": "10.27 · 18:47 JST",
    "metric": null,
    "visual": {
      "type": "releaseGates"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "PAN公式勧告",
        "url": "https://security.paloaltonetworks.com/CVE-2026-109618"
      },
      {
        "name": "PAN JSON timeline",
        "url": "https://security.paloaltonetworks.com/json/CVE-2026-109618"
      }
    ],
    "ja": {
      "kicker": "18:47 UPDATE · RELEASE GATES",
      "title": "予定のままの版と、出荷済みの版。",
      "lede": "PAN-OSのPHP対策は系列別に進行。CVE-2026-109618 / CVE-2026-109619のKEV原本差分も確認しました。図は出荷と適用・調査を分ける模式図です。",
      "points": [
        "<b>10.2.13-h27 / 10.2.16-h12</b>を09:10 JSTに出荷済みと確認",
        "<b>12.1.7-h11 / 12.2.4-h1</b>を13:03 JSTに出荷済みと確認。別系列のETAは別に照合",
        "修正提供、手元の機器への適用、侵入痕跡の調査は別の作業",
        "<a href=\"./update-20261027-1847.html#pan-hotfix\">系列別の出荷状態とKEV留保 →</a>"
      ]
    },
    "en": {
      "kicker": "18:47 UPDATE · RELEASE GATES",
      "title": "Planned releases and shipped fixes are different states.",
      "lede": "PAN-OS PHP fixes are branch-specific. Saved KEV evidence also changed for CVE-2026-109618 / CVE-2026-109619. This schematic separates release, deployment and investigation.",
      "points": [
        "<b>10.2.13-h27 / 10.2.16-h12</b> confirmed released at 09:10 JST",
        "<b>12.1.7-h11 / 12.2.4-h1</b> confirmed released at 13:03 JST; check remaining branch ETAs separately",
        "A shipped fix, deployment on your device and investigation of prior compromise are separate tasks",
        "<a href=\"./update-20261027-1847.html#pan-hotfix\">Branch releases and KEV caveats (Japanese) →</a>"
      ]
    }
  },
  {
    "id": "evening-threshold",
    "stamp": "10.27 · 18:47 JST",
    "metric": null,
    "visual": {
      "type": "thresholdShares"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "JVNVU#90547696",
        "url": "https://jvn.jp/vu/JVNVU90547696/index.html"
      },
      {
        "name": "CERT VU#701544",
        "url": "https://kb.cert.org/vuls/id/701544"
      }
    ],
    "ja": {
      "kicker": "18:47 UPDATE · MPC BOUNDARY",
      "title": "1 partyのshareは、完全な秘密鍵ではない。",
      "lede": "Fireblocks mpc-libのCVE-2026-90975。descendant shareとchain codeから、そのpartyのancestor shareへ届く可能性。threshold層は残ります。図は条件の模式図です。",
      "points": [
        "BIP32 hardened derivationを、<b>share階層の完全な隔離</b>として信用しない",
        "chain codeを秘密として保護し、watch-only情報から配布しない",
        "CERT本文では修正未提供。leaf share侵害時は同じpartyの階層を調査",
        "<a href=\"./update-20261027-1847.html#fireblocks-share-boundary\">成立条件と暫定緩和を読む →</a>"
      ]
    },
    "en": {
      "kicker": "18:47 UPDATE · MPC BOUNDARY",
      "title": "One party’s share is not the complete private key.",
      "lede": "Fireblocks mpc-lib CVE-2026-90975 can expose that party’s ancestor share from a descendant share and chain code. The threshold layer remains. This is a conditions schematic.",
      "points": [
        "Do not treat BIP32 hardened derivation as <b>complete isolation of the share hierarchy</b>",
        "Protect chain codes as secrets; do not distribute them through watch-only information",
        "CERT reports no vendor fix. Investigate the same party’s hierarchy after a leaf-share compromise",
        "<a href=\"./update-20261027-1847.html#fireblocks-share-boundary\">Conditions and temporary mitigations (Japanese) →</a>"
      ]
    }
  },
  {
    "id": "evening-package",
    "stamp": "10.27 · 18:47 JST",
    "metric": null,
    "visual": {
      "type": "eveningPackageResponse"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GHSA悪性package報告",
        "url": "https://github.com/advisories/GHSA-2w7v-jwxh-w7wc"
      },
      {
        "name": "GHSA悪性package報告",
        "url": "https://github.com/advisories/GHSA-5crq-52j9-fc74"
      }
    ],
    "ja": {
      "kicker": "18:47 UPDATE · PACKAGE RESPONSE",
      "title": "削除する前に、実行した環境を確認。",
      "lede": "npmとPyPIに特定版の悪性package報告。図は導入履歴・隔離・secret失効の対応経路で、実被害の観測図ではありません。",
      "points": [
        "npm <b>@camera.ui/camera-ui-nvr-windows-amd64 1.6.1</b>：GHSA-2w7v-jwxh-w7wc",
        "PyPI <b>h13t0ry-hello-demo 0.1.0</b>：GHSA-5crq-52j9-fc74。import時reverse shell報告",
        "lockfile・CI・実行履歴を照合。該当環境を隔離し、別の安全な端末からsecretを失効・再発行",
        "<a href=\"./update-20261027-1847.html#malware-camera-ui\">対象packageと対応を読む →</a>"
      ]
    },
    "en": {
      "kicker": "18:47 UPDATE · PACKAGE RESPONSE",
      "title": "Check the execution environment before declaring cleanup.",
      "lede": "Specific npm and PyPI releases have malicious-package reports. This schematic shows inventory, isolation and secret revocation, not observed victim telemetry.",
      "points": [
        "npm <b>@camera.ui/camera-ui-nvr-windows-amd64 1.6.1</b>: GHSA-2w7v-jwxh-w7wc",
        "PyPI <b>h13t0ry-hello-demo 0.1.0</b>: GHSA-5crq-52j9-fc74; reported reverse shell on import",
        "Check lockfiles, CI and execution history. Isolate affected environments; revoke and reissue secrets from a separate safe device",
        "<a href=\"./update-20261027-1847.html#malware-camera-ui\">Package scope and response (Japanese) →</a>"
      ]
    }
  }
]);

/* October 29 explanatory scenes; numeric URLs append after the historical 65. */
window.CONTENT.scenes.push(...[
  {
    "id": "latest-scope",
    "stamp": "10.29 · 14:01 JST",
    "visual": {
      "type": "latestScope"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "CISA KEV",
        "url": "https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json"
      }
    ],
    "metric": {
      "val": "116",
      "label": {
        "ja": "調査論点 · 事件総数ではない",
        "en": "curated topics · not an incident total"
      }
    },
    "ja": {
      "kicker": "10/29 REVIEW · SCOPE",
      "title": "116論点を、116件の事件にしない。",
      "lede": "10月29日14:01 JSTの調査範囲。重なる集合は分類の模式図で、面積は件数比ではありません。",
      "points": [
        "DB登録・改訂、勧告、継続対応を含む116論点。影響一覧は19事例",
        "NVDの公開772件は改訂2,182件に重複。足して被害件数にしない",
        "対象条件と現実への影響を分け、公式の対処を確認する"
      ]
    },
    "en": {
      "kicker": "10/29 REVIEW · SCOPE",
      "title": "116 topics are not 116 incidents.",
      "lede": "Research scope at 14:01 JST on October 29. Overlapping sets explain classification; their areas are not proportional to counts.",
      "points": [
        "116 curated topics include database changes, advisories and continuing responses; the impact view has 19 cases",
        "All 772 NVD publications overlap the 2,182 modified records; do not add them as victims",
        "Separate exposure conditions from observed impact and verify official remediation"
      ]
    },
    "chapterBreak": true
  },
  {
    "id": "latest-chain",
    "stamp": "10.29 · 14:01 JST",
    "visual": {
      "type": "latestChain"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "Dream Research",
        "url": "https://dreamgroup.com/blog/chained-php2shell-exploit-roots-25-servers"
      },
      {
        "name": "CISA KEV",
        "url": "https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "10/29 REVIEW · CHAIN",
      "title": "入口を塞いでも、鍵の調査は残る。",
      "lede": "研究者が報告したPHPからカーネル・認証基盤への経路。発光は概念上の経路で、実際の攻撃通信ではありません。",
      "points": [
        "Dreamは25サーバーでrootを得た痕跡と、LDAP資格情報の復号・列挙を報告",
        "パスワード試行・裏口アカウント作成・SAML鍵取得の成否は不明",
        "侵害の兆候がある場合は管理基盤・資格情報・トンネル・認証ログまで点検"
      ]
    },
    "en": {
      "kicker": "10/29 REVIEW · CHAIN",
      "title": "Closing the entry point leaves credentials to investigate.",
      "lede": "A researcher-reported path from PHP to the kernel and identity infrastructure. Light traces explain a path; they are not attack telemetry.",
      "points": [
        "Dream reports traces of root access on 25 servers and LDAP credential decryption and enumeration",
        "Success of password attempts, backdoor-account creation and SAML key retrieval remains unknown",
        "When compromise is suspected, investigate management systems, credentials, tunnels and authentication logs"
      ]
    }
  },
  {
    "id": "latest-audit",
    "stamp": "10.29 · 14:01 JST",
    "visual": {
      "type": "latestAudit"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "CISA KEV",
        "url": "https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "10/29 REVIEW · AUDIT",
      "title": "記録がないことを、安全の証明にしない。",
      "lede": "ESXの操作と監査記録を別の層で示します。欠けた記録は調査の制約であり、侵害の確定図ではありません。",
      "points": [
        "CVE-2026-41709は管理者アクセス後の操作が記録されない問題",
        "CVE-2026-46300のLinux権限昇格もKEVに追加。両者を同じ攻撃と断定しない",
        "公式の対応表で稼働版を照合し、ログ欠落を調査上の制約として扱う"
      ]
    },
    "en": {
      "kicker": "10/29 REVIEW · AUDIT",
      "title": "Missing records do not prove safety.",
      "lede": "ESX operations and audit evidence occupy separate layers. A missing record limits investigation; this diagram does not establish a compromise.",
      "points": [
        "CVE-2026-41709 concerns actions not being logged after administrator access",
        "Linux privilege escalation CVE-2026-46300 was also added to KEV; the two entries do not establish one attack",
        "Check running versions against official remediation tables and account for gaps in audit evidence"
      ]
    }
  },
  {
    "id": "latest-disclosure",
    "stamp": "10.29 · 14:01 JST",
    "visual": {
      "type": "latestDisclosure"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GMO notice 15",
        "url": "https://group.gmo/info/alert/20261029/"
      },
      {
        "name": "GMO notice 14",
        "url": "https://group.gmo/info/alert/2026102802/"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "10/29 REVIEW · DISCLOSURE",
      "title": "情報の精査と、復旧完了は別の状態。",
      "lede": "GMOの第15報を状態の階段で整理。明るい段は公表済みの説明、暗い段は確認できていない結果です。",
      "points": [
        "有力情報を精査中との発表。情報提供270件を被害者数にしない",
        "犯人サイトの停止・全情報回収・サービス復旧・逮捕は、それぞれ別の確認事項",
        "流出物にアクセスせず、公式の個別連絡・代替環境・補償条件を確認"
      ]
    },
    "en": {
      "kicker": "10/29 REVIEW · DISCLOSURE",
      "title": "Reviewing information is not restoration.",
      "lede": "State steps explain GMO notice 15. Illuminated steps represent published statements; dark steps represent outcomes not established by this review.",
      "points": [
        "GMO says it is examining promising information; 270 submissions are not a victim count",
        "Site takedown, complete information recovery, service restoration and arrest each require separate confirmation",
        "Avoid leaked material and verify official individual notices, alternative environments and compensation conditions"
      ]
    }
  },
  {
    "id": "latest-passwords",
    "stamp": "10.29 · 14:01 JST",
    "visual": {
      "type": "latestPasswords"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "Sony Network Communications PDF",
        "url": "https://www.sonynetwork.co.jp/corporation/release/2026/v5e5u00000000zwj-att/20261027.pdf"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "10/29 REVIEW · PASSWORDS",
      "title": "会員情報と、メール用の鍵を分ける。",
      "lede": "So-netの公式発表にある情報の種類を別の保管庫で示します。柱の高さは被害の大きさを表しません。",
      "points": [
        "So-net会員情報2,141,986件とplala（Sコース）443,495件。人数として合算しない",
        "会員情報のパスワードと、一部サービスのメール用パスワードは別の項目",
        "漏えいを確認したメール用パスワードは27日に初期化。公式案内で再設定し、使い回し先も変更"
      ]
    },
    "en": {
      "kicker": "10/29 REVIEW · PASSWORDS",
      "title": "Separate member records from email credentials.",
      "lede": "Separate vaults distinguish the data categories in the official So-net disclosure. Column height does not measure harm.",
      "points": [
        "2,141,986 So-net member records and 443,495 plala S-course records; do not sum these as people",
        "Passwords in member information and email passwords for some services are distinct fields",
        "Email passwords confirmed leaked were reset on October 27; follow official reset instructions and change reused passwords"
      ]
    }
  },
  {
    "id": "latest-care",
    "stamp": "10.29 · 14:01 JST",
    "visual": {
      "type": "latestCare"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "UNM HSC official update",
        "url": "https://hscnews.unm.edu/news/ambulance-traffic-diverted-clinical-appointments-cancelled-and-classes-cancelled-due-to-cybersecurity-issue-at-unm-hsc"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "10/29 REVIEW · CARE",
      "title": "診療再開と、漏えい確認を混同しない。",
      "lede": "UNMのサービス状態を時系列の橋で表現。再開は組織の公式説明で、流出主張の裏付けではありません。",
      "points": [
        "10月26日は救急搬送振替・外来手術・予約の中断。28日更新では医療機能の全面稼働を説明",
        "組織は一部端末への影響で、コアシステム・サーバーへの侵入はなかったと説明",
        "予約は公式窓口で確認し、攻撃者を名乗る補償や金銭提供の連絡に応じない"
      ]
    },
    "en": {
      "kicker": "10/29 REVIEW · CARE",
      "title": "Clinical reopening does not establish data-exposure claims.",
      "lede": "A timeline bridge shows UNM service states. Reopening is attributed to the organization, not proof of attacker claims.",
      "points": [
        "October 26 saw ambulance diversions and disrupted outpatient surgery and appointments; the October 28 update says healthcare functions are fully operational",
        "The organization says some devices were affected and its core systems and servers were not compromised",
        "Confirm appointments through official channels; reject compensation or payment offers from alleged attackers"
      ]
    }
  }
]);

// The overview is a directory; keep its reading links current as reviews grow.
window.CONTENT.scenes.find(scene => scene.id === 'intro').ja.points[1] =
  '<a href="/update-20261031-1002">10/31 10:02 最新記事 →</a> · <a href="/?lang=ja#66">立体図解6画面 →</a> · <a href="/timeline">日付から読む →</a>';
window.CONTENT.scenes.find(scene => scene.id === 'intro').en.points[1] =
  '<a href="/update-20261031-1002.en">10/31 10:02 latest report →</a> · <a href="/?lang=en#66">6 motion diagrams →</a> · <a href="/timeline.en">Read by date →</a>';
window.CONTENT.ui.ja.coverSub = '全71画面を日付順に。10/29の立体図解6画面を追加。各場面は記載時点の記録です。';
window.CONTENT.ui.en.coverSub = '71 scenes in chronological order, including 6 October 29 explanatory diagrams. Each scene retains its dated context.';

window.CONTENT.scenes.find(scene => scene.id === 'latest-scope').sources.push(
  {name:'Stored NVD/GHSA aggregation (10/29)',url:'https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/20261029T050117Z-dbf8f2/collection-summary.json'},
  {name:'Stored impact register (10/29)',url:'https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/20261029T050117Z-dbf8f2/impact-register.json'},
  {name:'Review 10/29 14:01 JST',url:'https://www.infosec-briefing.net/update-20261029-1401'}
);

/* November 3 update: append-only scene IDs preserve every shared numeric link. */
window.CONTENT.scenes.push(...[
  {
    "id": "review-1030-domestic",
    "stamp": "10.30 · 19:31 JST",
    "visual": {
      "type": "latestDisclosure"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GMO 10/30 customer notice",
        "url": "https://group.gmo/info/alert/20261030/"
      },
      {
        "name": "GMO notice16",
        "url": "https://group.gmo/info/alert/2026102902/"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "10/30 REVIEW · FOLLOW-UP",
      "title": "連絡開始と、補償完了を分ける。",
      "lede": "GMOの個別連絡開始と情報提供の件数を、復旧や支払の完了として扱いません。",
      "points": [
        "10月30日15:30に受取手続き・代替サービスの個別連絡開始を公表",
        "18:00時点の情報提供428件は、被害者数や逮捕件数ではない",
        "契約者は公式窓口で手続きと条件を確認。これは10月30日時点の記録"
      ]
    },
    "en": {
      "kicker": "10/30 REVIEW · FOLLOW-UP",
      "title": "Contact started; payment completion remains separate.",
      "lede": "GMO contact and information-report counts do not establish completed restoration or compensation.",
      "points": [
        "The October 30 15:30 notice announced direct contact about procedures and alternatives",
        "428 information reports at 18:00 are not victim or arrest counts",
        "Customers should confirm terms through official channels; this is the October 30 record"
      ]
    },
    "chapterBreak": true
  },
  {
    "id": "review-1031-package-boundaries",
    "stamp": "10.31 · 10:02 JST",
    "visual": {
      "type": "agentPermissions"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "Dated primary-source review",
        "url": "https://www.infosec-briefing.net/update-20261031-1002"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "10/31 REVIEW · DEPENDENCIES",
      "title": "依存関係の実行条件を確認する。",
      "lede": "アプリ本体だけでなく、AIツール・依存パッケージと接続権限を調べます。",
      "points": [
        "10月31日の記事は対象版と一次資料を保存",
        "現在使用中の環境とlockfileを照合し、過去の記録を現在の安全保証にしない",
        "新しい11月3日の勧告は次の章で別に説明"
      ]
    },
    "en": {
      "kicker": "10/31 REVIEW · DEPENDENCIES",
      "title": "Check how dependencies execute.",
      "lede": "Review AI tools, dependencies and connection privileges alongside the application.",
      "points": [
        "The October 31 report preserves affected versions and primary sources",
        "Compare deployed environments and lockfiles; historical records do not establish present safety",
        "The next chapter separately explains the new November 3 advisories"
      ]
    }
  },
  {
    "id": "review-1101-secret-rotation",
    "stamp": "11.01 · 21:33 JST",
    "visual": {
      "type": "trustRenewal"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "Northflank official status",
        "url": "https://status.northflank.com/"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "11/01 REVIEW · SECRETS",
      "title": "鍵の交換は、発行元と稼働環境の両方で。",
      "lede": "Northflankの公式statusにある不正利用報告とsecret更新の案内を確認します。",
      "points": [
        "旧キーを発行元で失効し、再発行したキーでworkloadを更新",
        "AI利用・請求と監査ログ、DB secretも確認する",
        "機能提供や更新案内を、顧客側の更新完了・全面復旧と混同しない"
      ]
    },
    "en": {
      "kicker": "11/01 REVIEW · SECRETS",
      "title": "Rotate at the issuer and in running workloads.",
      "lede": "Review Northflank official reports of key misuse and secret-rotation guidance.",
      "points": [
        "Revoke old keys at the issuer and update workloads with newly issued keys",
        "Check AI usage, billing, audit logs and database secrets",
        "Available tooling and instructions do not establish customer completion or full recovery"
      ]
    }
  },
  {
    "id": "review-1103-scope",
    "stamp": "11.03 · 16:20 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "Saved API collection and counts",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-03-1620/collection-summary.json"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "11/03 REVIEW · SCOPE",
      "title": "登録件数を、被害件数にしない。",
      "lede": "11月1日21:33から11月3日16:20 JSTの固定窓を収集。新規・改訂・重複を分けます。",
      "points": [
        "NVD新規561件・改訂1,732件。新規561件は改訂にも含まれる",
        "GHSA公開632件：reviewed 2件、unreviewed 533件、malware 97件",
        "182論点のうち今回追加は5群。過去177論点は前回の文脈を保持"
      ]
    },
    "en": {
      "kicker": "11/03 REVIEW · SCOPE",
      "title": "Database records are not incident counts.",
      "lede": "Collection covers the fixed November 1 21:33 to November 3 16:20 JST window. Publication, modification and overlap stay separate.",
      "points": [
        "NVD: 561 published and 1,732 modified; all 561 published records overlap",
        "GHSA: 632 published — 2 reviewed, 533 unreviewed and 97 malware",
        "182 curated topics include 5 new groups; the earlier 177 retain their historical context"
      ]
    },
    "reviewCutoff": "2026-11-03T07:20:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-dbhub-readonly-1103",
    "stamp": "11.03 · 16:20 JST",
    "visual": {
      "type": "reviewDatabase"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GHSA-j656-3hf2-fvjc",
        "url": "https://github.com/advisories/GHSA-j656-3hf2-fvjc"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "11/03 REVIEW · DATABASE",
      "title": "AIのread-onlyを、DBの権限でも支える。",
      "lede": "@bytebase/dbhubの0.22.6未満では、SQLコメントを解釈する差によりMySQL・MariaDBコネクタの読み取り専用検査を回避できる。AIが送るSQLへ影響でき、DB側の権限が許す場合に書き込みやDDLへ到達する。PostgreSQLはこの経路の対象外。",
      "points": [
        "@bytebase/dbhub 0.22.6未満：MySQL・MariaDBのSQLコメント解釈差",
        "0.22.6へ更新。DBアカウントにも書き込み・DDLを許可しない",
        "PostgreSQLはこの経路の対象外。影響条件と接続履歴を確認"
      ]
    },
    "en": {
      "kicker": "11/03 REVIEW · DATABASE",
      "title": "Enforce read-only at the database too.",
      "lede": "Parser checks and database privileges must agree.",
      "points": [
        "@bytebase/dbhub below 0.22.6: SQL comment interpretation differs in MySQL/MariaDB",
        "Update to 0.22.6 and deny writes and DDL at the database account",
        "PostgreSQL is outside this path; check exposure conditions and connection history"
      ]
    },
    "reviewCutoff": "2026-11-03T07:20:00Z"
  },
  {
    "id": "motion-sdjwt-disclosure-1103",
    "stamp": "11.03 · 16:20 JST",
    "visual": {
      "type": "reviewClaims"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GHSA-f9j6-8p6x-r9j6",
        "url": "https://github.com/advisories/GHSA-f9j6-8p6x-r9j6"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "11/03 REVIEW · IDENTITY",
      "title": "署名が正しくても、必要属性を確認する。",
      "lede": "CVE-2026-62374では、不一致のDisclosureを拒否せず除外して成功扱いにする。署名が正しくても属性が減り、属性不在時に許可する実装で認可判断に影響する。key bindingを必須にすると経路上の改変は拒否されるが、holder自身による改変は別条件として残る。",
      "points": [
        "CVE-2026-62374：改変Disclosureが黙って除外され、成功扱いになる",
        "@sd-jwt/coreは0.19.0以下が対象、0.20.0が最初の修正版",
        "@sd-jwt/decodeの修正版欄は未記載。必要属性の欠落は拒否"
      ]
    },
    "en": {
      "kicker": "11/03 REVIEW · IDENTITY",
      "title": "A valid signature still needs required claims.",
      "lede": "Missing claims can change an authorization decision even when the issuer signature is valid.",
      "points": [
        "CVE-2026-62374: tampered Disclosures are silently dropped while verification returns success",
        "@sd-jwt/core through 0.19.0 is affected; 0.20.0 is the first listed fix",
        "@sd-jwt/decode has no first fix listed; reject missing required claims"
      ]
    },
    "reviewCutoff": "2026-11-03T07:20:00Z"
  },
  {
    "id": "motion-npm-malware-1103",
    "stamp": "11.03 · 16:20 JST",
    "visual": {
      "type": "reviewPackages"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GHSA-45rq-6v9r-4475",
        "url": "https://github.com/advisories/GHSA-45rq-6v9r-4475"
      },
      {
        "name": "GHSA-726f-wf9g-5893",
        "url": "https://github.com/advisories/GHSA-726f-wf9g-5893"
      },
      {
        "name": "GHSA-gj25-xrmw-6297",
        "url": "https://github.com/advisories/GHSA-gj25-xrmw-6297"
      },
      {
        "name": "GHSA-39ch-q3p3-3j33",
        "url": "https://github.com/advisories/GHSA-39ch-q3p3-3j33"
      },
      {
        "name": "GHSA-72x7-67fx-v24p",
        "url": "https://github.com/advisories/GHSA-72x7-67fx-v24p"
      },
      {
        "name": "GHSA-3hj7-wfw3-jm84",
        "url": "https://github.com/advisories/GHSA-3hj7-wfw3-jm84"
      },
      {
        "name": "GHSA-fc2g-x424-gvq4",
        "url": "https://github.com/advisories/GHSA-fc2g-x424-gvq4"
      },
      {
        "name": "GHSA-332r-cpwr-xr6h",
        "url": "https://github.com/advisories/GHSA-332r-cpwr-xr6h"
      },
      {
        "name": "GHSA-w544-4xh4-3m6v",
        "url": "https://github.com/advisories/GHSA-w544-4xh4-3m6v"
      },
      {
        "name": "GHSA-q8c5-hxhq-jprv",
        "url": "https://github.com/advisories/GHSA-q8c5-hxhq-jprv"
      },
      {
        "name": "GHSA-89qx-w49w-4q48",
        "url": "https://github.com/advisories/GHSA-89qx-w49w-4q48"
      },
      {
        "name": "GHSA-rg85-7qj4-rpcw",
        "url": "https://github.com/advisories/GHSA-rg85-7qj4-rpcw"
      },
      {
        "name": "GHSA-q7mj-99p7-8363",
        "url": "https://github.com/advisories/GHSA-q7mj-99p7-8363"
      },
      {
        "name": "GHSA-23g9-rf8p-3cj3",
        "url": "https://github.com/advisories/GHSA-23g9-rf8p-3cj3"
      },
      {
        "name": "GHSA-cw3v-7hh4-m39w",
        "url": "https://github.com/advisories/GHSA-cw3v-7hh4-m39w"
      },
      {
        "name": "GHSA-7j98-hxg2-v7pj",
        "url": "https://github.com/advisories/GHSA-7j98-hxg2-v7pj"
      },
      {
        "name": "GHSA-8g27-6w2c-r34p",
        "url": "https://github.com/advisories/GHSA-8g27-6w2c-r34p"
      },
      {
        "name": "GHSA-jchc-cxq2-2rx9",
        "url": "https://github.com/advisories/GHSA-jchc-cxq2-2rx9"
      },
      {
        "name": "GHSA-mp83-rh86-7fmp",
        "url": "https://github.com/advisories/GHSA-mp83-rh86-7fmp"
      },
      {
        "name": "GHSA-5m6m-8mwq-grp4",
        "url": "https://github.com/advisories/GHSA-5m6m-8mwq-grp4"
      },
      {
        "name": "GHSA-r6m4-fv3j-rm7v",
        "url": "https://github.com/advisories/GHSA-r6m4-fv3j-rm7v"
      },
      {
        "name": "GHSA-x9q7-g8cr-vw76",
        "url": "https://github.com/advisories/GHSA-x9q7-g8cr-vw76"
      },
      {
        "name": "GHSA-6668-jgqr-p263",
        "url": "https://github.com/advisories/GHSA-6668-jgqr-p263"
      },
      {
        "name": "GHSA-4fj7-5c6w-cmvh",
        "url": "https://github.com/advisories/GHSA-4fj7-5c6w-cmvh"
      },
      {
        "name": "GHSA-g76x-w4rw-x5j8",
        "url": "https://github.com/advisories/GHSA-g76x-w4rw-x5j8"
      },
      {
        "name": "GHSA-g4rr-4xhm-6q58",
        "url": "https://github.com/advisories/GHSA-g4rr-4xhm-6q58"
      },
      {
        "name": "GHSA-3vmc-mjw2-cmrq",
        "url": "https://github.com/advisories/GHSA-3vmc-mjw2-cmrq"
      },
      {
        "name": "GHSA-78j7-7qrc-2j38",
        "url": "https://github.com/advisories/GHSA-78j7-7qrc-2j38"
      },
      {
        "name": "GHSA-vwm6-r9cc-qg37",
        "url": "https://github.com/advisories/GHSA-vwm6-r9cc-qg37"
      },
      {
        "name": "GHSA-hvpp-rx4h-crg5",
        "url": "https://github.com/advisories/GHSA-hvpp-rx4h-crg5"
      },
      {
        "name": "GHSA-4h5p-w547-9qmv",
        "url": "https://github.com/advisories/GHSA-4h5p-w547-9qmv"
      },
      {
        "name": "GHSA-f826-46h5-5rcq",
        "url": "https://github.com/advisories/GHSA-f826-46h5-5rcq"
      },
      {
        "name": "GHSA-4q9j-4rv8-jp32",
        "url": "https://github.com/advisories/GHSA-4q9j-4rv8-jp32"
      },
      {
        "name": "GHSA-rvw8-22w3-342v",
        "url": "https://github.com/advisories/GHSA-rvw8-22w3-342v"
      },
      {
        "name": "GHSA-pg3x-mr83-5crv",
        "url": "https://github.com/advisories/GHSA-pg3x-mr83-5crv"
      },
      {
        "name": "GHSA-whfc-859g-h5j3",
        "url": "https://github.com/advisories/GHSA-whfc-859g-h5j3"
      },
      {
        "name": "GHSA-m4h2-gmhc-mhcp",
        "url": "https://github.com/advisories/GHSA-m4h2-gmhc-mhcp"
      },
      {
        "name": "GHSA-q7rp-q644-j8rp",
        "url": "https://github.com/advisories/GHSA-q7rp-q644-j8rp"
      },
      {
        "name": "GHSA-x8mc-7393-54vr",
        "url": "https://github.com/advisories/GHSA-x8mc-7393-54vr"
      },
      {
        "name": "GHSA-93rf-36fj-m7gp",
        "url": "https://github.com/advisories/GHSA-93rf-36fj-m7gp"
      },
      {
        "name": "GHSA-g4x3-g43p-pwrw",
        "url": "https://github.com/advisories/GHSA-g4x3-g43p-pwrw"
      },
      {
        "name": "GHSA-cjqv-xvjx-m5q5",
        "url": "https://github.com/advisories/GHSA-cjqv-xvjx-m5q5"
      },
      {
        "name": "GHSA-84hg-5759-2cgg",
        "url": "https://github.com/advisories/GHSA-84hg-5759-2cgg"
      },
      {
        "name": "GHSA-52vf-f48x-82m5",
        "url": "https://github.com/advisories/GHSA-52vf-f48x-82m5"
      },
      {
        "name": "GHSA-gqvq-9m83-c527",
        "url": "https://github.com/advisories/GHSA-gqvq-9m83-c527"
      },
      {
        "name": "GHSA-wcx4-q6jx-3vhj",
        "url": "https://github.com/advisories/GHSA-wcx4-q6jx-3vhj"
      },
      {
        "name": "GHSA-rqhx-p7qj-qqc8",
        "url": "https://github.com/advisories/GHSA-rqhx-p7qj-qqc8"
      },
      {
        "name": "GHSA-rfxc-3373-jvfq",
        "url": "https://github.com/advisories/GHSA-rfxc-3373-jvfq"
      },
      {
        "name": "GHSA-4hf4-p92p-5m6c",
        "url": "https://github.com/advisories/GHSA-4hf4-p92p-5m6c"
      },
      {
        "name": "GHSA-vpvh-94mq-8h4j",
        "url": "https://github.com/advisories/GHSA-vpvh-94mq-8h4j"
      },
      {
        "name": "GHSA-89v8-j949-j3h5",
        "url": "https://github.com/advisories/GHSA-89v8-j949-j3h5"
      },
      {
        "name": "GHSA-2g3q-xxv2-vh4p",
        "url": "https://github.com/advisories/GHSA-2g3q-xxv2-vh4p"
      },
      {
        "name": "GHSA-g94h-cm42-jgx8",
        "url": "https://github.com/advisories/GHSA-g94h-cm42-jgx8"
      },
      {
        "name": "GHSA-9h7q-53gw-grwc",
        "url": "https://github.com/advisories/GHSA-9h7q-53gw-grwc"
      },
      {
        "name": "GHSA-43pw-v6x2-9gh4",
        "url": "https://github.com/advisories/GHSA-43pw-v6x2-9gh4"
      },
      {
        "name": "GHSA-r55f-fj5f-qxf9",
        "url": "https://github.com/advisories/GHSA-r55f-fj5f-qxf9"
      },
      {
        "name": "GHSA-gmrr-hqfh-q4j3",
        "url": "https://github.com/advisories/GHSA-gmrr-hqfh-q4j3"
      },
      {
        "name": "GHSA-8cf8-9j3v-99g4",
        "url": "https://github.com/advisories/GHSA-8cf8-9j3v-99g4"
      },
      {
        "name": "GHSA-fr4c-gqv9-5rgx",
        "url": "https://github.com/advisories/GHSA-fr4c-gqv9-5rgx"
      },
      {
        "name": "GHSA-v4v4-v74v-86vq",
        "url": "https://github.com/advisories/GHSA-v4v4-v74v-86vq"
      },
      {
        "name": "GHSA-c6pj-8fr8-qq3c",
        "url": "https://github.com/advisories/GHSA-c6pj-8fr8-qq3c"
      },
      {
        "name": "GHSA-mv5j-phwp-534j",
        "url": "https://github.com/advisories/GHSA-mv5j-phwp-534j"
      },
      {
        "name": "GHSA-8967-3p4r-vpwp",
        "url": "https://github.com/advisories/GHSA-8967-3p4r-vpwp"
      },
      {
        "name": "GHSA-4q2f-q5qq-w9cm",
        "url": "https://github.com/advisories/GHSA-4q2f-q5qq-w9cm"
      },
      {
        "name": "GHSA-cv4q-j2g9-xp9h",
        "url": "https://github.com/advisories/GHSA-cv4q-j2g9-xp9h"
      },
      {
        "name": "GHSA-frgx-cf5w-vxr5",
        "url": "https://github.com/advisories/GHSA-frgx-cf5w-vxr5"
      },
      {
        "name": "GHSA-m4gq-5vx2-5x8c",
        "url": "https://github.com/advisories/GHSA-m4gq-5vx2-5x8c"
      },
      {
        "name": "GHSA-p5qq-93vh-5c8h",
        "url": "https://github.com/advisories/GHSA-p5qq-93vh-5c8h"
      },
      {
        "name": "GHSA-2v69-q2gc-qm5j",
        "url": "https://github.com/advisories/GHSA-2v69-q2gc-qm5j"
      },
      {
        "name": "GHSA-8cq9-2c2q-58ww",
        "url": "https://github.com/advisories/GHSA-8cq9-2c2q-58ww"
      },
      {
        "name": "GHSA-354j-r6m9-986p",
        "url": "https://github.com/advisories/GHSA-354j-r6m9-986p"
      },
      {
        "name": "GHSA-9jxw-2pvm-5q9f",
        "url": "https://github.com/advisories/GHSA-9jxw-2pvm-5q9f"
      },
      {
        "name": "GHSA-q54x-hhg5-963x",
        "url": "https://github.com/advisories/GHSA-q54x-hhg5-963x"
      },
      {
        "name": "GHSA-v7f8-27g9-qx88",
        "url": "https://github.com/advisories/GHSA-v7f8-27g9-qx88"
      },
      {
        "name": "GHSA-543q-wq5f-hmgh",
        "url": "https://github.com/advisories/GHSA-543q-wq5f-hmgh"
      },
      {
        "name": "GHSA-j2hf-rv9p-8jvr",
        "url": "https://github.com/advisories/GHSA-j2hf-rv9p-8jvr"
      },
      {
        "name": "GHSA-q9p6-j8q4-8qh9",
        "url": "https://github.com/advisories/GHSA-q9p6-j8q4-8qh9"
      },
      {
        "name": "GHSA-pw4j-9v86-8c3g",
        "url": "https://github.com/advisories/GHSA-pw4j-9v86-8c3g"
      },
      {
        "name": "GHSA-r89f-jjgp-3q97",
        "url": "https://github.com/advisories/GHSA-r89f-jjgp-3q97"
      },
      {
        "name": "GHSA-w48h-24q2-rjqx",
        "url": "https://github.com/advisories/GHSA-w48h-24q2-rjqx"
      },
      {
        "name": "GHSA-xpgj-8rc5-pq44",
        "url": "https://github.com/advisories/GHSA-xpgj-8rc5-pq44"
      },
      {
        "name": "GHSA-p373-68vj-fvrh",
        "url": "https://github.com/advisories/GHSA-p373-68vj-fvrh"
      },
      {
        "name": "GHSA-3x3m-5j3w-83rj",
        "url": "https://github.com/advisories/GHSA-3x3m-5j3w-83rj"
      },
      {
        "name": "GHSA-j62h-2r3r-ggh9",
        "url": "https://github.com/advisories/GHSA-j62h-2r3r-ggh9"
      },
      {
        "name": "GHSA-69w5-x7cm-v78h",
        "url": "https://github.com/advisories/GHSA-69w5-x7cm-v78h"
      },
      {
        "name": "GHSA-v764-465v-vh59",
        "url": "https://github.com/advisories/GHSA-v764-465v-vh59"
      },
      {
        "name": "GHSA-5mwr-h84x-47h6",
        "url": "https://github.com/advisories/GHSA-5mwr-h84x-47h6"
      },
      {
        "name": "GHSA-9xq2-7mfg-rrmx",
        "url": "https://github.com/advisories/GHSA-9xq2-7mfg-rrmx"
      },
      {
        "name": "GHSA-rqw8-93vw-v2h5",
        "url": "https://github.com/advisories/GHSA-rqw8-93vw-v2h5"
      },
      {
        "name": "GHSA-xq83-5ggr-7222",
        "url": "https://github.com/advisories/GHSA-xq83-5ggr-7222"
      },
      {
        "name": "GHSA-6f53-8jrf-3x9j",
        "url": "https://github.com/advisories/GHSA-6f53-8jrf-3x9j"
      },
      {
        "name": "GHSA-vj43-6r45-847h",
        "url": "https://github.com/advisories/GHSA-vj43-6r45-847h"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "11/03 REVIEW · NPM",
      "title": "導入した版と、CIでの実行を確認する。",
      "lede": "今回の公開窓でnpmのmalware勧告92件を確認。これは勧告数で、端末数・侵害件数ではない。各勧告のpackage名・対象バージョンは下表に原APIの条件を保持し、修正版未記載を安全な版へ置き換えない。",
      "points": [
        "npmのmalware勧告92件。勧告数を侵害端末数にしない",
        "対象package・版をlockfileと照合し、install script・CI履歴を調査",
        "修正版未記載を推測で埋めず、該当環境の隔離・再構築へ"
      ]
    },
    "en": {
      "kicker": "11/03 REVIEW · NPM",
      "title": "Check installed versions and CI execution.",
      "lede": "The register preserves exact package names and affected ranges from the advisory API.",
      "points": [
        "92 npm malware advisories; this is not a count of compromised machines",
        "Match package names and versions against lockfiles and inspect install-script and CI history",
        "Do not invent an unlisted fix; isolate and rebuild affected environments"
      ]
    },
    "reviewCutoff": "2026-11-03T07:20:00Z"
  },
  {
    "id": "motion-pip-malware-1103",
    "stamp": "11.03 · 16:20 JST",
    "visual": {
      "type": "reviewPackages"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GHSA-25jm-3g7h-jgf6",
        "url": "https://github.com/advisories/GHSA-25jm-3g7h-jgf6"
      },
      {
        "name": "GHSA-8wmf-9cp5-g5hq",
        "url": "https://github.com/advisories/GHSA-8wmf-9cp5-g5hq"
      },
      {
        "name": "GHSA-8v7q-mrx4-jvfg",
        "url": "https://github.com/advisories/GHSA-8v7q-mrx4-jvfg"
      },
      {
        "name": "GHSA-x49r-jpx2-h4h9",
        "url": "https://github.com/advisories/GHSA-x49r-jpx2-h4h9"
      },
      {
        "name": "GHSA-ppjw-cwjq-6w82",
        "url": "https://github.com/advisories/GHSA-ppjw-cwjq-6w82"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "11/03 REVIEW · PYTHON / RUBY",
      "title": "Python起動・gem導入まで遡る。",
      "lede": "今回の公開窓でPyPIのmalware勧告2件を確認。これは勧告数で、端末数・侵害件数ではない。各勧告のpackage名・対象バージョンは下表に原APIの条件を保持し、修正版未記載を安全な版へ置き換えない。",
      "points": [
        "PyPIのmalware勧告2件、RubyGemsは3件。対象版は各勧告で確認",
        "import・起動・gem導入・CIの履歴と配布イメージを確認",
        "パッケージ削除だけで常駐コードが消えたと判断しない"
      ]
    },
    "en": {
      "kicker": "11/03 REVIEW · PYTHON / RUBY",
      "title": "Trace Python startup and gem installation.",
      "lede": "Check execution history as well as the current dependency list.",
      "points": [
        "2 PyPI malware advisories and 3 RubyGems advisories; check each affected range",
        "Review imports, startup, gem installation, CI history and distributed images",
        "Package removal alone does not establish that persistence is gone"
      ]
    },
    "reviewCutoff": "2026-11-03T07:20:00Z"
  },
  {
    "id": "review-1103-response",
    "stamp": "11.03 · 16:20 JST",
    "visual": {
      "type": "trustRenewal"
    },
    "cue": "blip",
    "sources": [
      {
        "name": "GHSA-25jm-3g7h-jgf6",
        "url": "https://github.com/advisories/GHSA-25jm-3g7h-jgf6"
      },
      {
        "name": "GHSA-8wmf-9cp5-g5hq",
        "url": "https://github.com/advisories/GHSA-8wmf-9cp5-g5hq"
      }
    ],
    "metric": null,
    "ja": {
      "kicker": "11/03 REVIEW · RESPONSE",
      "title": "隔離、鍵の失効、再構築を別々に確認。",
      "lede": "安全な別環境を使い、漏れた可能性のある認証情報と実行済みコードの両方へ対応します。",
      "points": [
        "該当環境を隔離し、ログと導入履歴を保全",
        "発行元で旧キーを失効・再発行し、利用先を更新",
        "クリーンな構成で再構築。更新・削除だけで復旧完了としない"
      ]
    },
    "en": {
      "kicker": "11/03 REVIEW · RESPONSE",
      "title": "Track isolation, revocation and rebuilding separately.",
      "lede": "Use a separate clean environment to address both potentially exposed credentials and code already executed.",
      "points": [
        "Isolate affected environments and preserve logs and installation history",
        "Revoke and reissue old keys at their issuer and update consumers",
        "Rebuild from a clean configuration; updating or removal alone is not completed recovery"
      ]
    },
    "reviewCutoff": "2026-11-03T07:20:00Z"
  }
]);
window.CONTENT.review = {"cutoff": "2026-11-03T07:20:00Z", "label": "2026-11-03 16:20 JST", "report": "/update-20261103-1620"};
for (const lang of ['ja', 'en']) {
  const english = lang === 'en';
  const report = window.CONTENT.review.report + (english ? '.en' : '');
  window.CONTENT.scenes.find(s => s.id === 'intro')[lang].points[1] =
    '<a href="' + report + '">11/03 16:20 ' + (english ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#72">' + (english ? '9 new motion scenes' : '追加9画面') + ' →</a> · <a href="/timeline' + (english ? '.en' : '') + '">' + (english ? 'Read by date' : '日付から読む') + ' →</a>';
  window.CONTENT.ui[lang].coverSub = english
    ? '80 dated scenes, including 9 new scenes through November 3, 16:20 JST. Historical scenes retain their original context.'
    : '全80画面を日付順に。11/03 16:20 JSTまでの追加9画面。過去の場面は記載時点の記録です。';
}


/* November 5: source-attributed explanatory motion chapter. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1105-scope",
    "stamp": "11.05 · 16:08 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/05 REVIEW",
      "title": "登録と改訂を、被害件数にしない。",
      "lede": "11月3日16:20〜11月5日16:08 JSTの固定窓。",
      "points": [
        "NVD新規1,236件・改訂4,431件。新規は全件重複",
        "GHSA公開1,310件：reviewed 13・unreviewed 1,091・malware 206",
        "199論点：今回追加17群。過去182群は前回の文脈を保持"
      ]
    },
    "en": {
      "kicker": "11/05 REVIEW",
      "title": "Separate publication, revision and victim counts.",
      "lede": "Fixed November 3 16:20 to November 5 16:08 JST window.",
      "points": [
        "NVD: 1,236 published and 4,431 modified; all published records overlap",
        "GHSA: 1,310 published — 13 reviewed, 1,091 unreviewed and 206 malware",
        "199 topics: 17 newly covered groups; 182 retain earlier context"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-05-1608/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-05T07:08:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1105-identity",
    "stamp": "11.05 · 16:08 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "CLIENT KEY",
        "JWT GRANT",
        "USER TOKEN"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/05 REVIEW",
      "title": "Keycloak：JWT Authorization Grantの署名検証回避",
      "lede": "有効なclient credentialを持つ攻撃者が、JWT Authorization Grant flowのalgorithm confusionで署名検証を回避し、対象Identity Providerへ紐付くfederated userのtokenを発行し得る。資格情報不要の全利用者向け攻撃とはしない。",
      "points": [
        "keycloak-servicesを26.6.4へ更新する。対象flow・Identity Providerとclient credentialを確認し、不正token発行のログを調査する。"
      ]
    },
    "en": {
      "kicker": "11/05 REVIEW",
      "title": "Keycloak: signature verification bypass in JWT Authorization Grant",
      "lede": "An attacker with valid client credentials can exploit algorithm confusion in the JWT Authorization Grant flow to bypass signature verification and issue tokens for federated users linked to the affected Identity Provider. This does not establish an attack without credentials against every user.",
      "points": [
        "Upgrade keycloak-services to 26.6.4. Review the affected flow, Identity Provider and client credentials and investigate unauthorized token issuance."
      ]
    },
    "sources": [
      {
        "name": "GHSA-j97h-3f8r-mrjr",
        "url": "https://github.com/advisories/GHSA-j97h-3f8r-mrjr"
      }
    ],
    "reviewCutoff": "2026-11-05T07:08:00Z"
  },
  {
    "id": "motion-1105-execution",
    "stamp": "11.05 · 16:08 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "UNTRUSTED",
        "MODEL / DSL",
        "HOST CODE"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/05 REVIEW",
      "title": "Stanza：モデル内のpickleはweights_onlyの外側",
      "lede": "1.14.0のlemmatizerが、モデル内の圧縮pickleを無制限に復元する。攻撃者提供のlemma .ptを読み込むと、読込み利用者の権限でコード実行に至ると勧告が報告。torch.loadのweights_only=Trueだけでは内部pickleを検査できない。",
      "points": [
        "1.15.0へ更新し、出所不明のモデルを読み込まない。既に読込みを行った環境は実行履歴・資格情報の露出を調べる。",
        "@enspirit/eloを1.0.1へ更新する。信頼できない入力から生成したコードは、秘密やホスト権限を持つプロセスで実行しない。"
      ]
    },
    "en": {
      "kicker": "11/05 REVIEW",
      "title": "Stanza: nested pickle escapes weights_only checks",
      "lede": "The lemmatizer in 1.14.0 performs unrestricted deserialization of compressed pickle inside a model. The advisory reports code execution as the loading user from an attacker-supplied lemma .pt. torch.load with weights_only=True does not inspect that inner pickle.",
      "points": [
        "Upgrade to 1.15.0 and reject models of unknown origin. Investigate execution history and credential exposure in environments that already loaded them.",
        "Upgrade @enspirit/elo to 1.0.1. Do not execute code generated from untrusted input in a process with secrets or host privileges."
      ]
    },
    "sources": [
      {
        "name": "GHSA-gh9r-c94j-cmp5",
        "url": "https://github.com/advisories/GHSA-gh9r-c94j-cmp5"
      },
      {
        "name": "GHSA-33r5-xmm8-v6x5",
        "url": "https://github.com/advisories/GHSA-33r5-xmm8-v6x5"
      }
    ],
    "reviewCutoff": "2026-11-05T07:08:00Z"
  },
  {
    "id": "motion-1105-arc",
    "stamp": "11.05 · 16:08 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "TOKEN",
        "DB BOUNDARY",
        "DATA / LOGS"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/05 REVIEW",
      "title": "Arc：DuckDBの別名とテナント境界",
      "lede": "認証済みトークンからDuckDBのI/O別名を通じ、同一ストレージルート内の他DBを読めると勧告が報告。本文は26.06.2を含む状態で未解決とする一方、構造化APIには修正コミット相当の版が入り、記述が一致していない。",
      "points": [
        "APIの修正版欄だけで解決済みとしない。DBごとのファイルアクセス境界を検証し、共有ルートへのアクセスを制限する。",
        "logs routeを認証・管理者認可の後ろへ移し、不要なら遮断する。下表の修正コミットを含む配布物を確認し、保存logの機微情報を調べる。"
      ]
    },
    "en": {
      "kicker": "11/05 REVIEW",
      "title": "Arc: DuckDB aliases and tenant boundaries",
      "lede": "The advisory reports cross-database reads by authenticated tokens through DuckDB I/O aliases within the shared storage root. Its prose describes an unresolved issue including 26.06.2, while the structured API names a fix-equivalent commit version; these claims conflict.",
      "points": [
        "Do not infer resolution from the API fix field alone. Verify file access boundaries per database and restrict access to the shared root.",
        "Place the logs route behind authentication and administrator authorization or block it if unused. Verify artifacts contain the fix commit in the table and review sensitive data in stored logs."
      ]
    },
    "sources": [
      {
        "name": "GHSA-93cm-2v4m-c56c",
        "url": "https://github.com/advisories/GHSA-93cm-2v4m-c56c"
      },
      {
        "name": "GHSA-m3qr-fvp4-78xj",
        "url": "https://github.com/advisories/GHSA-m3qr-fvp4-78xj"
      }
    ],
    "reviewCutoff": "2026-11-05T07:08:00Z"
  },
  {
    "id": "motion-1105-kev",
    "stamp": "11.05 · 16:08 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "KEV",
        "PRECONDITIONS",
        "VENDOR FIX"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/05 REVIEW",
      "title": "KEV：WordPressとAppleの2件を追加",
      "lede": "11月3日追加のWordPress CVE-2026-119977はcore upgrade窓の未認証コード実行、11月4日追加のApple CVE-2024-27834は任意読書き能力を前提とするpointer authentication回避。KEV追加は今回発生した2事件という意味ではない。",
      "points": [
        "WordPressの更新窓と公開staging pathを優先確認し、公式対策に従う。Appleも対象OSの公式更新を確認する。KEVのdueDateはWordPressが11月6日、Appleが11月18日で、全組織共通の法的期限とはしない。"
      ]
    },
    "en": {
      "kicker": "11/05 REVIEW",
      "title": "KEV: 2 additions for WordPress and Apple",
      "lede": "WordPress CVE-2026-119977, added November 3, concerns unauthenticated code execution during the core-upgrade window. Apple CVE-2024-27834, added November 4, bypasses pointer authentication given arbitrary read/write capability. These are not 2 newly occurring incidents.",
      "points": [
        "Prioritize the WordPress upgrade window and publicly reachable staging paths and follow official mitigations. Check official updates for affected Apple operating systems. KEV dueDates are November 6 for WordPress and November 18 for Apple; these are not legal deadlines shared by every organization."
      ]
    },
    "sources": [
      {
        "name": "CISA KEV JSON",
        "url": "https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json"
      }
    ],
    "reviewCutoff": "2026-11-05T07:08:00Z"
  },
  {
    "id": "motion-1105-packages",
    "stamp": "11.05 · 16:08 JST",
    "visual": {
      "type": "reviewPackages"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/05 REVIEW",
      "title": "206勧告を、導入履歴と照合。",
      "lede": "悪意あるpackageの削除だけで、実行されたコードや漏えいした鍵は元に戻りません。",
      "points": [
        "npm：不正パッケージ194勧告",
        "pip：不正パッケージ10勧告",
        "rubygems：不正パッケージ2勧告",
        "隔離 → クリーンな環境で鍵を失効 → ログ調査・再構築"
      ]
    },
    "en": {
      "kicker": "11/05 REVIEW",
      "title": "Match 206 advisories to installation history.",
      "lede": "Deleting a malicious package does not undo executed code or revoke exposed secrets.",
      "points": [
        "npm: 194 malicious-package advisories",
        "pip: 10 malicious-package advisories",
        "rubygems: 2 malicious-package advisories",
        "Isolate → revoke secrets from a clean environment → investigate and rebuild"
      ]
    },
    "sources": [
      {
        "name": "GHSA-c9vc-x2gg-hw32",
        "url": "https://github.com/advisories/GHSA-c9vc-x2gg-hw32"
      },
      {
        "name": "GHSA-2f6v-p6wj-6gq4",
        "url": "https://github.com/advisories/GHSA-2f6v-p6wj-6gq4"
      },
      {
        "name": "GHSA-cv4q-gcjm-77v8",
        "url": "https://github.com/advisories/GHSA-cv4q-gcjm-77v8"
      }
    ],
    "reviewCutoff": "2026-11-05T07:08:00Z"
  }
]);
window.CONTENT.review = {cutoff:"2026-11-05T07:08:00Z",label:"2026-11-05 16:08 JST",report:"/update-20261105-1608"};
for (const lang of ['ja','en']) {
  const english=lang==='en', report=window.CONTENT.review.report+(english?'.en':'');
  window.CONTENT.scenes.find(s=>s.id==='intro')[lang].points[1]='<a href="'+report+'">11/05 16:08 '+(english?'latest report':'最新記事')+' →</a> · <a href="/?lang='+lang+'#81">'+(english?'6 new motion scenes':'追加6画面')+' →</a> · <a href="/timeline'+(english?'.en':'')+'">'+(english?'Read by date':'日付から読む')+' →</a>';
  window.CONTENT.ui[lang].coverSub=english?'86 dated scenes, including 6 new scenes through November 5, 16:08 JST. Historical scenes retain their original context.':'全86画面を日付順に。11/05 16:08 JSTまでの追加6画面。過去の場面は記載時点の記録です。';
}

/* November 7: source-attributed explanatory motion chapter. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1107-scope",
    "stamp": "11.07 · 13:36 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/07 REVIEW",
      "title": "登録・改訂と被害を分ける。",
      "lede": "11月5日16:08〜11月7日13:36 JSTの固定窓。",
      "points": [
        "NVD新規1,064件・改訂6,328件。新規は全件重複",
        "GHSA公開854件：reviewed 20・unreviewed 787・malware 47",
        "214論点：今回15群を追加。過去199群は文脈を保持"
      ]
    },
    "en": {
      "kicker": "11/07 REVIEW",
      "title": "Separate database changes from victim counts.",
      "lede": "Fixed November 5 16:08 to November 7 13:36 JST window.",
      "points": [
        "NVD: 1,064 published and 6,328 modified; all published records overlap",
        "GHSA: 854 published — 20 reviewed, 787 unreviewed, 47 malware",
        "214 topics: 15 added; 199 retain their earlier context"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-07-1336/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-07T04:36:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1107-kaniko",
    "stamp": "11.07 · 13:36 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "DOCKERFILE",
        "AZURE TOKEN",
        "LOOKALIKE HOST"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/07 REVIEW",
      "title": "kaniko：push前でもtokenが漏れる。",
      "lede": "信頼できないDockerfileと、利用可能なAzure identityが条件。",
      "points": [
        "RUN・push・ACR利用は不要。資格情報交換だけでは発行済みtokenを失効しない",
        "1.25.20以降からexecutor・warmer・helperを再ビルド",
        "Entra・Azureログ、identity権限と参照可能だった秘密を調査"
      ]
    },
    "en": {
      "kicker": "11/07 REVIEW",
      "title": "kaniko: tokens can leak before a push.",
      "lede": "Requires untrusted Dockerfiles and an available Azure identity.",
      "points": [
        "No RUN, push or ACR use required. Credential rotation does not revoke issued tokens",
        "Rebuild executor, warmer and helper from 1.25.20 or later",
        "Investigate Entra and Azure logs, identity roles and accessible secrets"
      ]
    },
    "sources": [
      {
        "name": "GHSA-5q7h-w9jf-cx97",
        "url": "https://github.com/advisories/GHSA-5q7h-w9jf-cx97"
      }
    ],
    "reviewCutoff": "2026-11-07T04:36:00Z"
  },
  {
    "id": "motion-1107-lxd",
    "stamp": "11.07 · 13:36 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "IMAGE / SNAPSHOT",
        "PROJECT CHECK",
        "HOST / VOLUME"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/07 REVIEW",
      "title": "LXD：取込・copy・guestの境界。",
      "lede": "11勧告を、snapshot・認可・image・backup・SSRFの5論点に整理。",
      "points": [
        "snapshot復元とimage取込の権限、copy元の閲覧権限を点検",
        "DevLXDの同一project内guest分離とproject間copyは別の問題",
        "Go pseudo-versionを配布版やIncusの版へ読み替えない"
      ]
    },
    "en": {
      "kicker": "11/07 REVIEW",
      "title": "LXD: import, copy and guest boundaries.",
      "lede": "11 advisories organized into 5 topics: snapshots, authorization, images, backups and SSRF.",
      "points": [
        "Review snapshot restore, image import and permission to view copy sources",
        "DevLXD guest isolation within a project differs from cross-project copying",
        "Do not convert Go pseudo-versions into distribution or Incus releases"
      ]
    },
    "sources": [
      {
        "name": "GHSA-47w9-6r3f-938g",
        "url": "https://github.com/advisories/GHSA-47w9-6r3f-938g"
      },
      {
        "name": "GHSA-7mr3-28h5-m5vx",
        "url": "https://github.com/advisories/GHSA-7mr3-28h5-m5vx"
      },
      {
        "name": "GHSA-qx75-2p3r-pwm5",
        "url": "https://github.com/advisories/GHSA-qx75-2p3r-pwm5"
      },
      {
        "name": "GHSA-hhf9-qw4v-72xp",
        "url": "https://github.com/advisories/GHSA-hhf9-qw4v-72xp"
      },
      {
        "name": "GHSA-pjff-c2wc-f6jm",
        "url": "https://github.com/advisories/GHSA-pjff-c2wc-f6jm"
      },
      {
        "name": "GHSA-vghh-5rfx-xhq8",
        "url": "https://github.com/advisories/GHSA-vghh-5rfx-xhq8"
      },
      {
        "name": "GHSA-jpf8-86f3-wp38",
        "url": "https://github.com/advisories/GHSA-jpf8-86f3-wp38"
      },
      {
        "name": "GHSA-9j25-mm2h-2f76",
        "url": "https://github.com/advisories/GHSA-9j25-mm2h-2f76"
      },
      {
        "name": "GHSA-j93m-3j9p-m5m8",
        "url": "https://github.com/advisories/GHSA-j93m-3j9p-m5m8"
      },
      {
        "name": "GHSA-fmc8-p6q7-75cc",
        "url": "https://github.com/advisories/GHSA-fmc8-p6q7-75cc"
      },
      {
        "name": "GHSA-3gq2-x4qg-p4g6",
        "url": "https://github.com/advisories/GHSA-3gq2-x4qg-p4g6"
      }
    ],
    "reviewCutoff": "2026-11-07T04:36:00Z"
  },
  {
    "id": "motion-1107-tools",
    "stamp": "11.07 · 13:36 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "PROMPT / SECRET",
        "TOOL RESOLUTION",
        "PROCESS / POD"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/07 REVIEW",
      "title": "promptとkubeconfigを、実行権限にしない。",
      "lede": "BanksのTool.import_pathとOSACのexec pluginは別経路。",
      "points": [
        "Banksは攻撃者が影響できるpromptとtool callが条件。2.4.3へ更新しallowlistを確認",
        "OSACは対象Secretの書込権限とremote/auto modeが条件。0.0.4の修正を配置で確認",
        "Jinja sandboxだけでは不十分。pod内の実行をhost rootと混同しない"
      ]
    },
    "en": {
      "kicker": "11/07 REVIEW",
      "title": "Do not turn prompts or kubeconfigs into execution authority.",
      "lede": "Banks Tool.import_path and OSAC exec plugins are separate paths.",
      "points": [
        "Banks requires attacker-influenced prompts and tool calls. Update to 2.4.3 and verify allowlists",
        "OSAC requires target Secret writes and remote/auto mode. Verify deployment of the 0.0.4 fix",
        "A Jinja sandbox alone is insufficient. Pod execution does not establish host root"
      ]
    },
    "sources": [
      {
        "name": "GHSA-64vx-6h2c-rjh7",
        "url": "https://github.com/advisories/GHSA-64vx-6h2c-rjh7"
      },
      {
        "name": "GHSA-5w5g-j6hw-6p8f",
        "url": "https://github.com/advisories/GHSA-5w5g-j6hw-6p8f"
      }
    ],
    "reviewCutoff": "2026-11-07T04:36:00Z"
  },
  {
    "id": "motion-1107-kev",
    "stamp": "11.07 · 13:36 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "VALID CREDENTIAL",
        "ALTERNATE AUTH",
        "SAML / MFA"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/07 REVIEW",
      "title": "SonicWall：有効な別認証の資格情報が条件。",
      "lede": "KEVは11月6日にCVE-2026-19868を追加。",
      "points": [
        "SonicOS SSLVPNの代替認証からSAML制御・MFAを回避し得るという記載",
        "公式PSIRTはJavaScript shellのみ。今回の取得から最低修正版は未確認",
        "KEVのdueDateは11月20日。全組織共通の法的期限ではない"
      ]
    },
    "en": {
      "kicker": "11/07 REVIEW",
      "title": "SonicWall: valid alternate credentials are required.",
      "lede": "KEV added CVE-2026-19868 on November 6.",
      "points": [
        "SonicOS SSLVPN alternate authentication may bypass SAML controls and MFA",
        "Official PSIRT retrieval was only a JavaScript shell; no minimum fix verified from that body",
        "KEV dueDate: November 20; not a legal deadline shared by every organization"
      ]
    },
    "sources": [
      {
        "name": "CISA KEV JSON",
        "url": "https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json"
      }
    ],
    "reviewCutoff": "2026-11-07T04:36:00Z"
  },
  {
    "id": "motion-1107-packages",
    "stamp": "11.07 · 13:36 JST",
    "visual": {
      "type": "reviewPackages"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/07 REVIEW",
      "title": "47勧告を、導入・実行履歴と照合。",
      "lede": "不正packageの削除と、漏れた鍵の失効を分ける。",
      "points": [
        "npm 39勧告・pip 8勧告。被害件数ではない",
        "lockfile・CI・起動履歴を確認し、該当環境を隔離",
        "クリーンな環境で鍵を失効・再発行し、ログ調査と再構築"
      ]
    },
    "en": {
      "kicker": "11/07 REVIEW",
      "title": "Match 47 advisories to installation and execution history.",
      "lede": "Package removal and revocation of exposed secrets are separate actions.",
      "points": [
        "39 npm and 8 pip advisories; these are not victim counts",
        "Review lockfiles, CI and execution history; isolate affected environments",
        "Revoke and reissue secrets from a clean environment, investigate and rebuild"
      ]
    },
    "sources": [
      {
        "name": "GHSA-q8jp-gq6p-hwpx",
        "url": "https://github.com/advisories/GHSA-q8jp-gq6p-hwpx"
      },
      {
        "name": "GHSA-mqqf-4p32-jgph",
        "url": "https://github.com/advisories/GHSA-mqqf-4p32-jgph"
      },
      {
        "name": "GHSA-6r42-frvg-f73q",
        "url": "https://github.com/advisories/GHSA-6r42-frvg-f73q"
      },
      {
        "name": "GHSA-j6x3-5wfw-v23f",
        "url": "https://github.com/advisories/GHSA-j6x3-5wfw-v23f"
      },
      {
        "name": "GHSA-96vr-mq8q-pxcc",
        "url": "https://github.com/advisories/GHSA-96vr-mq8q-pxcc"
      },
      {
        "name": "GHSA-rxx3-78r3-w9qw",
        "url": "https://github.com/advisories/GHSA-rxx3-78r3-w9qw"
      },
      {
        "name": "GHSA-3h2m-23f2-wjcx",
        "url": "https://github.com/advisories/GHSA-3h2m-23f2-wjcx"
      },
      {
        "name": "GHSA-chcp-mhw3-w5hq",
        "url": "https://github.com/advisories/GHSA-chcp-mhw3-w5hq"
      },
      {
        "name": "GHSA-xmwx-vmwg-j2pp",
        "url": "https://github.com/advisories/GHSA-xmwx-vmwg-j2pp"
      },
      {
        "name": "GHSA-3r7f-mx9r-h22h",
        "url": "https://github.com/advisories/GHSA-3r7f-mx9r-h22h"
      },
      {
        "name": "GHSA-pc8x-j8xp-chwx",
        "url": "https://github.com/advisories/GHSA-pc8x-j8xp-chwx"
      },
      {
        "name": "GHSA-w94v-q73c-48mf",
        "url": "https://github.com/advisories/GHSA-w94v-q73c-48mf"
      },
      {
        "name": "GHSA-8qcq-2278-9c4c",
        "url": "https://github.com/advisories/GHSA-8qcq-2278-9c4c"
      },
      {
        "name": "GHSA-v24v-jw84-cp3h",
        "url": "https://github.com/advisories/GHSA-v24v-jw84-cp3h"
      },
      {
        "name": "GHSA-8592-4qmq-q59w",
        "url": "https://github.com/advisories/GHSA-8592-4qmq-q59w"
      },
      {
        "name": "GHSA-h4v8-6rq8-9pg3",
        "url": "https://github.com/advisories/GHSA-h4v8-6rq8-9pg3"
      },
      {
        "name": "GHSA-79c7-wq2p-hx6p",
        "url": "https://github.com/advisories/GHSA-79c7-wq2p-hx6p"
      },
      {
        "name": "GHSA-fpx9-gqqh-c483",
        "url": "https://github.com/advisories/GHSA-fpx9-gqqh-c483"
      },
      {
        "name": "GHSA-qcjv-pgw5-h2f5",
        "url": "https://github.com/advisories/GHSA-qcjv-pgw5-h2f5"
      },
      {
        "name": "GHSA-h4xm-rc72-8jph",
        "url": "https://github.com/advisories/GHSA-h4xm-rc72-8jph"
      },
      {
        "name": "GHSA-pwrj-3qm6-97g6",
        "url": "https://github.com/advisories/GHSA-pwrj-3qm6-97g6"
      },
      {
        "name": "GHSA-ch75-7hv2-w5hw",
        "url": "https://github.com/advisories/GHSA-ch75-7hv2-w5hw"
      },
      {
        "name": "GHSA-f64g-9rx5-4jxf",
        "url": "https://github.com/advisories/GHSA-f64g-9rx5-4jxf"
      },
      {
        "name": "GHSA-jxh5-v495-r962",
        "url": "https://github.com/advisories/GHSA-jxh5-v495-r962"
      },
      {
        "name": "GHSA-g42p-gwv6-w549",
        "url": "https://github.com/advisories/GHSA-g42p-gwv6-w549"
      },
      {
        "name": "GHSA-9fv3-7f93-gcqh",
        "url": "https://github.com/advisories/GHSA-9fv3-7f93-gcqh"
      },
      {
        "name": "GHSA-9j99-fw58-88hg",
        "url": "https://github.com/advisories/GHSA-9j99-fw58-88hg"
      },
      {
        "name": "GHSA-h8q9-4jrq-9vfq",
        "url": "https://github.com/advisories/GHSA-h8q9-4jrq-9vfq"
      },
      {
        "name": "GHSA-gv3w-r6c7-9p4m",
        "url": "https://github.com/advisories/GHSA-gv3w-r6c7-9p4m"
      },
      {
        "name": "GHSA-wmf5-rghr-gxcf",
        "url": "https://github.com/advisories/GHSA-wmf5-rghr-gxcf"
      },
      {
        "name": "GHSA-2g7c-j9mq-h3xp",
        "url": "https://github.com/advisories/GHSA-2g7c-j9mq-h3xp"
      },
      {
        "name": "GHSA-w25j-c6g4-mhwq",
        "url": "https://github.com/advisories/GHSA-w25j-c6g4-mhwq"
      },
      {
        "name": "GHSA-w2fv-53fr-6qwg",
        "url": "https://github.com/advisories/GHSA-w2fv-53fr-6qwg"
      },
      {
        "name": "GHSA-3x5r-f82m-84w9",
        "url": "https://github.com/advisories/GHSA-3x5r-f82m-84w9"
      },
      {
        "name": "GHSA-28wv-5h54-vmjx",
        "url": "https://github.com/advisories/GHSA-28wv-5h54-vmjx"
      },
      {
        "name": "GHSA-fwf6-6x3c-6g3h",
        "url": "https://github.com/advisories/GHSA-fwf6-6x3c-6g3h"
      },
      {
        "name": "GHSA-jfvg-hq3f-9865",
        "url": "https://github.com/advisories/GHSA-jfvg-hq3f-9865"
      },
      {
        "name": "GHSA-fq5g-5qrm-crjh",
        "url": "https://github.com/advisories/GHSA-fq5g-5qrm-crjh"
      },
      {
        "name": "GHSA-w7xp-2vj9-g24m",
        "url": "https://github.com/advisories/GHSA-w7xp-2vj9-g24m"
      },
      {
        "name": "GHSA-r2x4-9cgv-hpxj",
        "url": "https://github.com/advisories/GHSA-r2x4-9cgv-hpxj"
      },
      {
        "name": "GHSA-xmqc-r2gw-32q8",
        "url": "https://github.com/advisories/GHSA-xmqc-r2gw-32q8"
      },
      {
        "name": "GHSA-ppff-fr7x-wg5c",
        "url": "https://github.com/advisories/GHSA-ppff-fr7x-wg5c"
      },
      {
        "name": "GHSA-4jvw-4gcg-35jg",
        "url": "https://github.com/advisories/GHSA-4jvw-4gcg-35jg"
      },
      {
        "name": "GHSA-v3cx-96jw-mv99",
        "url": "https://github.com/advisories/GHSA-v3cx-96jw-mv99"
      },
      {
        "name": "GHSA-w2mh-fxh2-j425",
        "url": "https://github.com/advisories/GHSA-w2mh-fxh2-j425"
      },
      {
        "name": "GHSA-v98v-h2h9-7j3h",
        "url": "https://github.com/advisories/GHSA-v98v-h2h9-7j3h"
      },
      {
        "name": "GHSA-jcpx-v43r-522m",
        "url": "https://github.com/advisories/GHSA-jcpx-v43r-522m"
      }
    ],
    "reviewCutoff": "2026-11-07T04:36:00Z"
  }
]);
window.CONTENT.review = {"cutoff": "2026-11-07T04:36:00Z", "label": "2026-11-07 13:36 JST", "report": "/update-20261107-1336"};
for (const lang of ['ja', 'en']) {
  const en = lang === 'en';
  window.CONTENT.scenes.find(s => s.id === 'intro')[lang].points[1] =
    '<a href="' + window.CONTENT.review.report + (en ? '.en' : '') + '">11/07 13:36 ' + (en ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#87">' + (en ? '6 new motion scenes' : '追加6画面') + ' →</a> · <a href="/timeline' + (en ? '.en' : '') + '">' + (en ? 'Read by date' : '日付から読む') + ' →</a>';
  window.CONTENT.ui[lang].coverSub = en
    ? '92 dated scenes, including 6 new scenes through November 7, 13:36 JST. Historical scenes retain their original context.'
    : '全92画面を日付順に。11/07 13:36 JSTまでの追加6画面。過去の場面は記載時点の記録です。';
}

/* November 8: source-attributed explanatory motion chapter. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1108-scope",
    "stamp": "11.08 · 11:13 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/08 REVIEW",
      "title": "DB登録日と公表日を分ける。",
      "lede": "11月7日13:36〜11月8日11:13 JSTの固定窓。",
      "points": [
        "NVD新規440件・改訂1,018件。新規は全件重複",
        "GHSA公開457件：reviewed 0・unreviewed 448・malware 9",
        "222論点：今回8群を追加。KEV追加0件。事件数ではない"
      ]
    },
    "en": {
      "kicker": "11/08 REVIEW",
      "title": "Separate registration from disclosure.",
      "lede": "Fixed November 7 13:36 to November 8 11:13 JST window.",
      "points": [
        "NVD: 440 published, 1,018 modified; all published records overlap",
        "GHSA: 457 published — 0 reviewed, 448 unreviewed, 9 malware",
        "222 topics: 8 added; 0 KEV additions. These are not incident counts"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-08-1113/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-08T02:13:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1108-apic",
    "stamp": "11.08 · 11:13 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "DIRECTORY / INPUT",
        "TOKEN / EXECUTION",
        "TENANT / HOST"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/08 REVIEW",
      "title": "API Connect：認証と実行を点検。",
      "lede": "IBM初回公表は11月5日。今回のNVD登録とは別。",
      "points": [
        "対象系列を10.0.8.13／12.1.1.3へ更新",
        "固定資格情報、他利用者token、未認証実行は別のCVE",
        "公開範囲・token発行・管理操作と不審processを調査"
      ]
    },
    "en": {
      "kicker": "11/08 REVIEW",
      "title": "API Connect: inspect authentication and execution.",
      "lede": "IBM initially published on November 5, before this NVD registration.",
      "points": [
        "Update the applicable line to 10.0.8.13 / 12.1.1.3",
        "Hard-coded credentials, other-user tokens and execution are distinct CVEs",
        "Review exposure, token issuance, administrative actions and processes"
      ]
    },
    "sources": [
      {
        "name": "IBM API Connect V12 bulletin",
        "url": "https://www.ibm.com/support/pages/node/7295635"
      },
      {
        "name": "IBM API Connect V10 bulletin",
        "url": "https://www.ibm.com/support/pages/node/7295637"
      }
    ],
    "reviewCutoff": "2026-11-08T02:13:00Z"
  },
  {
    "id": "motion-1108-keycloak",
    "stamp": "11.08 · 11:13 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "MANAGE CLIENTS",
        "POLICY IMPORT",
        "SERVER PROCESS"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/08 REVIEW",
      "title": "Keycloak：委任された管理権限が条件。",
      "lede": "client作成・import後のpolicy評価でJavaScriptが実行。",
      "points": [
        "未認証の一般的RCEとは説明しない",
        "Red HatはImportant・CVSS 9.1。取得JSONに修正版なし",
        "client管理権限とpolicy変更履歴を確認し、公式修正を追跡"
      ]
    },
    "en": {
      "kicker": "11/08 REVIEW",
      "title": "Keycloak: delegated management roles are required.",
      "lede": "Policy evaluation executes JavaScript after client creation or import.",
      "points": [
        "This is not a general unauthenticated RCE",
        "Red Hat: Important and CVSS 9.1; no fixed release in retrieved JSON",
        "Review client-management permissions and policy changes; track official fixes"
      ]
    },
    "sources": [
      {
        "name": "Red Hat CVE JSON",
        "url": "https://access.redhat.com/hydra/rest/securitydata/cve/CVE-2026-120984.json"
      }
    ],
    "reviewCutoff": "2026-11-08T02:13:00Z"
  },
  {
    "id": "motion-1108-fiber",
    "stamp": "11.08 · 11:13 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "ERROR PAGE ON",
        "SETTINGS RACE",
        "GENERATED PHP"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/08 REVIEW",
      "title": "Fiber Admin：設定と競合を省略しない。",
      "lede": "未認証でも、error page有効化と設定保存との競合が必要。",
      "points": [
        "4.0.1未満が対象。WPScanは4.0.1を修正版と記載",
        "request headerが生成PHPへ書かれる経路",
        "更新後も生成fileと設定保存・アクセス履歴を調査"
      ]
    },
    "en": {
      "kicker": "11/08 REVIEW",
      "title": "Fiber Admin: configuration and a race matter.",
      "lede": "No login is needed, but an enabled error page and a settings-save race are required.",
      "points": [
        "Affected before 4.0.1; WPScan lists 4.0.1 as fixed",
        "Request headers reach generated PHP files",
        "After updating, inspect files, settings-save times and access history"
      ]
    },
    "sources": [
      {
        "name": "WPScan / CNA",
        "url": "https://wpscan.com/vulnerability/42b9773d-9c69-4435-be20-ae86f52b4608/"
      }
    ],
    "reviewCutoff": "2026-11-08T02:13:00Z"
  },
  {
    "id": "motion-1108-wordpress",
    "stamp": "11.08 · 11:13 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "RESET / CHECKOUT",
        "MISSING CHECK",
        "ACCOUNT / ROLE"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/08 REVIEW",
      "title": "resetとcheckoutの認可を分ける。",
      "lede": "LatePointとRegistration Formは異なる経路。",
      "points": [
        "LatePoint 5.7.6以前：reset値とSQL条件の混同",
        "Registration Form 1.1.4以前：checkoutのrole allowlist欠落",
        "Wordfenceは空本文。提供修正版を推測せず、公式案内と稼働版を確認"
      ]
    },
    "en": {
      "kicker": "11/08 REVIEW",
      "title": "Separate reset and checkout authorization.",
      "lede": "LatePoint and Registration Form follow different paths.",
      "points": [
        "LatePoint through 5.7.6: reset values become SQL conditions",
        "Registration Form through 1.1.4: missing checkout role allowlist",
        "Wordfence bodies were empty. Verify official fixes and running builds without guessing"
      ]
    },
    "sources": [
      {
        "name": "NVD saved CNA records",
        "url": "https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=2026-11-07T04%3A36%3A00.000&pubEndDate=2026-11-08T02%3A13%3A00.000&resultsPerPage=2000&startIndex=0"
      }
    ],
    "reviewCutoff": "2026-11-08T02:13:00Z"
  },
  {
    "id": "motion-1108-packages",
    "stamp": "11.08 · 11:13 JST",
    "visual": {
      "type": "reviewPackages"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/08 REVIEW",
      "title": "9勧告を、導入・実行履歴へ照合。",
      "lede": "npm 1勧告・pip 8勧告。修正版は未記載。",
      "points": [
        "package名と対象版をlockfile・CI履歴で確認",
        "隔離、クリーンな環境で鍵の失効・再発行",
        "削除、侵害調査、再構築を別々に確認"
      ]
    },
    "en": {
      "kicker": "11/08 REVIEW",
      "title": "Match 9 advisories to installation and execution history.",
      "lede": "1 npm and 8 pip advisories; fixed releases are unspecified.",
      "points": [
        "Match package names and affected ranges to lockfiles and CI history",
        "Isolate, then revoke and reissue secrets from a clean environment",
        "Verify removal, investigation and rebuilding separately"
      ]
    },
    "sources": [
      {
        "name": "GHSA-xf64-9h92-4jxq",
        "url": "https://github.com/advisories/GHSA-xf64-9h92-4jxq"
      },
      {
        "name": "GHSA-3qwc-2vj2-6vc8",
        "url": "https://github.com/advisories/GHSA-3qwc-2vj2-6vc8"
      },
      {
        "name": "GHSA-c8hx-79hf-pwfm",
        "url": "https://github.com/advisories/GHSA-c8hx-79hf-pwfm"
      },
      {
        "name": "GHSA-h276-9v4j-fwr7",
        "url": "https://github.com/advisories/GHSA-h276-9v4j-fwr7"
      },
      {
        "name": "GHSA-43g4-m7g8-p53p",
        "url": "https://github.com/advisories/GHSA-43g4-m7g8-p53p"
      },
      {
        "name": "GHSA-4h5h-42vv-83c5",
        "url": "https://github.com/advisories/GHSA-4h5h-42vv-83c5"
      },
      {
        "name": "GHSA-5h9m-426q-pqq2",
        "url": "https://github.com/advisories/GHSA-5h9m-426q-pqq2"
      },
      {
        "name": "GHSA-x5mc-3hph-2r64",
        "url": "https://github.com/advisories/GHSA-x5mc-3hph-2r64"
      },
      {
        "name": "GHSA-hgx4-jxgh-hjpf",
        "url": "https://github.com/advisories/GHSA-hgx4-jxgh-hjpf"
      }
    ],
    "reviewCutoff": "2026-11-08T02:13:00Z"
  }
]);
window.CONTENT.review = {"cutoff": "2026-11-08T02:13:00Z", "label": "2026-11-08 11:13 JST", "report": "/update-20261108-1113"};
for (const lang of ['ja', 'en']) {
  const en = lang === 'en';
  window.CONTENT.scenes.find(s => s.id === 'intro')[lang].points[1] =
    '<a href="' + window.CONTENT.review.report + (en ? '.en' : '') + '">11/08 11:13 ' + (en ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#93">' + (en ? '6 new motion scenes' : '追加6画面') + ' →</a> · <a href="/timeline' + (en ? '.en' : '') + '">' + (en ? 'Read by date' : '日付から読む') + ' →</a>';
  window.CONTENT.ui[lang].coverSub = en
    ? '98 dated scenes, including 6 new scenes through November 8, 11:13 JST. Historical scenes retain their original context.'
    : '全98画面を日付順に。11/08 11:13 JSTまでの追加6画面。過去の場面は記載時点の記録です。';
}

/* November 9: source-attributed explanatory motion chapter. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1109-scope",
    "stamp": "11.09 · 00:53 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 REVIEW",
      "title": "NVD登録日と段階的修正版を分ける。",
      "lede": "11月8日11:13〜11月9日00:53 JSTの固定窓。",
      "points": [
        "NVD新規226件・改訂304件。新規は全件重複",
        "GHSA公開242件：reviewed 0・unreviewed 226・malware 16",
        "231論点：今回9群を追加。KEV追加0件。事件数ではない"
      ]
    },
    "en": {
      "kicker": "11/09 REVIEW",
      "title": "Separate NVD registration from staged fixes.",
      "lede": "Fixed November 8 11:13 to November 9 00:53 JST window.",
      "points": [
        "NVD: 226 published, 304 modified; all published records overlap",
        "GHSA: 242 published — 0 reviewed, 226 unreviewed, 16 malware",
        "231 topics: 9 added; 0 KEV additions. These are not incident counts"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-09-0053/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-08T15:53:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1109-openam",
    "stamp": "11.09 · 00:53 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "ID-FF FORWARD",
        "WEBSOCKET TOKEN",
        "ADMIN SESSION"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 REVIEW",
      "title": "OpenAM：WebSocket露出とSAML・自己登録。",
      "lede": "GitHub初回公表は10月22日。16.1.4が修正版。",
      "points": [
        "14.0.0〜16.1.3で内部転送から通知WebSocketのlive token露出",
        "WantAssertionsSigned無効時の未署名SAMLと自己登録の属性設定",
        "16.1.4更新と既存session・不正accountの失効・監査を分離"
      ]
    },
    "en": {
      "kicker": "11/09 REVIEW",
      "title": "OpenAM: WebSocket tokens, SAML and registration.",
      "lede": "GitHub advisories published October 22; fixed in 16.1.4.",
      "points": [
        "14.0.0–16.1.3 exposes live tokens on the notification WebSocket",
        "Unsigned SAML assertions when disabled and self-registration attributes",
        "Separate updating to 16.1.4 from revoking sessions and auditing accounts"
      ]
    },
    "sources": [
      {
        "name": "OpenAM GHSA-5c3q-hp86-xjr8",
        "url": "https://github.com/OpenIdentityPlatform/OpenAM/security/advisories/GHSA-5c3q-hp86-xjr8"
      },
      {
        "name": "OpenAM GHSA-3j2f-qhrc-rjfj",
        "url": "https://github.com/OpenIdentityPlatform/OpenAM/security/advisories/GHSA-3j2f-qhrc-rjfj"
      },
      {
        "name": "OpenAM GHSA-jv8f-m88g-h6mm",
        "url": "https://github.com/OpenIdentityPlatform/OpenAM/security/advisories/GHSA-jv8f-m88g-h6mm"
      }
    ],
    "reviewCutoff": "2026-11-08T15:53:00Z"
  },
  {
    "id": "motion-1109-openemr",
    "stamp": "11.09 · 00:53 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "8.3.0 FIXES",
        "8.4.0 FIXES",
        "CLINICAL DATA"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 REVIEW",
      "title": "OpenEMR：8.3.0と8.4.0の修正境界。",
      "lede": "8.3.0への更新だけでは8.4.0修正分は残る。",
      "points": [
        "Fee Sheet SQLiとdisposeDocument任意file操作は8.3.0で修正",
        "OneTimeAuth token再利用とESign LFI連鎖RCEは8.4.0で修正",
        "8.4.0以降を確認し、fax/sms・ESign設定とportal履歴を調査"
      ]
    },
    "en": {
      "kicker": "11/09 REVIEW",
      "title": "OpenEMR: 8.3.0 vs. 8.4.0 fix boundaries.",
      "lede": "Updating only to 8.3.0 leaves 8.4.0 issues unpatched.",
      "points": [
        "Fee Sheet SQLi and disposeDocument file access are fixed in 8.3.0",
        "OneTimeAuth token replay and ESign LFI RCE are fixed in 8.4.0",
        "Verify 8.4.0+ and inspect fax/sms, ESign and portal token logs"
      ]
    },
    "sources": [
      {
        "name": "OpenEMR GHSA-cg8c-2v5q-29g7",
        "url": "https://github.com/openemr/openemr/security/advisories/GHSA-cg8c-2v5q-29g7"
      },
      {
        "name": "OpenEMR GHSA-xg3m-9pfq-c8r6",
        "url": "https://github.com/openemr/openemr/security/advisories/GHSA-xg3m-9pfq-c8r6"
      },
      {
        "name": "OpenEMR GHSA-p4v7-crwp-qq7q",
        "url": "https://github.com/openemr/openemr/security/advisories/GHSA-p4v7-crwp-qq7q"
      }
    ],
    "reviewCutoff": "2026-11-08T15:53:00Z"
  },
  {
    "id": "motion-1109-kyverno",
    "stamp": "11.09 · 00:53 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "TENANT POLICY",
        "CLAMP / GENERATE",
        "CLUSTER ADMIN"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 REVIEW",
      "title": "KyvernoとCraft CMS：委任権限と公開範囲。",
      "lede": "namespace内のPolicy権限やGraphQL公開条件を確認。",
      "points": [
        "Kyverno 1.19.2未満：apiCallと変数化generateでnamespace越境",
        "Craft CMS 5.11.2未満：GraphQL越境参照とcontrol panel署名オラクル",
        "委任Policy・RoleBinding履歴とGraphQL schema・要求ログを監査"
      ]
    },
    "en": {
      "kicker": "11/09 REVIEW",
      "title": "Kyverno and Craft CMS: delegated roles and scopes.",
      "lede": "Check namespaced Policy rights and GraphQL exposure.",
      "points": [
        "Kyverno before 1.19.2: cross-namespace apiCall and variable generate",
        "Craft CMS before 5.11.2: out-of-scope GraphQL reads and signing oracle",
        "Audit delegated Policies, RoleBindings, GraphQL schemas and logs"
      ]
    },
    "sources": [
      {
        "name": "Kyverno GHSA-39w8-hv5g-f73w",
        "url": "https://github.com/kyverno/kyverno/security/advisories/GHSA-39w8-hv5g-f73w"
      },
      {
        "name": "Kyverno GHSA-vjfx-fp68-rh4v",
        "url": "https://github.com/kyverno/kyverno/security/advisories/GHSA-vjfx-fp68-rh4v"
      },
      {
        "name": "Craft CMS GHSA-xpg7-m6gm-4xfh",
        "url": "https://github.com/craftcms/cms/security/advisories/GHSA-xpg7-m6gm-4xfh"
      },
      {
        "name": "Craft CMS GHSA-qj3q-j7r4-428p",
        "url": "https://github.com/craftcms/cms/security/advisories/GHSA-qj3q-j7r4-428p"
      }
    ],
    "reviewCutoff": "2026-11-08T15:53:00Z"
  },
  {
    "id": "motion-1109-imgproxy-hickory",
    "stamp": "11.09 · 00:53 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "PARTIAL / LEGACY",
        "4.0.17 / 0.26.2",
        "VERIFIED BUILD"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 REVIEW",
      "title": "imgproxyとHickory DNS：部分修正と未提供。",
      "lede": "imgproxy 4.0.16と旧hickory-protoの留保を明示。",
      "points": [
        "imgproxy：4.0.16修正後もBMP再構築の境界外書込が4.0.17まで残る",
        "Hickory DNS：hickory-netは0.26.2で修正、旧hickory-protoは修正版なし",
        "4.0.17以降およびhickory-net 0.26.2以降への移行を確認"
      ]
    },
    "en": {
      "kicker": "11/09 REVIEW",
      "title": "imgproxy and Hickory DNS: staged and unprovided fixes.",
      "lede": "Note imgproxy 4.0.16 limits and unpatched legacy hickory-proto.",
      "points": [
        "imgproxy: BMP header out-of-bounds write remains until 4.0.17",
        "Hickory DNS: hickory-net fixed in 0.26.2; legacy hickory-proto has None",
        "Verify imgproxy 4.0.17+ and migration to hickory-net 0.26.2+"
      ]
    },
    "sources": [
      {
        "name": "imgproxy GHSA-hff9-5pqw-6w9f",
        "url": "https://github.com/imgproxy/imgproxy/security/advisories/GHSA-hff9-5pqw-6w9f"
      },
      {
        "name": "imgproxy GHSA-494m-4556-wf5p",
        "url": "https://github.com/imgproxy/imgproxy/security/advisories/GHSA-494m-4556-wf5p"
      },
      {
        "name": "Hickory DNS GHSA-2vgh-3wfw-qj7c",
        "url": "https://github.com/hickory-dns/hickory-dns/security/advisories/GHSA-2vgh-3wfw-qj7c"
      }
    ],
    "reviewCutoff": "2026-11-08T15:53:00Z"
  },
  {
    "id": "motion-1109-packages",
    "stamp": "11.09 · 00:53 JST",
    "visual": {
      "type": "BeforeAfter",
      "left": {
        "title": "ADVISORY",
        "lines": [
          "1 npm / 4 rubygems / 11 pip",
          "affected ranges",
          "no safe version"
        ]
      },
      "right": {
        "title": "RESPONSE",
        "lines": [
          "lockfile check",
          "secret rotation",
          "clean rebuild"
        ]
      }
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 REVIEW",
      "title": "16勧告を、導入・実行履歴へ照合。",
      "lede": "npm 1・rubygems 4・pip 11勧告。修正版は未記載。",
      "points": [
        "package名と対象版をlockfile・Gemfile.lock・CI履歴で確認",
        "隔離、クリーンな環境で鍵の失効・再発行",
        "削除、侵害調査、再構築を別々に確認"
      ]
    },
    "en": {
      "kicker": "11/09 REVIEW",
      "title": "Match 16 advisories to installation and execution history.",
      "lede": "1 npm, 4 rubygems and 11 pip advisories; fixed releases are unspecified.",
      "points": [
        "Match package names and affected ranges to lockfiles and CI history",
        "Isolate, then revoke and reissue secrets from a clean environment",
        "Verify removal, investigation and rebuilding separately"
      ]
    },
    "sources": [
      {
        "name": "GHSA-r6cf-96rv-f56v",
        "url": "https://github.com/advisories/GHSA-r6cf-96rv-f56v"
      },
      {
        "name": "GHSA-cjv6-h9qm-8rh2",
        "url": "https://github.com/advisories/GHSA-cjv6-h9qm-8rh2"
      },
      {
        "name": "GHSA-c9jc-238p-3h46",
        "url": "https://github.com/advisories/GHSA-c9jc-238p-3h46"
      }
    ],
    "reviewCutoff": "2026-11-08T15:53:00Z"
  }
]);
window.CONTENT.review = {"cutoff": "2026-11-08T15:53:00Z", "label": "2026-11-09 00:53 JST", "report": "/update-20261109-0053"};
for (const lang of ['ja', 'en']) {
  const en = lang === 'en';
  window.CONTENT.scenes.find(s => s.id === 'intro')[lang].points[1] =
    '<a href="' + window.CONTENT.review.report + (en ? '.en' : '') + '">11/09 00:53 ' + (en ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#99">' + (en ? '6 new motion scenes' : '追加6画面') + ' →</a> · <a href="/timeline' + (en ? '.en' : '') + '">' + (en ? 'Read by date' : '日付から読む') + ' →</a>';
  window.CONTENT.ui[lang].coverSub = en
    ? '104 dated scenes, including 6 new scenes through November 9, 00:53 JST. Historical scenes retain their original context.'
    : '全104画面を日付順に。11/09 00:53 JSTまでの追加6画面。過去の場面は記載時点の記録です。';
}

/* November 9 09:00 JST: source-attributed explanatory motion chapter. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1109-0900-scope",
    "stamp": "11.09 · 09:00 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "IF001境界と表記不整合を原資料で照合。",
      "lede": "11月9日00:53〜11月9日09:00 JSTの固定窓。",
      "points": [
        "NVD新規94件・改訂265件。新規は全94件が改訂と重複",
        "GHSA公開89件：reviewed 0・unreviewed 89・malware 0",
        "237論点：今回6群を追加。KEV追加0件。事件数ではない"
      ]
    },
    "en": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "Check IF001 boundaries and table discrepancies.",
      "lede": "Fixed November 9 00:53 to November 9 09:00 JST window.",
      "points": [
        "NVD: 94 published, 265 modified; all 94 published records overlap",
        "GHSA: 89 published — 0 reviewed, 89 unreviewed, 0 malware",
        "237 topics: 6 added; 0 KEV additions. These are not incident counts"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-09-0900/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-09T00:00:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1109-0900-concert",
    "stamp": "11.09 · 09:00 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "CONCERT 3.1.0",
        "DATASTAGE PATCH 8",
        "HOST / FILE AUDIT"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "IBM Concert・DataStage：コマンド実行と経路横断。",
      "lede": "IBM初回公表は10月29日と10月27日。認証条件を区別。",
      "points": [
        "Concert 1.0〜3.0.1.1：CVE-2026-6715・CVE-2026-15266でOSコマンド実行",
        "DataStage 5.4.0.0：CVE-2026-107331等の経路横断・SSRF・ファイル操作",
        "Concert 3.1.0とDataStage 5.4 patch 8を確認し実行・改変履歴を監査"
      ]
    },
    "en": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "IBM Concert and DataStage: command execution and traversal.",
      "lede": "Bulletins published October 29 and October 27; separate auth conditions.",
      "points": [
        "Concert 1.0–3.0.1.1: OS command execution in CVE-2026-6715 and CVE-2026-15266",
        "DataStage 5.4.0.0: path traversal, SSRF and file access in CVE-2026-107331",
        "Verify Concert 3.1.0 and DataStage 5.4 patch 8; audit host and file logs"
      ]
    },
    "sources": [
      {
        "name": "IBM Concert bulletin",
        "url": "https://www.ibm.com/support/pages/node/7294607"
      },
      {
        "name": "IBM DataStage bulletin",
        "url": "https://www.ibm.com/support/pages/node/7294270"
      }
    ],
    "reviewCutoff": "2026-11-09T00:00:00Z"
  },
  {
    "id": "motion-1109-0900-process-mining",
    "stamp": "11.09 · 09:00 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "2.2.1 AFFECTED",
        "2.2.1 IF001 FIX",
        "ON-PREM CASE"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "IBM Process Mining：2.2.1と2.2.1 IF001の境界。",
      "lede": "2.2.1は影響版。On-PremはSupport case経由でIF001配信。",
      "points": [
        "2.0.0〜2.2.1で情報取得（CVE-2026-114464）やファイルupload等4件",
        "修正版は2.2.1 IF001であり、2.2.1単体を修正済みと扱わない",
        "OCP版とOn-Prem版（Support case申請）の適用手順・upload履歴を確認"
      ]
    },
    "en": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "IBM Process Mining: 2.2.1 vs. 2.2.1 IF001 boundary.",
      "lede": "2.2.1 is affected; On-Prem requires a Support case for IF001.",
      "points": [
        "2.0.0–2.2.1 covers info disclosure (CVE-2026-114464) and file upload flaws",
        "The fix is 2.2.1 IF001; do not treat base 2.2.1 as patched",
        "Check OCP vs. On-Prem Support case delivery and file upload logs"
      ]
    },
    "sources": [
      {
        "name": "IBM Process Mining bulletin",
        "url": "https://www.ibm.com/support/pages/node/7294875"
      }
    ],
    "reviewCutoff": "2026-11-09T00:00:00Z"
  },
  {
    "id": "motion-1109-0900-qiskit",
    "stamp": "11.09 · 09:00 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "QPY / C API",
        "v2.6.2 TABLE CONFLICT",
        "SYMPY PATCH CHECK"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "Qiskit SDK：QPY逆直列化とv2.6.2表記の不整合。",
      "lede": "CVE-2026-116499は影響版と修正版の双方にv2.6.2を記載。",
      "points": [
        "CVE-2026-116501・CVE-2026-116500はv2.4.0〜v2.6.1対象、v2.6.2修正",
        "CVE-2026-116499（QPY v13未満のコード実行）はv1.4.2〜v2.6.2対象と表記矛盾",
        "SymPy非使用化パッチの実適用を確認し、未信頼QPYをloadしない"
      ]
    },
    "en": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "Qiskit SDK: QPY deserialization and v2.6.2 table conflict.",
      "lede": "CVE-2026-116499 lists v2.6.2 as both affected and fixed.",
      "points": [
        "CVE-2026-116501 and CVE-2026-116500 affect v2.4.0–v2.6.1, fixed in v2.6.2",
        "CVE-2026-116499 (QPY <13 RCE) lists v1.4.2–v2.6.2 affected alongside v2.6.2 fix",
        "Verify the SymPy-removal patch state and reject untrusted QPY payloads"
      ]
    },
    "sources": [
      {
        "name": "IBM Qiskit CVE-2026-116499",
        "url": "https://www.ibm.com/support/pages/node/7295238"
      },
      {
        "name": "IBM Qiskit CVE-2026-116501",
        "url": "https://www.ibm.com/support/pages/node/7295237"
      },
      {
        "name": "IBM Qiskit CVE-2026-116500",
        "url": "https://www.ibm.com/support/pages/node/7295235"
      }
    ],
    "reviewCutoff": "2026-11-09T00:00:00Z"
  },
  {
    "id": "motion-1109-0900-verify-webmethods",
    "stamp": "11.09 · 09:00 JST",
    "visual": {
      "type": "chain",
      "nodes": [
        "SESSION / GET AUTH",
        "2FA BACKUP CODE",
        "FIX + LOG AUDIT"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "Verify Directory・webMethods：セッションと2FA境界。",
      "lede": "修正版適用とGETログ・既存セッションの失効を分ける。",
      "points": [
        "Verify Directory：session固定化とGET認証露出をv10.0.4.4／v11.0.1.2で修正",
        "webMethods 12.1：2FAとbackup code検証回避をIS_12.1_Core_Fix1で修正",
        "ログ・履歴に残るGET認証情報や2FA通過セッションを監査・失効"
      ]
    },
    "en": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "Verify Directory and webMethods: session and 2FA checks.",
      "lede": "Separate patching from revoking GET-logged credentials and sessions.",
      "points": [
        "Verify Directory: session fixation and GET auth fixed in v10.0.4.4 / v11.0.1.2",
        "webMethods 12.1: 2FA and backup-code bypass fixed in IS_12.1_Core_Fix1",
        "Audit and revoke credentials in GET logs and active 2FA sessions"
      ]
    },
    "sources": [
      {
        "name": "IBM Verify Directory bulletin",
        "url": "https://www.ibm.com/support/pages/node/7293828"
      },
      {
        "name": "IBM webMethods CVE-2026-117545",
        "url": "https://www.ibm.com/support/pages/node/7295298"
      },
      {
        "name": "IBM webMethods CVE-2026-118904",
        "url": "https://www.ibm.com/support/pages/node/7295306"
      }
    ],
    "reviewCutoff": "2026-11-09T00:00:00Z"
  },
  {
    "id": "motion-1109-0900-mcp-wp",
    "stamp": "11.09 · 09:00 JST",
    "visual": {
      "type": "BeforeAfter",
      "left": {
        "title": "EXPOSURE",
        "lines": [
          "Bob Shell 1.0.4–2.0.1 MCP",
          "Langflow 1.0.0–1.12.2 files",
          "WP plugins <= 1.3.0"
        ]
      },
      "right": {
        "title": "VERIFIED ACTION",
        "lines": [
          "Bob 2.0.2 / Langflow 1.12.3",
          "Melapress 1.4.0 / AE 1.3.1",
          "audit roles & secrets"
        ]
      }
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "MCP部分的緩和・Langflow隔離・WP重複CVE。",
      "lede": "Bob Shellの注意喚起は部分的。WP pluginは重複CVEに注意。",
      "points": [
        "Bob Shell 2.0.2とLangflow OSS 1.12.3へ更新し秘密情報露出を点検",
        "Melapress Role Editor 1.4.0とAnyWhere Elementor 1.3.1へ更新",
        "CVE-2026-114189とCVE-2026-103914の重複を二重計上せず権限を監査"
      ]
    },
    "en": {
      "kicker": "11/09 09:00 REVIEW",
      "title": "Partial MCP mitigation, Langflow isolation and WP CVEs.",
      "lede": "Bob Shell precautions are partial; note colliding WP plugin CVEs.",
      "points": [
        "Update to Bob Shell 2.0.2 and Langflow OSS 1.12.3; check exposed secrets",
        "Update Melapress Role Editor to 1.4.0 and AnyWhere Elementor to 1.3.1",
        "Do not double-count colliding CVE-2026-114189 / CVE-2026-103914; audit roles"
      ]
    },
    "sources": [
      {
        "name": "IBM Bob Shell bulletin",
        "url": "https://www.ibm.com/support/pages/node/7291535"
      },
      {
        "name": "IBM Langflow OSS bulletin",
        "url": "https://www.ibm.com/support/pages/node/7290694"
      },
      {
        "name": "Patchstack CVE-2026-109900",
        "url": "https://patchstack.com/database/wordpress/plugin/melapress-role-editor/vulnerability/wordpress-melapress-role-editor-plugin-1-3-0-privilege-escalation-vulnerability?_s_id=cve"
      },
      {
        "name": "Patchstack CVE-2026-114189",
        "url": "https://patchstack.com/database/wordpress/plugin/anywhere-elementor/vulnerability/wordpress-anywhere-elementor-plugin-1-3-0-sql-injection-vulnerability?_s_id=cve"
      }
    ],
    "reviewCutoff": "2026-11-09T00:00:00Z"
  }
]);
window.CONTENT.review = {"cutoff": "2026-11-09T00:00:00Z", "label": "2026-11-09 09:00 JST", "report": "/update-20261109-0900"};
for (const lang of ['ja', 'en']) {
  const en = lang === 'en';
  window.CONTENT.scenes.find(s => s.id === 'intro')[lang].points[1] =
    '<a href="' + window.CONTENT.review.report + (en ? '.en' : '') + '">11/09 09:00 ' + (en ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#105">' + (en ? '6 new motion scenes' : '追加6画面') + ' →</a> · <a href="/timeline' + (en ? '.en' : '') + '">' + (en ? 'Read by date' : '日付から読む') + ' →</a>';
  window.CONTENT.ui[lang].coverSub = en
    ? '110 dated scenes, including 6 new scenes through November 9, 09:00 JST. Historical scenes retain their original context.'
    : '全110画面を日付順に。11/09 09:00 JSTまでの追加6画面。過去の場面は記載時点の記録です。';
}

/* November 11: six distinct sourced explanatory compositions. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1111-scope",
    "stamp": "11.11 · 20:40 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "増えた記録と、確認した悪用を分ける。",
      "lede": "11/09 09:00〜11/11 20:40 JSTの固定窓。",
      "points": [
        "NVD新規2,768・改訂6,054。新規は全件が改訂と重複",
        "GHSA公開3,059：reviewed 144・unreviewed 2,529・malware 386",
        "256論点へ19群追加。KEV追加10件。事件数ではない"
      ]
    },
    "en": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "Separate added records from confirmed exploitation.",
      "lede": "Fixed 11/09 09:00–11/11 20:40 JST window.",
      "points": [
        "NVD: 2,768 published / 6,054 modified; all published records overlap",
        "GHSA: 3,059 published — 144 reviewed / 2,529 unreviewed / 386 malware",
        "256 topics after 19 additions; 10 KEV additions. These are not incident counts"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-11-2040/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-11T11:40:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1111-react",
    "stamp": "11.11 · 20:40 JST",
    "visual": {
      "type": "nov11ReactBranches"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "Reactの利用だけでは、対象と決まらない。",
      "lede": "RSCの到達条件と4つの修正branch。",
      "points": [
        "RSC対応serverの応答で、複数typed arrayと攻撃者制御値をtransportする条件",
        "webpack／parcel／turbopack：19.0.9・19.1.10・19.2.9・19.3.1",
        "serverなし・RSC非対応の構成は対象外。更新後は再build・再deploy"
      ]
    },
    "en": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "Using React alone does not establish exposure.",
      "lede": "RSC preconditions and 4 fixed branches.",
      "points": [
        "RSC-capable server responses transport multiple typed arrays and attacker-controlled data",
        "webpack/parcel/turbopack: 19.0.9 / 19.1.10 / 19.2.9 / 19.3.1",
        "Client-only and non-RSC configurations are excluded; rebuild and redeploy after upgrading"
      ]
    },
    "sources": [
      {
        "name": "React advisory",
        "url": "https://github.com/advisories/GHSA-xqc2-xf4c-x3h3"
      }
    ],
    "reviewCutoff": "2026-11-11T11:40:00Z"
  },
  {
    "id": "motion-1111-proxy",
    "stamp": "11.11 · 20:40 JST",
    "visual": {
      "type": "nov11Proxy"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "proxy越しのlocalhostを、認証としない。",
      "lede": "GPUStackのloopback自動admin。",
      "points": [
        "同一host proxyのTCP peer、またはX-GPUStack-Real-IPでloopback扱い",
        "2.2.0で修正。実悪用報告があり、KEVに追加された",
        "更新と別に、発行API鍵・worker設定・provider秘密情報を監査・失効"
      ]
    },
    "en": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "Localhost behind a proxy is not authentication.",
      "lede": "GPUStack loopback auto-admin.",
      "points": [
        "A same-host proxy peer or X-GPUStack-Real-IP can trigger loopback trust",
        "Fixed in 2.2.0; exploitation is reported and the issue is in KEV",
        "Separately audit/revoke minted API keys, worker configuration and provider secrets"
      ]
    },
    "sources": [
      {
        "name": "GPUStack advisory",
        "url": "https://github.com/advisories/GHSA-gj9m-f8ph-pmhr"
      }
    ],
    "reviewCutoff": "2026-11-11T11:40:00Z"
  },
  {
    "id": "motion-1111-restart",
    "stamp": "11.11 · 20:40 JST",
    "visual": {
      "type": "nov11Restart"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "package更新と、動作中daemonの修正は別。",
      "lede": "OpenSSH・musl・非PAM認証。",
      "points": [
        "password認証・*のaccount・別accountの$5$/$6$ hashなどを照合",
        "Alpineのbranch別修正を適用し、sshdを再起動する",
        "鍵loginの確認、Accepted password・doas・追加鍵の調査まで分けて確認"
      ]
    },
    "en": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "A package update and a repaired running daemon differ.",
      "lede": "OpenSSH with musl and non-PAM authentication.",
      "points": [
        "Check password authentication, a * account and another account with a $5$/$6$ hash",
        "Install the relevant Alpine branch fix and restart sshd",
        "Verify key login and separately investigate Accepted password logs, doas use and added keys"
      ]
    },
    "sources": [
      {
        "name": "Alpine security advisory",
        "url": "https://alpinelinux.org/posts/2026-11-05-openssh-password-authentication-bypass/"
      }
    ],
    "reviewCutoff": "2026-11-11T11:40:00Z"
  },
  {
    "id": "motion-1111-decoder",
    "stamp": "11.11 · 20:40 JST",
    "visual": {
      "type": "nov11Decoder"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "uploadの拡張子が、外部decoderを選ぶ。",
      "lede": "Active Storageの条件付きfile読出し・RCE。",
      "points": [
        "未信頼uploadと解析・preview・ImageMagick処理の組合せ",
        "AviSynth経路には対応FFmpeg buildとruntimeが追加で必要",
        "activestorage 8.0.5.2／8.1.4.1へ。該当secretの変更・失効は別工程"
      ]
    },
    "en": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "An upload extension can select an external decoder.",
      "lede": "Conditional file reads and RCE in Active Storage.",
      "points": [
        "Untrusted uploads combined with analysis, previews or ImageMagick processing",
        "The AviSynth path additionally needs an enabled FFmpeg build and runtime",
        "Upgrade activestorage to 8.0.5.2 / 8.1.4.1; rotate/revoke exposed secrets separately"
      ]
    },
    "sources": [
      {
        "name": "Rails Active Storage advisory",
        "url": "https://github.com/advisories/GHSA-v924-7rp8-4mxh"
      }
    ],
    "reviewCutoff": "2026-11-11T11:40:00Z"
  },
  {
    "id": "motion-1111-packages",
    "stamp": "11.11 · 20:40 JST",
    "visual": {
      "type": "nov11PackageOrbit"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "package名だけで終わらず、実行履歴へ。",
      "lede": "不正package386勧告とCIの境界。",
      "points": [
        "npm 377・pip 6・rust 2・rubygems 1。勧告数は被害者数ではない",
        "lockfile・cache・CIの導入版と実行有無を照合する",
        "該当時は隔離、secret露出の調査・鍵失効、信頼できる環境から再build"
      ]
    },
    "en": {
      "kicker": "11/11 20:40 REVIEW",
      "title": "Follow package names through to execution history.",
      "lede": "386 malicious-package advisories and CI boundaries.",
      "points": [
        "npm 377 / pip 6 / rust 2 / rubygems 1; advisories are not victims",
        "Match installed versions and execution against lockfiles, caches and CI",
        "When affected: isolate, investigate secrets, revoke credentials and rebuild from a trusted environment"
      ]
    },
    "sources": [
      {
        "name": "Saved advisory register",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-11-2040/incident-register.json"
      }
    ],
    "reviewCutoff": "2026-11-11T11:40:00Z"
  }
]);
window.CONTENT.review = {"cutoff": "2026-11-11T11:40:00Z", "label": "2026-11-11 20:40 JST", "report": "/update-20261111-2040"};
for (const lang of ['ja', 'en']) {
  const en = lang === 'en';
  window.CONTENT.scenes.find(s => s.id === 'intro')[lang].points[1] =
    '<a href="' + window.CONTENT.review.report + (en ? '.en' : '') + '">11/11 20:40 ' + (en ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#111">' + (en ? '6 new motion scenes' : '追加6画面') + ' →</a> · <a href="/timeline' + (en ? '.en' : '') + '">' + (en ? 'Read by date' : '日付から読む') + ' →</a>';
  window.CONTENT.ui[lang].coverSub = en
    ? '116 dated scenes, including 6 varied scenes through November 11, 20:40 JST. Historical scenes retain their original context.'
    : '全116画面を日付順に。11/11 20:40 JSTまでの追加6画面。話題ごとに異なる立体図解、過去の場面は記載時点の記録です。';
}

/* November 13: fixed-window research and boundary explanations. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1113-scope",
    "stamp": "11.13 · 18:25 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "登録と改訂の重複を、事件数にしない。",
      "lede": "11/11 20:40〜11/13 18:25 JSTの固定窓。",
      "points": [
        "NVD新規984・改訂4,762。新規984はすべて改訂と重複",
        "GHSA公開1,017：reviewed 50・unreviewed 828・malware 139",
        "27論点追加で283論点。KEVは1,779件で前回原本と同一"
      ]
    },
    "en": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "Do not turn overlapping records into incident counts.",
      "lede": "Fixed 11/11 20:40–11/13 18:25 JST window.",
      "points": [
        "NVD: 984 published / 4,762 modified; all 984 published records overlap",
        "GHSA: 1,017 published — 50 reviewed / 828 unreviewed / 139 malware",
        "27 additions bring the register to 283 topics; KEV remains byte-identical at 1,779 entries"
      ]
    },
    "sources": [
      {
        "name": "Saved collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-13-1825/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-13T09:25:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1113-rucio",
    "stamp": "11.13 · 18:25 JST",
    "visual": {
      "type": "nov13TokenSplit"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "challengeは、認証済みの身分証ではない。",
      "lede": "Rucioのnonceと認証tokenの混同。",
      "points": [
        "未認証で任意accountのSSH challengeを要求できる",
        "短命nonceをAPI認証に受理するため管理者にもなりすませる",
        "branch別35.9.1／38.6.1／40.4.2／41.1.1へ更新し権限操作を点検"
      ]
    },
    "en": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "A challenge is not an authenticated identity.",
      "lede": "Rucio confuses nonces with authentication tokens.",
      "points": [
        "Unauthenticated callers can request an SSH challenge for an arbitrary account",
        "Accepting a short-lived nonce as an API credential permits administrator impersonation",
        "Update the relevant branch to 35.9.1 / 38.6.1 / 40.4.2 / 41.1.1 and review privileged operations"
      ]
    },
    "sources": [
      {
        "name": "GitHub reviewed advisory API — saved publication window",
        "url": "https://api.github.com/advisories?per_page=100&sort=published&direction=desc&type=reviewed&published=2026-11-11T11%3A40%3A00Z..2026-11-13T09%3A25%3A00Z"
      },
      {
        "name": "Rucio maintainer advisory",
        "url": "https://github.com/rucio/rucio/security/advisories/GHSA-x585-4vv8-2mh2"
      }
    ],
    "reviewCutoff": "2026-11-13T09:25:00Z"
  },
  {
    "id": "motion-1113-image-policy",
    "stamp": "11.13 · 18:25 JST",
    "visual": {
      "type": "nov13ImagePolicy"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "previewを作らなくても、添付で解析に届く。",
      "lede": "Rails・ImageMagickの実効policyを確認。",
      "points": [
        "未信頼upload＋mini_magick＋関連coderが許可されたpolicyが条件",
        "activestorage 8.0.5.2／8.1.4.1とmini_magick >= 5.1を確認",
        "Disk serviceで読めたsecretは変更・失効。旧secretをfallbackに残さない"
      ]
    },
    "en": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "Attaching a file can reach analysis without a preview.",
      "lede": "Check the effective Rails/ImageMagick policy.",
      "points": [
        "Prerequisites: untrusted uploads, mini_magick and a policy allowing the relevant coders",
        "Check activestorage 8.0.5.2 / 8.1.4.1 and mini_magick >= 5.1",
        "Rotate/revoke readable Disk service secrets; do not retain exposed secrets as fallbacks"
      ]
    },
    "sources": [
      {
        "name": "GitHub reviewed advisory API — saved publication window",
        "url": "https://api.github.com/advisories?per_page=100&sort=published&direction=desc&type=reviewed&published=2026-11-11T11%3A40%3A00Z..2026-11-13T09%3A25%3A00Z"
      },
      {
        "name": "Rails maintainer advisory",
        "url": "https://github.com/rails/rails/security/advisories/GHSA-f3w6-w445-fwh9"
      },
      {
        "name": "JVN ImageMagick notice",
        "url": "https://jvn.jp/vu/JVNVU95718857/"
      }
    ],
    "reviewCutoff": "2026-11-13T09:25:00Z"
  },
  {
    "id": "motion-1113-paths",
    "stamp": "11.13 · 18:25 JST",
    "visual": {
      "type": "nov13PathLanes"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "同じrequestでも、境界ごとにpathが変わる。",
      "lede": "Hono coreとNode adapterを別々に確認。",
      "points": [
        "mount・wildcard認証の問題はhono 4.13.16へ",
        "proxyとNode adapterのraw backslash解釈差は1.19.18／2.1.6へ",
        "内側appの認証も検証し、PreparedRegExpRouter dataを再生成"
      ]
    },
    "en": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "The same request can become different paths at each boundary.",
      "lede": "Check Hono core and its Node adapter separately.",
      "points": [
        "Use hono 4.13.16 for mount/wildcard authentication issues",
        "Fix proxy/Node adapter raw-backslash disagreement with 1.19.18 / 2.1.6",
        "Verify authentication inside the mounted app and regenerate PreparedRegExpRouter data"
      ]
    },
    "sources": [
      {
        "name": "GitHub reviewed advisory API — saved publication window",
        "url": "https://api.github.com/advisories?per_page=100&sort=published&direction=desc&type=reviewed&published=2026-11-11T11%3A40%3A00Z..2026-11-13T09%3A25%3A00Z"
      }
    ],
    "reviewCutoff": "2026-11-13T09:25:00Z"
  },
  {
    "id": "motion-1113-rag",
    "stamp": "11.13 · 18:25 JST",
    "visual": {
      "type": "nov13TenantIndex"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "普通の同時queryが、共有indexで交差する。",
      "lede": "pgEdge RAGのtenant境界と修正後の調査。",
      "points": [
        "BM25 indexのclear・投入・検索が別lockで、他tenant文書が混在し得る",
        "RAG Server 2.0.0へ。Go pseudo-versionと製品releaseを分ける",
        "影響responseはserver logだけで事後特定できない。鍵露出も別途対応"
      ]
    },
    "en": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "Ordinary concurrent queries cross through a shared index.",
      "lede": "pgEdge RAG tenant boundaries and post-update assessment.",
      "points": [
        "Separate locks for BM25 clear/populate/search can mix another tenant’s documents",
        "Upgrade RAG Server to 2.0.0; distinguish Go pseudo-versions from product releases",
        "Server logs alone cannot identify affected responses retrospectively; address key exposure separately"
      ]
    },
    "sources": [
      {
        "name": "GitHub reviewed advisory API — saved publication window",
        "url": "https://api.github.com/advisories?per_page=100&sort=published&direction=desc&type=reviewed&published=2026-11-11T11%3A40%3A00Z..2026-11-13T09%3A25%3A00Z"
      },
      {
        "name": "pgEdge RAG maintainer advisory",
        "url": "https://github.com/pgEdge/pgedge-rag-server/security/advisories/GHSA-w437-9mwm-j6vq"
      }
    ],
    "reviewCutoff": "2026-11-13T09:25:00Z"
  },
  {
    "id": "motion-1113-msp",
    "stamp": "11.13 · 18:25 JST",
    "visual": {
      "type": "nov13TechnicianBoundary"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "技術者clientを更新しても、侵害の除去は別工程。",
      "lede": "ScreenConnectの予防措置と調査範囲。",
      "points": [
        "約400環境はextension設置に基づく予防措置の対象。侵害確定数ではない",
        "全技術者clientを26.6.5以降へ。console更新だけでは足りない",
        "extension無効化・session失効・独立した調査と証拠保存・永続化除去を確認"
      ]
    },
    "en": {
      "kicker": "11/13 18:25 REVIEW",
      "title": "A technician-client update does not remove an existing compromise.",
      "lede": "ScreenConnect precautions and investigation scope.",
      "points": [
        "Approximately 400 environments had relevant extensions; these are not confirmed compromises",
        "Verify every technician client is at 26.6.5 or later; a console update alone is insufficient",
        "Keep extensions disabled, revoke sessions, investigate independently, preserve evidence and remove persistence"
      ]
    },
    "sources": [
      {
        "name": "ConnectWise Trust Center advisory",
        "url": "https://www.connectwise.com/company/trust/advisories"
      }
    ],
    "reviewCutoff": "2026-11-13T09:25:00Z"
  }
]);
window.CONTENT.review = {cutoff:"2026-11-13T09:25:00Z",label:"2026-11-13 18:25 JST",report:"/update-20261113-1825"};
for (const lang of ['ja','en']) {
  const en=lang==='en';
  window.CONTENT.scenes.find(s=>s.id==='intro')[lang].points[1]=
    '<a href="'+window.CONTENT.review.report+(en?'.en':'')+'">11/13 18:25 '+(en?'latest report':'最新記事')+' →</a> · <a href="/?lang='+lang+'#117">'+(en?'6 new motion scenes':'追加6画面')+' →</a> · <a href="/timeline'+(en?'.en':'')+'">'+(en?'Read by date':'日付から読む')+' →</a>';
  window.CONTENT.ui[lang].coverSub=en
    ? '122 dated scenes, including 6 explanations through November 13, 18:25 JST. Historical scenes retain their original context.'
    : '全122画面を日付順に。11/13 18:25 JSTまでの追加6画面。認証・画像処理・経路・tenant・MSPの境界を図解します。過去の場面は記載時点の記録です。';
}

/* November 14: fixed-window research and boundary explanations. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1114-scope",
    "stamp": "11.14 · 09:00 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "KEV 2件追加と重複・撤回勧告の切り分け。",
      "lede": "11/13 18:25〜11/14 09:00 JSTの固定窓。",
      "points": [
        "NVD新規673・改訂1,466。新規673はすべて改訂と重複",
        "GHSA公開1,329：reviewed 39（うち撤回重複7）・unreviewed 593・malware 697",
        "27論点追加で310論点。KEVは2件追加で1,781件（2026.11.13）"
      ]
    },
    "en": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "Two KEV additions and separating withdrawn duplicate advisories.",
      "lede": "Fixed 11/13 18:25–11/14 09:00 JST window.",
      "points": [
        "NVD: 673 published / 1,466 modified; all 673 published records overlap",
        "GHSA: 1,329 published — 39 reviewed (7 withdrawn duplicates) / 593 unreviewed / 697 malware",
        "27 additions bring the register to 310 topics; KEV adds 2 entries to reach 1,781 (2026.11.13)"
      ]
    },
    "sources": [
      {
        "name": "Saved collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-14-0900/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-14T00:00:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1114-unrealircd",
    "stamp": "11.14 · 09:00 JST",
    "visual": {
      "type": "nov14UnrealLabel"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "clientのlabel tagが、server間の権限commandに化ける。",
      "lede": "UnrealIRCdのKEV追加（CVE-2026-114713）。",
      "points": [
        "2台以上のserverがlinkされたnetworkでIRCv3 labeled-responseに改行注入",
        "一般userがserverやIRCOp権限でKILL・GLINE等を挿入できる",
        "6.2.7.1更新またはhot-patch bundle-20261107適用とmodule-status確認"
      ]
    },
    "en": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "A client label tag turns into privileged server-to-server commands.",
      "lede": "UnrealIRCd added to CISA KEV (CVE-2026-114713).",
      "points": [
        "Newlines in IRCv3 labeled-response tags on networks with 2+ linked servers",
        "Ordinary users can inject KILL, GLINE and other server/IRCOp commands",
        "Upgrade to 6.2.7.1 or apply hot-patch bundle-20261107 and verify module-status"
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      },
      {
        "name": "UnrealIRCd 6.2.7.1 Security Advisory (Openwall oss-security)",
        "url": "https://www.openwall.com/lists/oss-security/2026/11/08/1"
      }
    ],
    "reviewCutoff": "2026-11-14T00:00:00Z"
  },
  {
    "id": "motion-1114-checkpoint",
    "stamp": "11.14 · 09:00 JST",
    "visual": {
      "type": "nov14DynamicSocket"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "0777の内部socketが、local権限をrootへ引き上げる。",
      "lede": "Check Point Gaia OSのKEV追加（CVE-2026-123039）。",
      "points": [
        "dynamic_serverが/tmp/dynamic_socketを0777で生成し任意コマンドをroot実行",
        "Check Pointが数十顧客での悪用（Local Privilege Escalation）を公表",
        "Jumbo Hotfix適用、socket権限0660確認、/var/log/dynamicCli.logを監査"
      ]
    },
    "en": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "A 0777 internal socket elevates local access to root.",
      "lede": "Check Point Gaia OS added to CISA KEV (CVE-2026-123039).",
      "points": [
        "dynamic_server creates /tmp/dynamic_socket with 0777 permissions and runs commands as root",
        "Check Point reports active exploitation against a couple of dozen customers",
        "Apply Jumbo Hotfix, verify 0660 socket permissions and audit /var/log/dynamicCli.log"
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      },
      {
        "name": "Check Point Security Advisory sk1000362",
        "url": "https://support.checkpoint.com/results/sk/sk1000362"
      }
    ],
    "reviewCutoff": "2026-11-14T00:00:00Z"
  },
  {
    "id": "motion-1114-sckit",
    "stamp": "11.14 · 09:00 JST",
    "visual": {
      "type": "nov14SCKitSurface"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "server側のextension侵入と、技術者PCへの逆流は別の面。",
      "lede": "MicrosoftによるSCKitとRelayTrapの解析。",
      "points": [
        "RMM+ 1.0.31／1.0.32の空access key受理（server側）とRelayTrap（技術者client側）を分離",
        "RelayTrapはclient 26.6.5以降のCVE-2026-84869修正で遮断される",
        "別ScreenConnect clientの静音導入・scheduled task・registry Run永続化を除去"
      ]
    },
    "en": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "Server extension entry and technician-client pivot are separate surfaces.",
      "lede": "Microsoft analysis of SCKit and RelayTrap.",
      "points": [
        "Distinguishes RMM+ 1.0.31/1.0.32 empty access keys (server) from RelayTrap (technician client)",
        "RelayTrap is blocked once technician clients are updated to 26.6.5+ (CVE-2026-84869)",
        "Hunt and remove rogue ScreenConnect clients, scheduled tasks and registry Run persistence"
      ]
    },
    "sources": [
      {
        "name": "Microsoft Security Blog — SCKit & RelayTrap analysis",
        "url": "https://www.microsoft.com/en-us/security/blog/2026/11/13/sckit-abuses-screenconnect-deploy-remote-access-target-technician-sessions/"
      },
      {
        "name": "ConnectWise Trust Center advisory",
        "url": "https://www.connectwise.com/company/trust/advisories"
      }
    ],
    "reviewCutoff": "2026-11-14T00:00:00Z"
  },
  {
    "id": "motion-1114-apisix",
    "stamp": "11.14 · 09:00 JST",
    "visual": {
      "type": "nov14ApisixBoundary"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "fallback後の身分headerと、MCP変換の相対path。",
      "lede": "Apache APISIX 3.20.0の7件を機能別に点検。",
      "points": [
        "multi-auth・jwe-decrypt・forward-authでclient指定の身分headerが上流へ残る問題",
        "encoded dot segmentの経路差、authz-keycloakのscope判定、mTLS除外regexの迂回",
        "openapi-to-mcpの身分なりすましと未宣言API到達。3.20.0へ更新"
      ]
    },
    "en": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "Surviving identity headers on fallback and relative paths in MCP.",
      "lede": "Check the seven Apache APISIX 3.20.0 fixes by feature.",
      "points": [
        "Client-supplied identity headers survive in multi-auth, jwe-decrypt and forward-auth degradation",
        "Encoded dot-segment route bypass, authz-keycloak scope matching and mTLS regex bypass",
        "Identity spoofing and relative path traversal in openapi-to-mcp; upgrade to 3.20.0"
      ]
    },
    "sources": [
      {
        "name": "NVD API 2.0 — saved publication window",
        "url": "https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=2026-11-13T09%3A25%3A00.000&pubEndDate=2026-11-14T00%3A00%3A00.000&resultsPerPage=2000&startIndex=0"
      },
      {
        "name": "Openwall oss-security — Apache APISIX CVE-2026-124666",
        "url": "https://www.openwall.com/lists/oss-security/2026/11/12/4"
      }
    ],
    "reviewCutoff": "2026-11-14T00:00:00Z"
  },
  {
    "id": "motion-1114-dropbear",
    "stamp": "11.14 · 09:00 JST",
    "visual": {
      "type": "nov14DropbearSocket"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "TCPを絞った鍵でも、Unix socket転送は別の通路を通る。",
      "lede": "Dropbear SSHのstreamlocal転送と未修正の留保。",
      "points": [
        "authorized_keysのpermitopen／permitlistenはTCP転送（svr-tcpfwd.c）のみ検査",
        "既定有効のstreamlocal転送は制限を参照せず、docker.sock等へ届き得る",
        "上流修正は未提供。OSのgroup権限分離またはcompile時の機能無効化で対処"
      ]
    },
    "en": {
      "kicker": "11/14 09:00 REVIEW",
      "title": "Keys restricted on TCP still pass through Unix socket forwarding.",
      "lede": "Dropbear SSH streamlocal forwarding and unpatched status.",
      "points": [
        "authorized_keys permitopen/permitlisten are enforced only on TCP forwarding (svr-tcpfwd.c)",
        "Default-enabled streamlocal forwarding ignores those limits and can reach docker.sock",
        "No upstream patch yet; isolate OS group permissions or disable streamlocal at compile time"
      ]
    },
    "sources": [
      {
        "name": "oss-sec disclosure — Dropbear SSH streamlocal forwarding",
        "url": "https://seclists.org/oss-sec/2026/q4/690"
      }
    ],
    "reviewCutoff": "2026-11-14T00:00:00Z"
  }
]);
window.CONTENT.review = {cutoff:"2026-11-14T00:00:00Z",label:"2026-11-14 09:00 JST",report:"/update-20261114-0900"};
for (const lang of ['ja','en']) {
  const en=lang==='en';
  window.CONTENT.scenes.find(s=>s.id==='intro')[lang].points[1]=
    '<a href="'+window.CONTENT.review.report+(en?'.en':'')+'">11/14 09:00 '+(en?'latest report':'最新記事')+' →</a> · <a href="/?lang='+lang+'#123">'+(en?'6 new motion scenes':'追加6画面')+' →</a> · <a href="/timeline'+(en?'.en':'')+'">'+(en?'Read by date':'日付から読む')+' →</a>';
  window.CONTENT.ui[lang].coverSub=en
    ? '128 dated scenes, including 6 explanations through November 14, 09:00 JST. Historical scenes retain their original context.'
    : '全128画面を日付順に。11/14 09:00 JSTまでの追加6画面。KEV 2件・SCKit・APISIX・Dropbearの境界を図解します。過去の場面は記載時点の記録です。';
}

/* November 15: fixed-window research and boundary explanations. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1115-scope",
    "stamp": "11.15 · 09:00 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "Shiro 8件とPerl JSON::XS、BGP属性23の境界整理。",
      "lede": "11/14 09:00〜11/15 09:00 JSTの固定窓。",
      "points": [
        "NVD新規64・改訂258。新規64はすべて改訂と重複",
        "GHSA公開110：reviewed 3・unreviewed 98・malware 9（改訂133）",
        "10論点追加で320論点。KEVは1,781件（2026.11.13・追加0件）"
      ]
    },
    "en": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "Eight Apache Shiro advisories, Perl JSON::XS and BGP attribute 23 boundaries.",
      "lede": "Fixed 11/14 09:00–11/15 09:00 JST window.",
      "points": [
        "NVD: 64 published / 258 modified; all 64 published records overlap",
        "GHSA: 110 published — 3 reviewed / 98 unreviewed / 9 malware (133 modified)",
        "10 additions bring the register to 320 topics; KEV remains 1,781 (2026.11.13, 0 added)"
      ]
    },
    "sources": [
      {
        "name": "Saved collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-15-0900/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-15T00:00:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1115-shiro",
    "stamp": "11.15 · 09:00 JST",
    "visual": {
      "type": "nov15ShiroCache"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "LDAP認証をキャッシュすると、既定マッチャが全パスワードを通す。",
      "lede": "Apache Shiroの8件（3.0.1／3.0.2で修正）。",
      "points": [
        "DefaultLdapRealmでauthenticationCachingEnabled=true時、2回目以降は任意のパスワードが通る（CVE-2026-129349）",
        "RememberMeのセッション固定化（CVE-2026-74762）やインターフェース上の認可アノテーション未適用（CVE-2026-74763）",
        "3.0.2へ更新。未更新時はLDAP認証キャッシュ無効化と実装メソッドへのアノテーション直接付与を確認"
      ]
    },
    "en": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "When LDAP authentication is cached, the default matcher accepts any password.",
      "lede": "Eight Apache Shiro advisories fixed across 3.0.1 and 3.0.2.",
      "points": [
        "With authenticationCachingEnabled=true on DefaultLdapRealm, subsequent logins accept any password (CVE-2026-129349)",
        "Also covers RememberMe session fixation (CVE-2026-74762) and unenforced interface authorization annotations (CVE-2026-74763)",
        "Upgrade to 3.0.2, or disable LDAP auth caching and place annotations directly on implementing methods"
      ]
    },
    "sources": [
      {
        "name": "oss-sec — Apache Shiro CVE-2026-129349",
        "url": "https://seclists.org/oss-sec/2026/q4/705"
      },
      {
        "name": "oss-sec — Apache Shiro CVE-2026-74763",
        "url": "https://seclists.org/oss-sec/2026/q4/701"
      }
    ],
    "reviewCutoff": "2026-11-15T00:00:00Z"
  },
  {
    "id": "motion-1115-perl",
    "stamp": "11.15 · 09:00 JST",
    "visual": {
      "type": "nov15PerlJsonSession"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "段階解析の1バイト塊と、未検証のセッションCookie。",
      "lede": "Perl JSON::XS 4.05（7件）とHTTP::Session・Dancer。",
      "points": [
        "JSON::XSのincr_parseで1バイト範囲外書込み、incr_skipの長さ巻き戻り、NUL後のmax_size突破",
        "HTTP::Session（0.43未満）はCookieのCRLFでmemcached注入、Dancer（1.3400未満）はセッションID未検証",
        "JSON::XS 4.05・Dancer 1.3400へ更新し、非推奨のHTTP::SessionはPlack::Middleware::Session等へ移行"
      ]
    },
    "en": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "One-byte incremental chunks and unvalidated session cookies.",
      "lede": "Seven Perl JSON::XS 4.05 fixes plus HTTP::Session and Dancer.",
      "points": [
        "JSON::XS incr_parse 1-byte heap OOB write, incr_skip length wraparound and post-NUL max_size bypass",
        "HTTP::Session (< 0.43) allows memcached CRLF injection; Dancer (< 1.3400) passes unvalidated session IDs",
        "Upgrade to JSON::XS 4.05 and Dancer 1.3400; migrate off deprecated HTTP::Session"
      ]
    },
    "sources": [
      {
        "name": "oss-sec — JSON-XS versions before 4.05 for Perl (7 CVEs)",
        "url": "https://seclists.org/oss-sec/2026/q4/706"
      },
      {
        "name": "oss-sec — HTTP::Session CVE-2011-10042 & Dancer CVE-2015-10149",
        "url": "https://seclists.org/oss-sec/2026/q4/707"
      }
    ],
    "reviewCutoff": "2026-11-15T00:00:00Z"
  },
  {
    "id": "motion-1115-frrouting",
    "stamp": "11.15 · 09:00 JST",
    "visual": {
      "type": "nov15FrrBgpTlv"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "長さ不一致のBGP属性23が、経路撤回時に二重解放を起こす。",
      "lede": "FRRouting bgpd（CVE-2026-129456）とEttercapの範囲外読出し。",
      "points": [
        "bgpdが外側TLV長不一致のTunnel Encapsulation属性（type 23）を処理しsub-TLV参照カウントが破綻",
        "経路の置換・撤回時に解放済みメモリを再度解放してbgpdが異常終了し、全BGPセッションが切断される",
        "修正コミット適用とeBGPでの属性23破棄を確認。Ettercap 0.8.5.1以下はSOCKS5／mountd解析に注意"
      ]
    },
    "en": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "Mismatched BGP attribute 23 lengths trigger double free on route withdrawal.",
      "lede": "FRRouting bgpd (CVE-2026-129456) and Ettercap out-of-bounds reads.",
      "points": [
        "bgpd processes Tunnel Encapsulation attributes (type 23) with mismatched outer TLV lengths, corrupting refcounts",
        "Replacing or withdrawing routes writes to and double-frees memory, aborting bgpd and dropping all BGP sessions",
        "Apply FRR fix commits and filter attribute 23 on eBGP; note Ettercap <= 0.8.5.1 SOCKS5/mountd OOB reads"
      ]
    },
    "sources": [
      {
        "name": "NVD API 2.0 — saved publication window",
        "url": "https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=2026-11-14T00%3A00%3A00.000&pubEndDate=2026-11-15T00%3A00%3A00.000&resultsPerPage=2000&startIndex=0"
      }
    ],
    "reviewCutoff": "2026-11-15T00:00:00Z"
  },
  {
    "id": "motion-1115-dokploy",
    "stamp": "11.15 · 09:00 JST",
    "visual": {
      "type": "nov15DokployPulse"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "バックアップ設定のserviceNameが、定期実行でrootシェルに変わる。",
      "lede": "Dokploy 0.31.1とPulse 6.8.0の権限境界。",
      "points": [
        "Dokploy 0.31.1未満はbackup.create／updateのserviceNameでrootコマンド注入（CVE-2026-129433）",
        "Pulse 5.0.17〜6.8.0未満は/api/ai/approvalsの認可欠落でviewerが承認操作可能（CVE-2026-129428）",
        "Dokploy 0.31.1・Pulse 6.8.0へ更新し、登録済みバックアップ設定とAI承認ログを監査"
      ]
    },
    "en": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "A backup serviceName turns into a root shell when scheduled backups run.",
      "lede": "Privilege boundaries in Dokploy 0.31.1 and Pulse 6.8.0.",
      "points": [
        "Dokploy < 0.31.1 allows root command injection via serviceName in backup.create/update (CVE-2026-129433)",
        "Pulse 5.0.17 to < 6.8.0 lets viewer accounts list and approve AI requests on /api/ai/approvals (CVE-2026-129428)",
        "Upgrade to Dokploy 0.31.1 and Pulse 6.8.0, and audit stored backup configs and approval logs"
      ]
    },
    "sources": [
      {
        "name": "NVD API 2.0 — saved publication window",
        "url": "https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=2026-11-14T00%3A00%3A00.000&pubEndDate=2026-11-15T00%3A00%3A00.000&resultsPerPage=2000&startIndex=0"
      }
    ],
    "reviewCutoff": "2026-11-15T00:00:00Z"
  },
  {
    "id": "motion-1115-vim-media",
    "stamp": "11.15 · 09:00 JST",
    "visual": {
      "type": "nov15VimMedia"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "PowerShellの類型引用符と、NLTK・メディア解析の境界。",
      "lede": "Vim 9.2.1346、NLTK 3.10.4追加3件、GPAC・libdca。",
      "points": [
        "Vim 9.2.1346未満のps1.vimはU+2018〜U+201Bを単一引用符としてエスケープせずVisual選択+Kで任意実行",
        "NLTK 3.10.3以下はCCG辞書・Chomsky標準形・CoNLL SRLの純Pythonループ3件でもO(n^2) CPU枯渇",
        "GPAC（26.07.0以下）のXMT型混同・UAFと、保守終了したlibdcaのDTS範囲外読出し（上流修正なし）を切り分け"
      ]
    },
    "en": {
      "kicker": "11/15 09:00 REVIEW",
      "title": "PowerShell typographic quotes, NLTK loops and media parser boundaries.",
      "lede": "Vim 9.2.1346, three more NLTK 3.10.4 advisories, GPAC and libdca.",
      "points": [
        "Vim < 9.2.1346 ps1.vim does not escape U+2018..U+201B quotes, allowing code execution on Visual K",
        "NLTK <= 3.10.3 adds three quadratic CPU DoS advisories in CCG lexicon, Chomsky normal form and CoNLL SRL",
        "Separates GPAC (<= 26.07.0) XMT type confusion/UAF from unmaintained libdca DTS OOB read (no upstream fix)"
      ]
    },
    "sources": [
      {
        "name": "oss-sec — Vim < 9.2.1346 PowerShell Keyword Lookup",
        "url": "https://seclists.org/oss-sec/2026/q4/708"
      },
      {
        "name": "GitHub reviewed advisory API — NLTK 3.10.4 advisories",
        "url": "https://api.github.com/advisories?per_page=100&sort=published&direction=desc&type=reviewed&published=2026-11-14T00%3A00%3A00Z..2026-11-15T00%3A00%3A00Z"
      }
    ],
    "reviewCutoff": "2026-11-15T00:00:00Z"
  }
]);
window.CONTENT.review = {cutoff:"2026-11-15T00:00:00Z",label:"2026-11-15 09:00 JST",report:"/update-20261115-0900"};
for (const lang of ['ja','en']) {
  const en=lang==='en';
  window.CONTENT.scenes.find(s=>s.id==='intro')[lang].points[1]=
    '<a href="'+window.CONTENT.review.report+(en?'.en':'')+'">11/15 09:00 '+(en?'latest report':'最新記事')+' →</a> · <a href="/?lang='+lang+'#129">'+(en?'6 new motion scenes':'追加6画面')+' →</a> · <a href="/timeline'+(en?'.en':'')+'">'+(en?'Read by date':'日付から読む')+' →</a>';
  window.CONTENT.ui[lang].coverSub=en
    ? '134 dated scenes, including 6 explanations through November 15, 09:00 JST. Historical scenes retain their original context.'
    : '全134画面を日付順に。11/15 09:00 JSTまでの追加6画面。Shiro・Perl JSON::XS・FRRouting・Dokploy・Vimの境界を図解します。過去の場面は記載時点の記録です。';
}

/* November 16: fixed-window research and boundary explanations. */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1116-scope",
    "stamp": "11.16 · 09:00 JST",
    "visual": {
      "type": "reviewScope"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "Gitea 28.4.0の20件とCyrus SASL、OkHttp・vLLMの境界整理。",
      "lede": "11/15 09:00〜11/16 09:00 JSTの固定窓。",
      "points": [
        "NVD新規112・改訂123。新規112はすべて改訂と重複",
        "GHSA公開98：reviewed 0・unreviewed 93・malware 5（改訂106）",
        "10論点追加で330論点。KEVは1,781件（2026.11.13・追加0件）"
      ]
    },
    "en": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "Twenty Gitea 28.4.0 fixes, Cyrus SASL, OkHttp and vLLM boundaries.",
      "lede": "Fixed 11/15 09:00–11/16 09:00 JST window.",
      "points": [
        "NVD: 112 published / 123 modified; all 112 published records overlap",
        "GHSA: 98 published — 0 reviewed / 93 unreviewed / 5 malware (106 modified)",
        "10 additions bring the register to 330 topics; KEV remains 1,781 (2026.11.13, 0 added)"
      ]
    },
    "sources": [
      {
        "name": "Saved collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-16-0900/collection-summary.json"
      }
    ],
    "reviewCutoff": "2026-11-16T00:00:00Z",
    "chapterBreak": true
  },
  {
    "id": "motion-1116-gitea",
    "stamp": "11.16 · 09:00 JST",
    "visual": {
      "type": "nov16GiteaRelease"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "自動初期化が完了する前のpushと、検索応答の所有者ハッシュ。",
      "lede": "Gitea 28.4.0で公表・修正された20件のCVE。",
      "points": [
        "auto-init完了前のpushでシンボリックリンク経由のgit hook上書き・任意コマンド実行（CVE-2026-125423）",
        "28.0.0以降のGET /repo/searchがコミット状態オブジェクト内に所有者のパスワードハッシュとソルトを返却（CVE-2026-123006）",
        "保護ファイルパターンのgit引用符迂回（CVE-2026-123638）や移管後のscoped workflow残留（CVE-2026-118535）も含め28.4.0へ更新"
      ]
    },
    "en": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "Pre-initialization pushes and owner password hashes in repository search.",
      "lede": "Twenty CVEs disclosed and fixed in Gitea 28.4.0.",
      "points": [
        "Pushes accepted before auto-init completion allow symlink overwrite of server git hooks and RCE (CVE-2026-125423)",
        "Since 28.0.0, GET /repo/search returned owner password hashes and salts inside commit status objects (CVE-2026-123006)",
        "Upgrade to 28.4.0 and audit protected file patterns (CVE-2026-123638) and transferred scoped workflows (CVE-2026-118535)"
      ]
    },
    "sources": [
      {
        "name": "Gitea 28.4.0 release blog",
        "url": "https://blog.gitea.com/release-of-28.4.0/"
      }
    ],
    "reviewCutoff": "2026-11-16T00:00:00Z"
  },
  {
    "id": "motion-1116-sasl-okhttp",
    "stamp": "11.16 · 09:00 JST",
    "visual": {
      "type": "nov16SaslOkhttp"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "SRP公開値A=Nによるゼロ共有秘密と、末尾ドットFQDNのピン留め素通り。",
      "lede": "Cyrus SASL 2.1.28以下とOkHttp 5.5.1以下。",
      "points": [
        "Cyrus SASLのsrp_server_mech_step2はA % N == 0を拒否せず、A=N送信でパスワード不要の認証迂回（CVE-2026-129483）",
        "OkHttpのPin.matchesHostnameは末尾ドット付きホスト名を正規化せず、CertificatePinner検査をスキップ（CVE-2026-129482）",
        "Cyrus SASLはSRP機構の無効化／プラグイン削除コミット適用、OkHttpはホスト名正規化と修正コミット30aa5897を確認"
      ]
    },
    "en": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "Zero shared secrets via SRP A=N and trailing-dot FQDN pin bypass.",
      "lede": "Cyrus SASL <= 2.1.28 and OkHttp <= 5.5.1.",
      "points": [
        "Cyrus SASL srp_server_mech_step2 fails to reject A % N == 0, letting A=N force a zero secret and bypass auth (CVE-2026-129483)",
        "OkHttp Pin.matchesHostname does not normalize trailing-dot hostnames, skipping CertificatePinner checks (CVE-2026-129482)",
        "Disable or remove the Cyrus SASL SRP plugin (commit fb3724f4) and normalize hostnames or apply OkHttp commit 30aa5897"
      ]
    },
    "sources": [
      {
        "name": "Cyrus SASL commit fb3724f4 — Remove the SRP plugin",
        "url": "https://github.com/cyrusimap/cyrus-sasl/commit/fb3724f43dc50247ff2bf02135457d6d77031654"
      },
      {
        "name": "OkHttp commit 30aa5897 — Normalize trailing dot",
        "url": "https://github.com/lysine-dev/okhttp/commit/30aa589761a9b4f5fe84c00e21e5ab44b22bd7c1"
      }
    ],
    "reviewCutoff": "2026-11-16T00:00:00Z"
  },
  {
    "id": "motion-1116-vllm-dufs-kroki",
    "stamp": "11.16 · 09:00 JST",
    "visual": {
      "type": "nov16VllmDufsKroki"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "KVキャッシュ競合とWebDAV COPY上書き、BlockDiagのSSRF。",
      "lede": "vLLM 0.32.0、dufs 0.47.0、Kroki 0.36.0追加2件。",
      "points": [
        "vLLM 0.30.0／0.31.0のCommon Prefix Handlerに競合状態（CVE-2026-129356、0.32.0で修正）",
        "dufs 0.46.0以下のWebDAV COPYハンドラが削除権限なしでの既存ファイル上書きを許容（CVE-2026-129355、0.47.0で修正）",
        "Kroki 0.36.0未満にBlockDiag icon/background属性SSRF（CVE-2026-129485）とGoat SVG色スキームXSS（CVE-2026-129484）が追加"
      ]
    },
    "en": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "KV cache races, WebDAV COPY overwrites and BlockDiag SSRF.",
      "lede": "vLLM 0.32.0, dufs 0.47.0 and two more Kroki 0.36.0 advisories.",
      "points": [
        "vLLM 0.30.0/0.31.0 Common Prefix Handler race condition in single_type_kv_cache_manager.py (CVE-2026-129356, fixed in 0.32.0)",
        "dufs <= 0.46.0 WebDAV COPY handler overwrites existing files without checking delete permission (CVE-2026-129355, fixed in 0.47.0)",
        "Kroki < 0.36.0 adds BlockDiag icon/background SSRF (CVE-2026-129485) and Goat SVG color-scheme reflected XSS (CVE-2026-129484)"
      ]
    },
    "sources": [
      {
        "name": "vLLM commit e687a251",
        "url": "https://github.com/vllm-project/vllm/commit/e687a251bb056fa527846633f7a1b0a6c0f42374"
      },
      {
        "name": "dufs commit fba13dff",
        "url": "https://github.com/sigoden/dufs/commit/fba13dffb9c65b5e5e26419f64de709200277a04"
      },
      {
        "name": "Kroki v0.36.0 release",
        "url": "https://github.com/yuzutech/kroki/releases/tag/v0.36.0"
      }
    ],
    "reviewCutoff": "2026-11-16T00:00:00Z"
  },
  {
    "id": "motion-1116-assimp-parsers",
    "stamp": "11.16 · 09:00 JST",
    "visual": {
      "type": "nov16AssimpParsers"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "glTFバッファURIの経路遡りと、メディア・組込みFS・JSエンジンの境界。",
      "lede": "Assimp 6.0.6以下、GPAC 26.02.0、littlefs、MicroQuickJS、Escargot。",
      "points": [
        "Assimp 6.0.6以下にglTF buffers[].uri任意ファイル読出し、ParseDataURI符号付き8bitオフセットOOB、Ogre整数ラップ、MD2 OOBの4件",
        "GPAC 26.02.0未満のTS・XMT・DASH NULL参照／型混同4件（CVE-2025-71466〜71469）とlittlefs LFS_MIGRATE型混同（CVE-2026-129490）",
        "MicroQuickJSのJS_Call例外時フレームポインタ未更新（CVE-2025-71470）とEscargot 5.0.2文字列バッファUAF（CVE-2026-124684）"
      ]
    },
    "en": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "glTF buffer URI traversal and media, embedded FS and JS engine boundaries.",
      "lede": "Assimp <= 6.0.6, GPAC 26.02.0, littlefs, MicroQuickJS and Escargot.",
      "points": [
        "Assimp <= 6.0.6 has glTF buffers[].uri path traversal, signed-char ParseDataURI OOB read, Ogre integer wrap and MD2 OOB read",
        "GPAC < 26.02.0 fixes four TS/XMT/DASH NULL dereference and type confusion flaws; littlefs <= 2.11.3 has LFS_MIGRATE type confusion",
        "MicroQuickJS JS_Call stale frame pointers on exception (CVE-2025-71470) and Escargot 5.0.2 string buffer UAF (CVE-2026-124684)"
      ]
    },
    "sources": [
      {
        "name": "NVD published CVE records",
        "url": "https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=2026-11-15T00%3A00%3A00.000&pubEndDate=2026-11-16T00%3A00%3A00.000&resultsPerPage=2000&startIndex=0"
      },
      {
        "name": "MicroQuickJS commit 99eed3f9",
        "url": "https://github.com/bellard/mquickjs/commit/99eed3f94cb66ea7e02fd3472ca7374dee31bb89"
      }
    ],
    "reviewCutoff": "2026-11-16T00:00:00Z"
  },
  {
    "id": "motion-1116-prestashop-frr",
    "stamp": "11.16 · 09:00 JST",
    "visual": {
      "type": "nov16PrestashopFrr"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "マルチショップAPIのid_shop=all展開と、BGP属性キャッシュの自己比較。",
      "lede": "PrestaShop 8.2.9／9.2.1、FRRouting bgpd改訂、WordPress REST認可。",
      "points": [
        "PrestaShop 8.2.9／9.2.1未満はWebservice APIのid_shop=all展開と所有権未検査で他ショップの顧客ハッシュ・鍵を操作可能",
        "FRRouting bgpd（CVE-2026-129456）はsoft-reconfiguration inbound時のattr_intern_reuse自己比較バグ（5c241056）へと条件が具体化",
        "WordPress Custom Block Builder 3.0.0未満のREST非エラー応答RCE（CVE-2026-127048）やnpm 3・pip 2の不正パッケージ勧告を整理"
      ]
    },
    "en": {
      "kicker": "11/16 09:00 REVIEW",
      "title": "Multi-shop id_shop=all expansion and BGP attribute cache self-comparison.",
      "lede": "PrestaShop 8.2.9/9.2.1, FRRouting bgpd revision and WordPress REST auth.",
      "points": [
        "PrestaShop < 8.2.9 / < 9.2.1 Webservice API allows cross-shop customer hash/key access via id_shop=all and missing ownership checks",
        "FRRouting bgpd (CVE-2026-129456) is refined to attr_intern_reuse self-comparison under soft-reconfiguration inbound (commit 5c241056)",
        "Also covers WordPress Custom Block Builder < 3.0.0 REST RCE (CVE-2026-127048) and 5 malicious package advisories (3 npm, 2 pip)"
      ]
    },
    "sources": [
      {
        "name": "PrestaShop 8.2.9 release",
        "url": "https://github.com/PrestaShop/PrestaShop/releases/tag/8.2.9"
      },
      {
        "name": "FRRouting commit 5c241056",
        "url": "https://github.com/FRRouting/frr/commit/5c241056777b27b209bc89326f0061ec6d5e0924"
      }
    ],
    "reviewCutoff": "2026-11-16T00:00:00Z"
  }
]);
window.CONTENT.review = {cutoff:"2026-11-16T00:00:00Z",label:"2026-11-16 09:00 JST",report:"/update-20261116-0900"};
for (const lang of ['ja','en']) {
  const en=lang==='en';
  window.CONTENT.scenes.find(s=>s.id==='intro')[lang].points[1]=
    '<a href="'+window.CONTENT.review.report+(en?'.en':'')+'">11/16 09:00 '+(en?'latest report':'最新記事')+' →</a> · <a href="/?lang='+lang+'#135">'+(en?'6 new motion scenes':'追加6画面')+' →</a> · <a href="/timeline'+(en?'.en':'')+'">'+(en?'Read by date':'日付から読む')+' →</a>';
  window.CONTENT.ui[lang].coverSub=en
    ? '140 dated scenes, including 6 explanations through November 16, 09:00 JST. Historical scenes retain their original context.'
    : '全140画面を日付順に。11/16 09:00 JSTまでの追加6画面。Gitea 28.4.0・Cyrus SASL・OkHttp・vLLM・Assimp・PrestaShopの境界を図解します。過去の場面は記載時点の記録です。';
}

/* November 16 11:33 follow-up */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1116-1133-scope",
    "stamp": "11.16 · 11:33 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "NVD: 9 NEW",
        "NVD: 10 UPDATED",
        "GHSA: 2 MALWARE"
      ],
      "heading": "OVERLAP / NOT INCIDENT COUNTS"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-16T02:33:00Z",
    "ja": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "09:00〜11:33の登録・確認窓。",
      "lede": "CloudPaste：公開共有リンクからWebDAV資格情報へ",
      "points": [
        "NVD新規9・改訂10。新規9件は改訂と重複",
        "GHSA公開2・改訂2は同一のmalware勧告",
        "新たな7論点と既存GMO記録の更新。全337論点は被害件数ではない"
      ]
    },
    "en": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "09:00–11:33 publication and review window.",
      "lede": "CloudPaste: public share links can expose WebDAV credentials",
      "points": [
        "NVD: 9 published and 10 modified; all 9 published records overlap",
        "GHSA: the same 2 malware advisories are published and modified",
        "7 added topics and a revised GMO record; 337 topics are not incident counts"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-16-1133/collection-summary.json"
      }
    ],
    "chapterBreak": true
  },
  {
    "id": "motion-1116-1133-webdav",
    "stamp": "11.16 · 11:33 JST",
    "visual": {
      "type": "packageBoundaries",
      "labels": [
        "SHARE LINK",
        "PUBLIC API",
        "DAV KEY",
        "STORAGE"
      ],
      "details": [
        "KNOWN SLUG",
        "NO LOGIN",
        "REVOKE / ROTATE",
        "AUDIT ACCESS"
      ],
      "heading": "CLOUDPASTE / SHARING AND STORAGE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-16T02:33:00Z",
    "ja": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "共有リンクとストレージ権限を分ける。",
      "lede": "CloudPaste：公開共有リンクからWebDAV資格情報へ",
      "points": [
        "公開slugを知る利用者からWebDAVの認証情報へ",
        "資格情報を取得すると、共有対象以外も権限の範囲で到達し得る",
        "リンク削除・鍵失効・アクセス調査をそれぞれ確認"
      ]
    },
    "en": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "Separate shared links from storage permissions.",
      "lede": "CloudPaste: public share links can expose WebDAV credentials",
      "points": [
        "Knowing a public slug can expose backing WebDAV credentials",
        "Storage access may extend beyond the shared file within the credentials’ permissions",
        "Check link removal, credential revocation and access investigation separately"
      ]
    },
    "sources": [
      {
        "name": "CVE-2026-129494 · NVD/CNA",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-129494"
      },
      {
        "name": "Developer / disclosure",
        "url": "https://github.com/ling-drag0n/CloudPaste/blob/282ea1c7fbbcd4fab40527664bf7479fd5bb922d/backend/src/routes/proxyLinkRoutes.js#L139-L167"
      }
    ]
  },
  {
    "id": "motion-1116-1133-jwt",
    "stamp": "11.16 · 11:33 JST",
    "visual": {
      "type": "agentPermissions",
      "centerLabel": "SEARCH API",
      "labels": [
        "USER",
        "FILTER",
        "JWT KEY",
        "MANAGER API"
      ],
      "details": [
        "LOGIN",
        "ALLOWLIST",
        "ROTATE",
        "REVOKE"
      ],
      "heading": "VOAPI / AUTHENTICATED INPUT TO SIGNING KEY"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-16T02:33:00Z",
    "ja": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "検索キーから署名鍵までの認可境界。",
      "lede": "VoAPI：検索キーのSQL注入からJWT署名鍵へ",
      "points": [
        "認証済み利用者がsearch[...]の列名へ入力",
        "CNA記録はSQL注入からHS256鍵とmanager JWT偽造を説明",
        "検索制限と署名鍵の更新・token失効は別の対応"
      ]
    },
    "en": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "Authorization boundaries from filter keys to signing keys.",
      "lede": "VoAPI: SQL injection in filter keys can expose a JWT signing key",
      "points": [
        "An authenticated user controls a search[...] column key",
        "The CNA record describes SQL injection, an HS256 key and forged manager JWTs",
        "Restricting search and rotating signing keys or invalidating tokens are separate actions"
      ]
    },
    "sources": [
      {
        "name": "CVE-2026-129540 · NVD/CNA",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-129540"
      },
      {
        "name": "Developer / disclosure",
        "url": "https://github.com/VoAPI/VoAPI/issues/78"
      }
    ]
  },
  {
    "id": "motion-1116-1133-comments",
    "stamp": "11.16 · 11:33 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "COMMENTS",
        "MENTIONS",
        "UPLOAD PATH"
      ],
      "details": [
        "ESCAPE HTML",
        "TREAT AS DATA",
        "RESTRICT FILES"
      ],
      "heading": "UNTRUSTED INPUT / SESSION AND FILE BOUNDARIES"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-16T02:33:00Z",
    "ja": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "表示される名前や返信はコードではない。",
      "lede": "forum-java・Bolo・EdgeChat：コメントとメンションの信頼境界",
      "points": [
        "forum-javaはログイン後の投稿と返信操作",
        "Boloはコメントと記事パスワード、EdgeChatは招待利用者名とメンション",
        "SSCMSの画像取込は登録済みアカウントからファイル読出し"
      ]
    },
    "en": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "Names and replies should remain data.",
      "lede": "forum-java, Bolo and EdgeChat: comment and mention trust boundaries",
      "points": [
        "forum-java requires an authenticated comment and a reply interaction",
        "Bolo concerns comments and article passwords; EdgeChat concerns invited-user mentions",
        "SSCMS image import can expose files to a registered account"
      ]
    },
    "sources": [
      {
        "name": "CVE-2026-129491 · NVD/CNA",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-129491"
      },
      {
        "name": "Developer / disclosure",
        "url": "https://github.com/Qbian61/forum-java/blob/63152c49c71ad8121bda6e9a03a7ba7dc39ae52c/forum-portal/src/main/resources/templates/include/comment-list.html#L56-L60"
      },
      {
        "name": "CVE-2026-129492 · NVD/CNA",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-129492"
      },
      {
        "name": "Developer / disclosure",
        "url": "https://github.com/bolo-blog/bolo-solo/blob/e0ab6b1f57a4ba66b4a42a7b6ceafb87c33290cc/src/main/java/org/b3log/solo/service/CommentMgmtService.java#L299-L306"
      },
      {
        "name": "CVE-2026-129493 · NVD/CNA",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-129493"
      },
      {
        "name": "Developer / disclosure",
        "url": "https://github.com/bolo-blog/bolo-solo/blob/e0ab6b1f57a4ba66b4a42a7b6ceafb87c33290cc/src/main/java/org/b3log/solo/processor/ArticleProcessor.java#L442-L478"
      },
      {
        "name": "CVE-2026-129541 · NVD/CNA",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-129541"
      },
      {
        "name": "Developer / disclosure",
        "url": "https://github.com/aozorae/Edgechat/blob/6719ca1a9d50c74285867f9c0e8209983391b8d5/frontend/src/components/chat/VditorComposerEditor.vue#L112-L117"
      },
      {
        "name": "CVE-2026-129539 · NVD/CNA",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-129539"
      },
      {
        "name": "Developer / disclosure",
        "url": "https://github.com/siteserver/cms/blob/09ab59b9dd422782d9e1fe54f05088645f7c93e7/src/SSCMS.Web/Controllers/Home/Common/Form/LayerImageUploadController.Submit.cs#L114-L130"
      }
    ]
  },
  {
    "id": "motion-1116-1133-malware",
    "stamp": "11.16 · 11:33 JST",
    "visual": {
      "type": "bundledLayers",
      "labels": [
        "NPM PACKAGE",
        "AFFECTED HOST",
        "TRUSTED HOST"
      ],
      "layers": [
        [
          "LOCKFILE",
          "CACHE",
          "ARTIFACT"
        ],
        [
          "ISOLATE",
          "INVESTIGATE",
          "REBUILD"
        ],
        [
          "REVOKE",
          "REISSUE",
          "AUDIT"
        ]
      ],
      "heading": "MALICIOUS PACKAGE / ISOLATE AND ROTATE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-16T02:33:00Z",
    "ja": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "配布物から端末、端末から鍵へ。",
      "lede": "npm不正パッケージ：対象2版とクリーン端末からの鍵更新",
      "points": [
        "@univerjs-pro/sheets-pivot-chart 1.5.0",
        "pmhq-dist-win-x64 9.0.2",
        "対象環境を隔離し、別の信頼できる端末から鍵を失効。削除だけで復旧完了にしない"
      ]
    },
    "en": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "From package artifacts to machines and credentials.",
      "lede": "Malicious npm packages: 2 exact versions and clean-device key rotation",
      "points": [
        "@univerjs-pro/sheets-pivot-chart 1.5.0",
        "pmhq-dist-win-x64 9.0.2",
        "Isolate affected environments and revoke keys from a separate trusted machine; removal alone does not prove recovery"
      ]
    },
    "sources": [
      {
        "name": "GHSA-h6jf-g8cj-x4v3",
        "url": "https://github.com/advisories/GHSA-h6jf-g8cj-x4v3"
      },
      {
        "name": "GHSA-xxrh-88wg-7qf4",
        "url": "https://github.com/advisories/GHSA-xxrh-88wg-7qf4"
      }
    ]
  },
  {
    "id": "motion-1116-1133-followup",
    "stamp": "11.16 · 11:33 JST",
    "visual": {
      "type": "firmwareFleet",
      "labels": [
        "CONTROL",
        "SSH / SERVE",
        "K8S PROXY",
        "RUNNING NODE",
        "GMO NOTICE"
      ],
      "details": [
        "0.29.7",
        "1.104.4+",
        "1.104.7+",
        "VERIFY UPDATE",
        "CONTACT ONLY"
      ],
      "heading": "CONTROL / NODE / RECOVERY ARE DISTINCT",
      "footer": "CHECK EACH COMPONENT / NO RECOVERY CLAIM"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-16T02:33:00Z",
    "ja": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "制御サーバーと各ノードは別々に更新。",
      "lede": "headscale 0.29.7とTailscale：制御サーバーとノードを別々に更新",
      "points": [
        "headscale 0.29.7だけではtailscaledの修正は適用されない",
        "SSH・ServeはTailscale 1.104.4以降、条件付きKubernetes proxyは1.104.7以降",
        "GMOの11/6補償個別連絡は支払完了・全面復旧の宣言ではない"
      ]
    },
    "en": {
      "kicker": "11/16 11:33 REVIEW",
      "title": "Update control servers and individual nodes separately.",
      "lede": "headscale 0.29.7 and Tailscale: update control servers and nodes separately",
      "points": [
        "headscale 0.29.7 alone does not apply node-side tailscaled fixes",
        "SSH and Serve require Tailscale 1.104.4 or later; the conditional Kubernetes proxy issue requires 1.104.7 or later",
        "GMO’s 11/6 compensation contact is not confirmation of payment completion or full recovery"
      ]
    },
    "sources": [
      {
        "name": "headscale 0.29.7",
        "url": "https://github.com/juanfont/headscale/releases/tag/v0.29.7"
      },
      {
        "name": "TS-2026-018",
        "url": "https://tailscale.com/security-bulletins#ts-2026-018"
      },
      {
        "name": "Tailscale findings and fixes",
        "url": "https://tailscale.com/blog/tailscale-ssh-findings-fixes"
      },
      {
        "name": "GMO · compensation notice",
        "url": "https://group.gmo/info/alert/20261106/"
      }
    ]
  }
]);
/* November 17 09:00 review */
window.CONTENT.scenes.push(...[
{
  "id": "motion-1117-scope",
  "stamp": "11.17 · 09:00 JST",
  "visual": {
    "type": "reviewScope",
    "labels": [
      "NVD: 348 NEW",
      "NVD: 1,395 UPDATED",
      "GHSA: 405 ENTRIES"
    ],
    "heading": "OVERLAP / NOT INCIDENT COUNTS"
  },
  "cue": "blip",
  "metric": null,
  "reviewCutoff": "2026-11-17T00:00:00Z",
  "ja": {
    "kicker": "11/18 09:00 REVIEW",
    "title": "11/16 11:33〜11/17 09:00の登録・確認窓。",
    "lede": "主要フレームワーク・MCP・Web基盤の改訂",
    "points": [
      "NVD公開348・改訂1,395。全公開件数は改訂と重複",
      "GHSA公開405件（reviewed 41・unreviewed 245・malware 119）",
      "新たな10論点を追加。累計347論点・実影響22事例を整理"
    ]
  },
  "en": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "11/16 11:33–11/17 09:00 publication and review window.",
    "lede": "Key web frameworks, MCP tools, and server boundary fixes",
    "points": [
      "NVD: 348 published and 1,395 modified; published records overlap",
      "GHSA: 405 advisories (41 reviewed, 245 unreviewed, 119 malware)",
      "10 new topic groups added; 347 topics are not incident counts"
    ]
  },
  "sources": [
    {
      "name": "Collection manifest",
      "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-17-0900/collection-summary.json"
    }
  ],
  "chapterBreak": true
},
{
  "id": "motion-1117-aiohttp",
  "stamp": "11.17 · 09:00 JST",
  "visual": {
    "type": "packageBoundaries",
    "labels": [
      "AIOHTTP",
      "EVENT LOOP",
      "BASE64 MULTIPART",
      "WEBSOCKET"
    ],
    "details": [
      "3.14.4",
      "STALL FIX",
      "MAX SIZE",
      "QUEUE CAP"
    ],
    "heading": "ASYNC LOOP AND RESOURCE BOUNDARIES"
  },
  "cue": "blip",
  "metric": null,
  "reviewCutoff": "2026-11-17T00:00:00Z",
  "ja": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "AIOHTTP 3.14.4：非同期ループとリソース境界の防御。",
    "lede": "add_domainワイルドカード照合多項式時間とBase64マルチパート制限迂回",
    "points": [
      "add_domain()の複数*によるHost照合でイベントループ停止（CVE-2026-128124）",
      "Base64マルチパートによるclient_max_size制限迂回（CVE-2026-128127）",
      "WebSocket受信キュー超過やupgradeバッファ蓄積など計9件に対処"
    ]
  },
  "en": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "AIOHTTP 3.14.4: Async event loop and resource boundary protections.",
    "lede": "Polynomial Host wildcard matching and Base64 multipart client_max_size bypass",
    "points": [
      "add_domain() wildcard Host matching stalled the async event loop (CVE-2026-128124)",
      "Base64 multipart payloads bypassed client_max_size upload constraints (CVE-2026-128127)",
      "WebSocket queue overflow, upgrade buffering, and parser replay across 9 CVEs fixed"
    ]
  },
  "sources": [
    {
      "name": "AIOHTTP 3.14.4",
      "url": "https://github.com/aio-libs/aiohttp/releases/tag/v3.14.4"
    },
    {
      "name": "GHSA-jm3w-gw2p-xjfj",
      "url": "https://github.com/aio-libs/aiohttp/security/advisories/GHSA-jm3w-gw2p-xjfj"
    }
  ]
},
{
  "id": "motion-1117-frontend",
  "stamp": "11.17 · 09:00 JST",
  "visual": {
    "type": "agentPermissions",
    "centerLabel": "FRAMEWORKS",
    "labels": [
      "SVELTEKIT",
      "NUXT",
      "NEXT.JS",
      "STATIC BUNDLE"
    ],
    "details": [
      "3.1.1",
      "4.6.4",
      "16.4.5",
      "SECRETS GUARD"
    ],
    "heading": "CLIENT BUNDLE AND ROUTING ISOLATION"
  },
  "cue": "blip",
  "metric": null,
  "reviewCutoff": "2026-11-17T00:00:00Z",
  "ja": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "フロントエンド：サーバー秘密情報の混入と経路迂回。",
    "lede": "SvelteKit 3.1.1、Nuxt 4.6.4、Next.js 16.4.5の境界修正",
    "points": [
      "SvelteKit：src/params.js経由でサーバー秘密情報がクライアントJSに混入（CVE-2026-128118）",
      "Nuxt：%2Fスラッシュエンコード要求がキャッチオール経路規則を迂回（CVE-2026-128071）",
      "Next.js：unstable_cache内のuse cache呼び出しにおける初回競合（CVE-2026-119790）"
    ]
  },
  "en": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "Frontend frameworks: Server secrets and route rule isolation.",
    "lede": "Boundary fixes in SvelteKit 3.1.1, Nuxt 4.6.4, and Next.js 16.4.5",
    "points": [
      "SvelteKit: server-only secrets leaked into client JS bundles via src/params.js (CVE-2026-128118)",
      "Nuxt: %2F encoded slashes bypassed catch-all routeRules security policies (CVE-2026-128071)",
      "Next.js: cross-request deduplication race in unstable_cache calling use cache (CVE-2026-119790)"
    ]
  },
  "sources": [
    {
      "name": "SvelteKit 3.1.1",
      "url": "https://github.com/sveltejs/kit/releases/tag/@sveltejs/kit@3.1.1"
    },
    {
      "name": "Nuxt 4.6.4",
      "url": "https://github.com/nuxt/nuxt/releases/tag/v4.6.4"
    },
    {
      "name": "Next.js 16.4.5",
      "url": "https://github.com/vercel/next.js/releases/tag/v16.4.5"
    }
  ]
},
{
  "id": "motion-1117-mcp",
  "stamp": "11.17 · 09:00 JST",
  "visual": {
    "type": "trustRenewal",
    "labels": [
      "MCP CLIENT",
      "POD REGEX",
      "CODE REVIEW",
      "DAEMONSET"
    ],
    "details": [
      "AI AGENT",
      "--SET HELM",
      "EXECSYNC",
      "CLUSTER ROOT"
    ],
    "heading": "MCP TOOL ARGUMENT AND COMMAND INJECTION"
  },
  "cue": "blip",
  "metric": null,
  "reviewCutoff": "2026-11-17T00:00:00Z",
  "ja": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "MCPサーバー：ツール引数注入によるクラスタ奪取とRCE。",
    "lede": "Kubeshark 53.4.0とcode-review-mcp-server 1.5.3の権限境界",
    "points": [
      "Kubeshark：pod_regexに--setを注入し特権DaemonSetイメージを偽装（CVE-2026-129236）",
      "Kubeshark：download_fileツールによる任意パス書込み（CVE-2026-129235）",
      "code-review：folderPath等の引数がexecSyncでシェル解釈されRCE（CVE-2026-68934）"
    ]
  },
  "en": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "MCP servers: Tool argument injection leading to cluster takeover.",
    "lede": "Privilege boundaries in Kubeshark 53.4.0 and code-review-mcp-server 1.5.3",
    "points": [
      "Kubeshark: pod_regex accepts injected --set Helm flags redirecting DaemonSet images (CVE-2026-129236)",
      "Kubeshark: unvalidated file destination writes in download_file MCP tool (CVE-2026-129235)",
      "code-review: unsanitized folderPath and branch strings interpolated in execSync (CVE-2026-68934)"
    ]
  },
  "sources": [
    {
      "name": "Kubeshark 53.4.0",
      "url": "https://github.com/kubeshark/kubeshark/releases/tag/v53.4.0"
    },
    {
      "name": "GHSA-8vf2-hxg5-crqh",
      "url": "https://github.com/kubeshark/kubeshark/security/advisories/GHSA-8vf2-hxg5-crqh"
    },
    {
      "name": "GHSA-jq3q-62jc-fqq9",
      "url": "https://github.com/Orcus2021/code-review-mcp-server/security/advisories/GHSA-jq3q-62jc-fqq9"
    }
  ]
},
{
  "id": "motion-1117-silverstripe",
  "stamp": "11.17 · 09:00 JST",
  "visual": {
    "type": "firmwareFleet",
    "labels": [
      "CMS DEV TASK",
      "WRITER OPTION",
      "INJECTOR",
      "CLASSNAME",
      "SECURITYADMIN"
    ],
    "details": [
      "6.2.13",
      "NO CONFIRM",
      "ARBITRARY INST",
      "RECORD TYPE",
      "AUTH BYPASS"
    ],
    "heading": "OBJECT INSTANTIATION AND CMS ACCESS ESCALATION"
  },
  "cue": "blip",
  "metric": null,
  "reviewCutoff": "2026-11-17T00:00:00Z",
  "ja": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "Silverstripe 6.2.13：開発タスク引数RCEと権限昇格。",
    "lede": "i18nTextCollectorTaskのwriter引数による任意クラスインスタンス化",
    "points": [
      "i18nタスクのwriter引数がDIに渡され任意オブジェクト生成とRCE（CVE-2026-91115）",
      "開発モードでは未認証アクセス可能、管理者誘導によるCSRF的な実行も可能",
      "ClassName改変（CVE-2026-91113）やSecurityAdmin権限昇格など計6件を修正"
    ]
  },
  "en": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "Silverstripe 6.2.13: Dev task writer RCE and privilege escalation.",
    "lede": "Arbitrary object instantiation via i18nTextCollectorTask writer option",
    "points": [
      "i18n task writer option passed to injector without validation, enabling RCE (CVE-2026-91115)",
      "Dev mode exposes the endpoint without authentication; admin can be induced via link",
      "ClassName tampering (CVE-2026-91113) and SecurityAdmin privilege escalation fixed"
    ]
  },
  "sources": [
    {
      "name": "Silverstripe 6.2.13",
      "url": "https://github.com/silverstripe/silverstripe-framework/releases/tag/6.2.13"
    },
    {
      "name": "GHSA-c94f-87xg-65wf",
      "url": "https://github.com/silverstripe/silverstripe-framework/security/advisories/GHSA-c94f-87xg-65wf"
    }
  ]
},
{
  "id": "motion-1117-parsers-malware",
  "stamp": "11.17 · 09:00 JST",
  "visual": {
    "type": "bundledLayers",
    "labels": [
      "MAIL-PARSER",
      "NLTK",
      "QBEE / DIRECTUS",
      "MALWARE NPM"
    ],
    "details": [
      "4.6.3",
      "3.10.4",
      "2026.41",
      "119 PACKAGES"
    ],
    "layers": [
      [
        "SAFE ATTACH",
        "SUBPROCESS PATH",
        "PREFIX SLASH",
        "LOCKFILE AUDIT"
      ],
      [
        "ISOLATE PARTS",
        "TRUSTED EXEC",
        "ROLE TAMPER",
        "REVOKE SECRETS"
      ],
      [
        "RESTORE SCAN",
        "SANDBOX ESCAPE",
        "ZIP SLIP FIX",
        "SEPARATE HOST"
      ]
    ],
    "heading": "PARSER RESILIENCE AND DEPENDENCY PURGE"
  },
  "cue": "blip",
  "metric": null,
  "reviewCutoff": "2026-11-17T00:00:00Z",
  "ja": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "メール・NLP解析の堅牢化と119件の不正パッケージ。",
    "lede": "mail-parser、NLTK、qbee-agent、Directusおよびnpm不正パッケージ",
    "points": [
      "mail-parser 4.6.3：不正添付ファイルによるバッチ保存中断を隔離（CVE-2026-129301）",
      "NLTK 3.10.4：Graphviz dotのPATHインジェクションを修正（CVE-2026-128134）",
      "mem0-mcp-server・quickwinston等npm不正パッケージ119件の削除と鍵更新"
    ]
  },
  "en": {
    "kicker": "11/17 09:00 REVIEW",
    "title": "Parser resilience and 119 malicious npm packages.",
    "lede": "Fixes in mail-parser, NLTK, qbee-agent, Directus, and npm malware isolation",
    "points": [
      "mail-parser 4.6.3: isolated MIME exceptions so subsequent attachments are saved (CVE-2026-129301)",
      "NLTK 3.10.4: enforce trusted execution chokepoints on Graphviz dot binaries (CVE-2026-128134)",
      "Purge 119 malicious npm packages (mem0-mcp-server, quickwinston) and rotate keys"
    ]
  },
  "sources": [
    {
      "name": "mail-parser 4.6.3",
      "url": "https://github.com/SpamScope/mail-parser/releases/tag/4.6.3"
    },
    {
      "name": "NLTK 3.10.4",
      "url": "https://github.com/nltk/nltk/releases/tag/v3.10.4"
    },
    {
      "name": "GHSA-57c9-vqf7-cxmv",
      "url": "https://github.com/advisories/GHSA-57c9-vqf7-cxmv"
    }
  ]
}
]);
/* November 18 09:00 review */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-1118-scope",
    "stamp": "11.18 · 09:00 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "NVD: 1,230 NEW",
        "NVD: 2,390 UPDATED",
        "GHSA: 701 ENTRIES"
      ],
      "heading": "OVERLAP / NOT INCIDENT COUNTS"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-18T00:00:00Z",
    "ja": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "11/17 09:00〜11/18 09:00の登録・確認窓。",
      "lede": "SAML認証・分散P2P・AI可観測性・フレームワーク境界の改訂",
      "points": [
        "NVD公開1,230件・改訂2,390件。公開件数は改訂と重複",
        "GHSA公開701件（reviewed 11・unreviewed 564・malware 126）",
        "新たな10論点を追加。累計357論点・実影響22事例を維持"
      ]
    },
    "en": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "11/17 09:00–11/18 09:00 publication and review window.",
      "lede": "SAML authentication, P2P networking, AI observability, and framework boundaries",
      "points": [
        "NVD: 1,230 published and 2,390 modified; published records overlap",
        "GHSA: 701 advisories (11 reviewed, 564 unreviewed, 126 malware)",
        "10 new topic groups added; 357 topics are not incident counts"
      ]
    },
    "sources": [
      {
        "name": "Collection manifest",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-18-0900/collection-summary.json"
      }
    ],
    "chapterBreak": true
  },
  {
    "id": "motion-1118-saml-auth",
    "stamp": "11.18 · 09:00 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "SIMPLESAMLPHP",
        "EGROUPWARE",
        "CIRCUTOR SCADA",
        "RUCIO TOKEN"
      ],
      "details": [
        "HTTP ARTIFACT",
        "IDP SELECTION",
        "JWT SIGNATURE",
        "AUTH BYPASS"
      ],
      "heading": "AUTHENTICATION AND ASSERTION BINDING RECOVERY"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-18T00:00:00Z",
    "ja": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "SAML認証・SCADAにおける署名検証とIdP検証の不備。",
      "lede": "SimpleSAMLphp 6.2.4、EGroupware、CIRCUTOR SCADA、Rucioの認証境界",
      "points": [
        "SimpleSAMLphp：HTTP-Artifact署名検証で埋め込みResponseのIssuer未拘束（CVE-2026-110782）",
        "EGroupware：未検証の$_REQUEST['idp']を渡しIdP選択を攻撃者が誘導可能（CVE-2026-63672）",
        "CIRCUTOR SCADA（CVE-2026-120387）とRucio（CVE-2026-100397）の未認証トークン検証迂回"
      ]
    },
    "en": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "Signature validation and IdP selection flaws in SAML and SCADA.",
      "lede": "Authentication boundary fixes in SimpleSAMLphp 6.2.4, EGroupware, CIRCUTOR, and Rucio",
      "points": [
        "SimpleSAMLphp: unsigned embedded Response bypasses HTTP-Artifact verification (CVE-2026-110782)",
        "EGroupware: user-controlled $_REQUEST['idp'] redirects SAML authentication (CVE-2026-63672)",
        "CIRCUTOR SCADA (CVE-2026-120387) and Rucio (CVE-2026-100397) token validation bypasses"
      ]
    },
    "sources": [
      {
        "name": "GHSA-r7hw-jx6r-756g",
        "url": "https://github.com/simplesamlphp/saml2/security/advisories/GHSA-r7hw-jx6r-756g"
      },
      {
        "name": "GHSA-pr4x-6fj4-gm4h",
        "url": "https://github.com/EGroupware/egroupware/security/advisories/GHSA-pr4x-6fj4-gm4h"
      }
    ]
  },
  {
    "id": "motion-1118-libp2p-next",
    "stamp": "11.18 · 09:00 JST",
    "visual": {
      "type": "packageBoundaries",
      "labels": [
        "LIBP2P GOSSIP",
        "LIBP2P CRYPTO",
        "NEXT.JS 16.4.5",
        "STREAM METADATA"
      ],
      "details": [
        "UNBOUNDED MAP",
        "DER ASN1 LOOP",
        "NESTED CACHE",
        "ROOT PARAM LEAK"
      ],
      "heading": "ASYNC EVENT LOOP INTEGRITY AND CACHE BOUNDARIES"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-18T00:00:00Z",
    "ja": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "libp2pのイベントループ停止・Next.jsのネストキャッシュ露出。",
      "lede": "js-libp2pのDoS対策とNext.js 16.4.5の階層化キャッシュ分離",
      "points": [
        "libp2p gossipsub：購読RPCの無制限受け入れによるtopicsマップ肥大化DoS（CVE-2026-119793）",
        "libp2p crypto：ASN.1 DERデコーダの細工長による4〜5秒の同期ループ停止（CVE-2026-110789）",
        "Next.js：ネストされた'use cache'における遅延内部ストリームメタデータ漏洩（CVE-2026-119351）"
      ]
    },
    "en": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "libp2p event loop exhaustion and Next.js nested cache leak.",
      "lede": "DoS mitigations in js-libp2p and hierarchical cache isolation in Next.js 16.4.5",
      "points": [
        "libp2p gossipsub: unbounded topics map growth via unthrottled subscription RPCs (CVE-2026-119793)",
        "libp2p crypto: ASN.1 DER decoder unbounded synchronous loop blocking event loop (CVE-2026-110789)",
        "Next.js: cross-root-parameter cache leak in nested 'use cache' functions (CVE-2026-119351)"
      ]
    },
    "sources": [
      {
        "name": "GHSA-x2vm-cf3p-m2w8",
        "url": "https://github.com/libp2p/js-libp2p/security/advisories/GHSA-x2vm-cf3p-m2w8"
      },
      {
        "name": "GHSA-rvfr-cqwq-rc4j",
        "url": "https://github.com/libp2p/js-libp2p/security/advisories/GHSA-rvfr-cqwq-rc4j"
      },
      {
        "name": "Next.js 16.4.5",
        "url": "https://github.com/vercel/next.js/releases/tag/v16.4.5"
      }
    ]
  },
  {
    "id": "motion-1118-ai-arize",
    "stamp": "11.18 · 09:00 JST",
    "visual": {
      "type": "agentPermissions",
      "labels": [
        "ARIZE PHOENIX",
        "CHAT TEMPLATE",
        "AWS JDBC",
        "CACHE POISON"
      ],
      "details": [
        "FORMAT STRING",
        "SECRET LEAK",
        "DESERIALIZE",
        "4.0.1 PATCH"
      ],
      "heading": "AI OBSERVABILITY SECRETS AND DRIVER DESERIALIZATION"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-18T00:00:00Z",
    "ja": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "AI可観測性基盤の秘密情報漏洩とJDBCデシリアライズRCE。",
      "lede": "Arize Phoenix 15.7.0とAWS Advanced JDBC Wrapper 4.0.1の修正",
      "points": [
        "Phoenix：applyChatTemplateにおける書式文字列注入で環境変数・暗号鍵が露出（CVE-2026-53998）",
        "AWS Advanced JDBC Wrapper：キャッシュ汚染経由のJava直列化復元RCE（CVE-2026-14265）",
        "AIプロンプト評価基盤およびクラウドドメイン接続ドライバの最新版更新"
      ]
    },
    "en": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "AI observability secret disclosure and JDBC deserialization RCE.",
      "lede": "Security fixes in Arize Phoenix 15.7.0 and AWS Advanced JDBC Wrapper 4.0.1",
      "points": [
        "Phoenix: format string injection in applyChatTemplate leaks server secrets (CVE-2026-53998)",
        "AWS Advanced JDBC Wrapper: cache-poisoning triggered Java deserialization RCE (CVE-2026-14265)",
        "Mandatory upgrade of AI evaluation endpoints and cloud database connection drivers"
      ]
    },
    "sources": [
      {
        "name": "GHSA-gfv3-m769-5xm3",
        "url": "https://github.com/Arize-ai/phoenix/security/advisories/GHSA-gfv3-m769-5xm3"
      },
      {
        "name": "GHSA-c5q4-97jw-jggh",
        "url": "https://github.com/aws/aws-advanced-jdbc-wrapper/security/advisories/GHSA-c5q4-97jw-jggh"
      }
    ]
  },
  {
    "id": "motion-1118-curator-qbee",
    "stamp": "11.18 · 09:00 JST",
    "visual": {
      "type": "firmwareFleet",
      "labels": [
        "CURATOR SVG",
        "TENANT PICKER",
        "QBEE AGENT",
        "SYMLINK LPE"
      ],
      "details": [
        "STORED XSS",
        "CROSS TENANT",
        "CREATEFILE",
        "2026.27"
      ],
      "heading": "MULTI-TENANT MEDIA INTEGRITY AND DEVICE AGENT ESCALATION"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-18T00:00:00Z",
    "ja": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "メディア管理のテナント分離・SVG XSSとエージェント権限昇格。",
      "lede": "Filament Curatorとqbee-agent 2026.27の修正",
      "points": [
        "Curator：非サニタイズSVGのインライン配信による格納型XSS修正（CVE-2026-69241）",
        "Curator：ピッカー検索クエリでのテナント制約欠落による他テナント媒体情報露出（CVE-2026-63389）",
        "qbee-agent：createFileヘルパーのシンボリックリンク追従によるローカル権限昇格修正（CVE-2026-62336）"
      ]
    },
    "en": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "Multi-tenant media isolation, SVG XSS, and device agent escalation.",
      "lede": "Security fixes in Filament Curator and qbee-agent 2026.27",
      "points": [
        "Curator: stored XSS mitigated by sanitizing inline SVG asset responses (CVE-2026-69241)",
        "Curator: picker search omitting tenant scopes leaked cross-tenant metadata (CVE-2026-63389)",
        "qbee-agent: symlink traversal in createFile helper allowed local root escalation (CVE-2026-62336)"
      ]
    },
    "sources": [
      {
        "name": "GHSA-8vm9-f75m-5h2m",
        "url": "https://github.com/awcodes/filament-curator/security/advisories/GHSA-8vm9-f75m-5h2m"
      },
      {
        "name": "GHSA-xhv5-8fpq-g7hf",
        "url": "https://github.com/qbee-io/qbee-agent/security/advisories/GHSA-xhv5-8fpq-g7hf"
      }
    ]
  },
  {
    "id": "motion-1118-npm-malware",
    "stamp": "11.18 · 09:00 JST",
    "visual": {
      "type": "bundledLayers",
      "labels": [
        "NULLZERO/URLCAT",
        "JSON-ASYNCAPI",
        "FCM-GPS-DB",
        "MALWARE NPM"
      ],
      "details": [
        "TYPOSQUAT",
        "DEV ENVIRONMENT",
        "DATA THEFT",
        "126 PACKAGES"
      ],
      "layers": [
        [
          "URLCAT CLONE",
          "ASYNCAPI CLONE",
          "CONFIG SCRAPE",
          "REVOKE SECRETS"
        ],
        [
          "PREINSTALL HOOK",
          "ENV EXFILTRATION",
          "CREDENTIAL SWEEP",
          "LOCKFILE LOCKDOWN"
        ],
        [
          "CONTAINER PURGE",
          "REGISTRY QUARANTINE",
          "KEY ROTATION",
          "HOST INTEGRITY"
        ]
      ],
      "heading": "SUPPLY CHAIN MALWARE QUARANTINE AND CREDENTIAL INVALIDATION"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-18T00:00:00Z",
    "ja": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "開発環境を狙う126件のnpm不正パッケージ隔離と鍵失効。",
      "lede": "@nullzero/urlcatやjson-asyncapiなどタイポスクワッティングと認証情報窃取",
      "points": [
        "正規パッケージ名やユーティリティを模倣したnpm不正パッケージ126件の公表と隔離",
        "インストール時フックによるローカル環境変数・クラウド認証情報・SSH鍵の収集・外部送信",
        "影響パッケージを即時アンインストールし、開発者トークン・APIキーの無効化と再発行を実施"
      ]
    },
    "en": {
      "kicker": "11/18 09:00 REVIEW",
      "title": "Quarantine of 126 malicious npm packages and credential invalidation.",
      "lede": "Typosquatting and credential harvesting via @nullzero/urlcat, json-asyncapi, and others",
      "points": [
        "Isolation of 126 malicious npm packages imitating utility and API libraries",
        "Preinstall hooks designed to harvest environment variables, cloud secrets, and SSH keys",
        "Immediate uninstallation, package removal, and revocation/rotation of developer credentials"
      ]
    },
    "sources": [
      {
        "name": "GHSA-8x4p-wc99-jvgr",
        "url": "https://github.com/advisories/GHSA-8x4p-wc99-jvgr"
      },
      {
        "name": "GHSA-cxwc-2pvw-6q7w",
        "url": "https://github.com/advisories/GHSA-cxwc-2pvw-6q7w"
      }
    ]
  }
]);
/* November 22 KEV review */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-kev-1122-catalog",
    "stamp": "11.22 · 06:34 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "1,781 BASELINE",
        "9 NEW CVE IDs",
        "1,790 TOTAL"
      ],
      "heading": "KEV CATALOG COMPARISON"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:34:41Z",
    "ja": {
      "kicker": "CISA KEV",
      "title": "前回保存版との差分",
      "lede": "前回保存版1,781件と最新版1,790件を照合。",
      "points": [
        "追加9件を製品別に確認します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Catalog comparison",
      "lede": "Compared 1,781 baseline entries with 1,790 current entries.",
      "points": [
        "Review the 9 additions by product."
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ],
    "chapterBreak": true
  },
  {
    "id": "motion-kev-1122-nov20",
    "stamp": "11.22 · 06:34 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "ROLLER / VCENTER",
        "NETWEAVER",
        "EXPRESSWAY"
      ],
      "details": ["NOV 23", "NOV 23", "NOV 23"],
      "heading": "NOV 20 LISTINGS"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:34:41Z",
    "ja": {
      "kicker": "CISA KEV",
      "title": "11月20日の追加4件",
      "lede": "Roller、vCenter、NetWeaver、Expresswayを確認。",
      "points": [
        "カタログ上の対応期限は4件とも11月23日です。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Four November 20 listings",
      "lede": "Check Roller, vCenter, NetWeaver, and Expressway.",
      "points": [
        "The catalog lists November 23 for all four."
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ]
  },
  {
    "id": "motion-kev-1122-nov18",
    "stamp": "11.22 · 06:34 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "DSM / REDCAP",
        "AXIS",
        "LITELLM"
      ],
      "heading": "NOV 18 LISTINGS"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:34:41Z",
    "ja": {
      "kicker": "CISA KEV",
      "title": "11月18日の追加4件",
      "lede": "DSM、REDCap、Axis、LiteLLMが掲載されました。",
      "points": [
        "LiteLLMの期限は12月2日。ほかの3件は11月21日です。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Four November 18 listings",
      "lede": "The catalog lists DSM, REDCap, Axis, and LiteLLM.",
      "points": [
        "The deadline listed for LiteLLM is December 2. The other three list November 21."
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ]
  },
  {
    "id": "motion-kev-1122-baseline",
    "stamp": "11.22 · 06:34 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "PUPPET ENTERPRISE",
        "NOV 17",
        "DEC 1"
      ],
      "heading": "CATALOG DATE AND BASELINE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:34:41Z",
    "ja": {
      "kicker": "CISA KEV",
      "title": "保存版から見つかったPuppet Enterprise",
      "lede": "登録日は11月17日。対応期限は12月1日です。",
      "points": [
        "日付で絞らず、保存原本とCVE IDを照合します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Puppet Enterprise in the catalog diff",
      "lede": "Listed November 17 with a December 1 deadline.",
      "points": [
        "Compare CVE IDs with the saved baseline."
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ]
  },
  {
    "id": "motion-kev-1122-inventory",
    "stamp": "11.22 · 06:34 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "ASSET",
        "VERSION",
        "EXPOSURE"
      ],
      "details": ["IDENTIFY", "CHECK", "PRIORITIZE"],
      "heading": "INVENTORY AND TRIAGE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:34:41Z",
    "ja": {
      "kicker": "CISA KEV",
      "title": "資産台帳と外部公開を照合",
      "lede": "製品、稼働版、外部公開の有無を確認します。",
      "points": [
        "公開資産は侵害調査の要否も判断します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Check inventory and exposure",
      "lede": "Identify the product, installed version, and internet exposure.",
      "points": [
        "Assess whether exposed assets need compromise triage."
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ]
  },
  {
    "id": "motion-kev-1122-response",
    "stamp": "11.22 · 06:34 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "VENDOR GUIDANCE",
        "APPLY",
        "VERIFY"
      ],
      "details": ["READ", "APPLY", "VERIFY"],
      "heading": "REMEDIATION AND VERIFICATION"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:34:41Z",
    "ja": {
      "kicker": "CISA KEV",
      "title": "提供元の案内に沿って対処",
      "lede": "提供元の案内で対象版と対策手順を確認します。",
      "points": [
        "対策後は稼働版と公開範囲を検証します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Apply vendor guidance",
      "lede": "Use the vendor guidance to identify affected versions and mitigations.",
      "points": [
        "After remediation, verify the deployed version and exposure."
      ]
    },
    "sources": [
      {
        "name": "CISA Known Exploited Vulnerabilities Catalog",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ]
  }
]);
/* November 22 NVD and GHSA review */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-nvd-ghsa-1122-scope",
    "stamp": "11.22 · 06:45 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "NVD CVE IDs",
        "GHSA IDs",
        "SHARED CVEs"
      ],
      "heading": "PUBLICATION AND REVISION"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:45:00Z",
    "ja": {
      "kicker": "NVD / GHSA",
      "title": "公開・改訂をIDで照合",
      "lede": "集計はDBの記録数です。",
      "points": [
        "NVDの公開2,901件は改訂5,200件に含まれます。",
        "GHSAの公開3,674件も改訂4,092件に含まれます。"
      ]
    },
    "en": {
      "kicker": "NVD / GHSA",
      "title": "Match publications and revisions by ID",
      "lede": "The figures count database records.",
      "points": [
        "All 2,901 NVD publications also appear among the 5,200 revisions.",
        "All 3,674 GHSA publications also appear among the 4,092 revisions."
      ]
    },
    "sources": [
      {
        "name": "Collection metadata",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-22-0645/collection-summary.json"
      }
    ],
    "chapterBreak": true
  },
  {
    "id": "motion-nvd-ghsa-1122-vcenter",
    "stamp": "11.22 · 06:45 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "VCENTER",
        "EXPOSURE",
        "TRIAGE"
      ],
      "heading": "VCENTER REMEDIATION",
      "details": [
        "MATCH BRANCH",
        "LIMIT ACCESS",
        "CHECK LOGS"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:45:00Z",
    "ja": {
      "kicker": "NVD / GHSA",
      "title": "vCenterを系列ごとに更新",
      "lede": "既存のKEV項目に修正版を追記しました。",
      "points": [
        "稼働中の製品と系列を提供元の対応表で照合します。",
        "外部公開資産の侵害調査も進めます。"
      ]
    },
    "en": {
      "kicker": "NVD / GHSA",
      "title": "Verify the vCenter release branch",
      "lede": "The existing KEV entry now lists fixed versions.",
      "points": [
        "Check the installed product and release branch against the vendor matrix.",
        "Triage internet-facing assets for compromise."
      ]
    },
    "sources": [
      {
        "name": "CVE-2026-123890",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-123890"
      },
      {
        "name": "Maintainer guidance",
        "url": "https://support.broadcom.com/web/ecx/support-content-notification/-/external/content/SecurityAdvisories/0/39495"
      }
    ]
  },
  {
    "id": "motion-nvd-ghsa-1122-git-lfs",
    "stamp": "11.22 · 06:45 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "WORKSTATION",
        "CI IMAGE",
        "INSTALLED LFS"
      ],
      "heading": "CHECK EVERY INSTALLATION"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:45:00Z",
    "ja": {
      "kicker": "NVD / GHSA",
      "title": "Git LFSを端末とCIで照合",
      "lede": "管理台帳にGit LFSの稼働版を記録します。",
      "points": [
        "対象の3系を3.8.1以降へ更新します。",
        "CIイメージに同梱された版も確認します。"
      ]
    },
    "en": {
      "kicker": "NVD / GHSA",
      "title": "Check Git LFS in workstations and CI",
      "lede": "Record the installed Git LFS version in your inventory.",
      "points": [
        "Update affected 3.x installations to 3.8.1 or later.",
        "Check the binaries bundled in CI images."
      ]
    },
    "sources": [
      {
        "name": "GHSA-x72p-hmqp-46hw",
        "url": "https://github.com/advisories/GHSA-x72p-hmqp-46hw"
      },
      {
        "name": "Maintainer guidance",
        "url": "https://github.com/git-lfs/git-lfs/releases/tag/v3.8.1"
      }
    ]
  },
  {
    "id": "motion-nvd-ghsa-1122-mcp",
    "stamp": "11.22 · 06:45 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "PYTHON SDK",
        "OAUTH ISSUER",
        "CREDENTIALS"
      ],
      "heading": "MCP OAUTH CHECKS",
      "details": [
        "UPGRADE",
        "CONFIGURE",
        "REVIEW"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:45:00Z",
    "ja": {
      "kicker": "NVD / GHSA",
      "title": "MCPは依存更新とissuer設定を確認",
      "lede": "修正リリースを導入し、信頼する発行者を明示します。",
      "points": [
        "mcpの稼働版と利用プロバイダーを確認します。",
        "誤送信が疑われる認証情報は調査し、失効・再発行します。"
      ]
    },
    "en": {
      "kicker": "NVD / GHSA",
      "title": "Update the MCP dependency and configure the issuer",
      "lede": "Install the appropriate release and set the trusted issuer.",
      "points": [
        "Verify the installed mcp version and OAuth provider.",
        "Investigate and rotate credentials if misdelivery is suspected."
      ]
    },
    "sources": [
      {
        "name": "GHSA-qx49-fqc8-xw99",
        "url": "https://github.com/advisories/GHSA-qx49-fqc8-xw99"
      },
      {
        "name": "Maintainer guidance",
        "url": "https://github.com/modelcontextprotocol/python-sdk/security/advisories/GHSA-qx49-fqc8-xw99"
      }
    ]
  },
  {
    "id": "motion-nvd-ghsa-1122-services",
    "stamp": "11.22 · 06:45 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "TOMCAT",
        "NATS MQTT",
        "VERIFY"
      ],
      "heading": "CHECK DEPLOYMENT CONFIGURATION"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:45:00Z",
    "ja": {
      "kicker": "NVD / GHSA",
      "title": "TomcatとNATSの公開設定を確認",
      "lede": "稼働版を提供元の修正版と照合します。",
      "points": [
        "Tomcatではリダイレクト設定を確認します。",
        "NATSではMQTTリスナーの公開範囲を確認します。"
      ]
    },
    "en": {
      "kicker": "NVD / GHSA",
      "title": "Check exposure in Tomcat and NATS",
      "lede": "Compare deployed versions with the maintainer guidance.",
      "points": [
        "Review Tomcat redirect configuration.",
        "Check which networks can reach NATS MQTT listeners."
      ]
    },
    "sources": [
      {
        "name": "CVE-2026-118028",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-118028"
      },
      {
        "name": "Maintainer guidance",
        "url": "https://tomcat.apache.org/security-11.html"
      },
      {
        "name": "GHSA-r72h-j7qq-v6qg",
        "url": "https://github.com/advisories/GHSA-r72h-j7qq-v6qg"
      },
      {
        "name": "Maintainer guidance",
        "url": "https://github.com/nats-io/nats-server/security/advisories/GHSA-r72h-j7qq-v6qg"
      }
    ]
  },
  {
    "id": "motion-nvd-ghsa-1122-withdrawn",
    "stamp": "11.22 · 06:45 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "GHSA",
        "STATUS",
        "SCANNER"
      ],
      "heading": "ADVISORY STATUS CORRECTION",
      "details": [
        "CHECK ID",
        "WITHDRAWN",
        "REFRESH"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T21:45:00Z",
    "ja": {
      "kicker": "NVD / GHSA",
      "title": "picomatchの撤回を依存管理へ反映",
      "lede": "GHSAの改訂には、勧告の撤回や状態変更も含まれます。",
      "points": [
        "撤回済みの勧告を識別子で照合します。",
        "依存関係ツールのデータを更新します。"
      ]
    },
    "en": {
      "kicker": "NVD / GHSA",
      "title": "Reflect the picomatch withdrawal in dependency tracking",
      "lede": "GHSA revisions can include withdrawals and status changes.",
      "points": [
        "Confirm the withdrawn advisory by ID.",
        "Refresh data in your dependency scanner."
      ]
    },
    "sources": [
      {
        "name": "GHSA-fc5q-39xc-vjpf",
        "url": "https://github.com/advisories/GHSA-fc5q-39xc-vjpf"
      }
    ]
  }
]);
/* November 22 GHSA malware follow-up */
window.CONTENT.scenes.push(...[
  {
    "id": "motion-malware-1122-window",
    "stamp": "11.22 · 07:50 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "336 PUBLISHED",
        "360 REVISED",
        "24 REVISION ONLY"
      ],
      "heading": "GHSA MALWARE RESPONSE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T22:50:00Z",
    "ja": {
      "kicker": "GHSA MALWARE",
      "title": "公開・改訂の重複を確認",
      "lede": "公開336件はすべて改訂360件に含まれます。",
      "points": [
        "改訂だけに現れた勧告は24件です。"
      ]
    },
    "en": {
      "kicker": "GHSA MALWARE",
      "title": "Compare publication and revision windows",
      "lede": "All 336 publications reappear among the 360 revisions.",
      "points": [
        "24 advisories appeared only in revisions."
      ]
    },
    "sources": [
      {
        "name": "GHSA malware collection metadata",
        "url": "https://github.com/yomiplush/2026-world-is-a-fuck-incident/blob/main/data/2026-11-22-0750/collection-summary.json"
      }
    ],
    "chapterBreak": true
  },
  {
    "id": "motion-malware-1122-python",
    "stamp": "11.22 · 07:50 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "FIND VERSION",
        "ISOLATE",
        "REVOKE"
      ],
      "heading": "GHSA MALWARE RESPONSE",
      "details": [
        "CHECK",
        "CONTAIN",
        "VERIFY"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T22:50:00Z",
    "ja": {
      "kicker": "GHSA MALWARE",
      "title": "agent-frameworkの導入履歴",
      "lede": "対象版が見つかった環境は隔離します。",
      "points": [
        "安全な端末から到達可能な資格情報を失効します。"
      ]
    },
    "en": {
      "kicker": "GHSA MALWARE",
      "title": "Check agent-framework installation history",
      "lede": "Isolate environments where affected releases were installed.",
      "points": [
        "Revoke reachable credentials from a clean system."
      ]
    },
    "sources": [
      {
        "name": "GHSA-764m-3ppc-5m73",
        "url": "https://github.com/advisories/GHSA-764m-3ppc-5m73"
      }
    ]
  },
  {
    "id": "motion-malware-1122-vant",
    "stamp": "11.22 · 07:50 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "LOCKFILES",
        "HISTORICAL CI",
        "MIRRORS"
      ],
      "heading": "GHSA MALWARE RESPONSE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T22:50:00Z",
    "ja": {
      "kicker": "GHSA MALWARE",
      "title": "Vantは過去のビルドも対象",
      "lede": "現在の依存関係とCI履歴を照合します。",
      "points": [
        "キャッシュとミラーに対象版が残っていないか確認します。"
      ]
    },
    "en": {
      "kicker": "GHSA MALWARE",
      "title": "Review historical Vant builds",
      "lede": "Compare current dependencies with historical CI runs.",
      "points": [
        "Check caches and mirrors for affected releases."
      ]
    },
    "sources": [
      {
        "name": "GHSA-j2hq-r459-pg6f",
        "url": "https://github.com/advisories/GHSA-j2hq-r459-pg6f"
      }
    ]
  },
  {
    "id": "motion-malware-1122-wppconnect",
    "stamp": "11.22 · 07:50 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "ISOLATE HOST",
        "END SESSIONS",
        "REVIEW ACCESS"
      ],
      "heading": "GHSA MALWARE RESPONSE",
      "details": [
        "CHECK",
        "CONTAIN",
        "VERIFY"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T22:50:00Z",
    "ja": {
      "kicker": "GHSA MALWARE",
      "title": "WPPConnectのセッションを確認",
      "lede": "対象環境を隔離してセッションを無効化します。",
      "points": [
        "連携端末・アカウントの履歴を点検します。"
      ]
    },
    "en": {
      "kicker": "GHSA MALWARE",
      "title": "Review WPPConnect sessions",
      "lede": "Isolate affected deployments and invalidate sessions.",
      "points": [
        "Review linked devices and account activity."
      ]
    },
    "sources": [
      {
        "name": "GHSA-96hm-h5v4-92fq",
        "url": "https://github.com/advisories/GHSA-96hm-h5v4-92fq"
      },
      {
        "name": "GHSA-rj96-rg6c-9hw8",
        "url": "https://github.com/advisories/GHSA-rj96-rg6c-9hw8"
      }
    ]
  },
  {
    "id": "motion-malware-1122-fedfub",
    "stamp": "11.22 · 07:50 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "CI RUNNERS",
        "PUBLISH TOKENS",
        "AUDIT RELEASES"
      ],
      "heading": "GHSA MALWARE RESPONSE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T22:50:00Z",
    "ja": {
      "kicker": "GHSA MALWARE",
      "title": "npm公開権限を点検",
      "lede": "対象パッケージを導入したCIを隔離します。",
      "points": [
        "公開トークンを失効し、意図しない公開を調べます。"
      ]
    },
    "en": {
      "kicker": "GHSA MALWARE",
      "title": "Audit package publishing access",
      "lede": "Isolate CI runners that installed the affected packages.",
      "points": [
        "Revoke publishing tokens and review unexpected releases."
      ]
    },
    "sources": [
      {
        "name": "GHSA-vwr8-p7j8-qqxg",
        "url": "https://github.com/advisories/GHSA-vwr8-p7j8-qqxg"
      },
      {
        "name": "GHSA-m77j-jgx5-q3j7",
        "url": "https://github.com/advisories/GHSA-m77j-jgx5-q3j7"
      }
    ]
  },
  {
    "id": "motion-malware-1122-solders",
    "stamp": "11.22 · 07:50 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "MATCH PACKAGE",
        "ISOLATE",
        "REVIEW KEYS"
      ],
      "heading": "GHSA MALWARE RESPONSE",
      "details": [
        "CHECK",
        "CONTAIN",
        "VERIFY"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-21T22:50:00Z",
    "ja": {
      "kicker": "GHSA MALWARE",
      "title": "solders-utilsは名前と版で照合",
      "lede": "該当した環境のAPIキーとウォレットの露出を確認します。",
      "points": [
        "安全な端末から提供元の対応手順を確認します。"
      ]
    },
    "en": {
      "kicker": "GHSA MALWARE",
      "title": "Match the solders-utils package and release",
      "lede": "Check API keys and wallet secrets accessible to affected systems.",
      "points": [
        "Consult provider incident response guidance from a clean system."
      ]
    },
    "sources": [
      {
        "name": "GHSA-fqqj-fprv-g8qf",
        "url": "https://github.com/advisories/GHSA-fqqj-fprv-g8qf"
      }
    ]
  }
]);
window.CONTENT.scenes.push(...[
  {
    "id": "motion-kev-1126-overview",
    "stamp": "11.26 · 12:35 JST",
    "chapterBreak": true,
    "visual": {
      "type": "reviewScope",
      "labels": [
        "KEV 2026.11.25",
        "+15 ENTRIES",
        "DUE 11/26–12/09"
      ],
      "heading": "CISA KEV NOV 26 UPDATE"
    },
    "cue": "alarm",
    "metric": {
      "val": "+15",
      "label": {
        "ja": "CISA KEV 追加（計1,805件）",
        "en": "CISA KEV additions (1,805 total)"
      }
    },
    "reviewCutoff": "2026-11-26T03:35:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026.11.25",
      "title": "KEVに15件追加、計1,805件へ",
      "lede": "11月23日〜25日にかけてDrupal、Mitel、HPE Juniper、Danfossなど15件が追加されました。",
      "points": [
        "前回保存版（1,790件）からのID差分で15件を確認。",
        "期限が11/26〜11/28の公開資産から優先して稼働版を照合します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026.11.25",
      "title": "15 entries added to CISA KEV (1,805 total)",
      "lede": "Fifteen vulnerabilities across Drupal, Mitel, HPE Juniper, Danfoss, and others were added between Nov 23 and Nov 25.",
      "points": [
        "Verified as a 15-ID delta from the previous 1,790-entry snapshot.",
        "Prioritize internet-facing assets with Nov 26–28 remediation due dates."
      ]
    },
    "sources": [
      {
        "name": "CISA KEV Catalog (2026.11.25)",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ]
  },
  {
    "id": "motion-kev-1126-drupal",
    "stamp": "11.26 · 12:35 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "DRUPAL CORE",
        "SA-CORE-2026-017",
        "DUE 2026-11-27"
      ],
      "heading": "DRUPAL CORE RCE",
      "details": [
        "INVENTORY",
        "PATCH",
        "TRIAGE"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-26T03:35:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026-11-24",
      "title": "Drupal CoreのRCE（CVE-2026-132165）",
      "lede": "公開Webサイトで稼働するDrupal Coreの版とSA-CORE-2026-017の適用状態を確認します。",
      "points": [
        "CISAカタログ上の対応期限は2026-11-27です。",
        "パッチ適用とあわせて公開環境の侵害痕跡を点検します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026-11-24",
      "title": "Drupal Core RCE (CVE-2026-132165)",
      "lede": "Verify running Drupal Core versions and apply SA-CORE-2026-017 on exposed web properties.",
      "points": [
        "Listed CISA remediation due date is 2026-11-27.",
        "Pair patching with forensics triage on internet-facing instances."
      ]
    },
    "sources": [
      {
        "name": "Drupal SA-CORE-2026-017",
        "url": "https://www.drupal.org/sa-core-2026-017"
      }
    ]
  },
  {
    "id": "motion-kev-1126-mitel",
    "stamp": "11.26 · 12:35 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "MITEL MICOLLAB",
        "5 CVES ADDED",
        "MISA-2026-0012"
      ],
      "heading": "MITEL MICOLLAB CLUSTER"
    },
    "cue": "blip",
    "metric": {
      "val": "5",
      "label": {
        "ja": "Mitel MiCollab 同日追加CVE",
        "en": "Mitel MiCollab CVEs added same day"
      }
    },
    "reviewCutoff": "2026-11-26T03:35:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026-11-25",
      "title": "Mitel MiCollabに5件同時追加",
      "lede": "OSコマンド注入、危険なファイルアップロード、XML注入、認証不備の5件がMISA-2026-0012で示されています。",
      "points": [
        "CVE-2026-133324 / 133275 / 133311 / 133303 / 133323を一括で確認。",
        "外部公開インターフェースの有無とパッチ適用・侵害調査を並行します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026-11-25",
      "title": "Five Mitel MiCollab CVEs added together",
      "lede": "OS command injection, unrestricted file upload, XML injection, and authentication flaws covered by MISA-2026-0012.",
      "points": [
        "Audit CVE-2026-133324, 133275, 133311, 133303, and 133323 as a single asset group.",
        "Check internet exposure, apply vendor mitigations, and review logs."
      ]
    },
    "sources": [
      {
        "name": "Mitel MISA-2026-0012",
        "url": "https://www.mitel.com/support/security-advisories/mitel-product-security-advisory-misa-2026-0012"
      }
    ]
  },
  {
    "id": "motion-kev-1126-hpe-vates",
    "stamp": "11.26 · 12:35 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "HPE JUNIPER SSR",
        "VATES XEN ORCHESTRA",
        "DUE 2026-11-28"
      ],
      "heading": "NETWORK & HYPERVISOR",
      "details": [
        "EDGE ROUTER",
        "CONTROL PLANE",
        "VERIFY"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-26T03:35:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026-11-25",
      "title": "HPE Juniper SSRとVates Xen Orchestra",
      "lede": "ネットワーク制御（CVE-2026-103406）と仮想化管理（CVE-2026-133469）が11/25に追加されました。",
      "points": [
        "管理面への到達制限と、修正版への更新を11/28期限の目安で確認します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026-11-25",
      "title": "HPE Juniper SSR and Vates Xen Orchestra",
      "lede": "Network control plane (CVE-2026-103406) and virtualization management (CVE-2026-133469) added Nov 25.",
      "points": [
        "Restrict management-plane exposure and verify patched builds against the Nov 28 due date."
      ]
    },
    "sources": [
      {
        "name": "Vates SA-2026-062",
        "url": "https://docs.vates.tech/security-advisories/advisories/2026/vates-sa-2026-062/"
      }
    ]
  },
  {
    "id": "motion-kev-1126-danfoss",
    "stamp": "11.26 · 12:35 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "DANFOSS AK-SM 800A",
        "3 CVES ADDED",
        "OT / CONTROL"
      ],
      "heading": "DANFOSS AK-SM 800A"
    },
    "cue": "blip",
    "metric": {
      "val": "3",
      "label": {
        "ja": "Danfoss AK-SM 800A 追加CVE",
        "en": "Danfoss AK-SM 800A CVEs added"
      }
    },
    "reviewCutoff": "2026-11-26T03:35:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026-11-25",
      "title": "Danfoss AK-SM 800A Seriesの3件",
      "lede": "認証不備（CVE-2025-41450）、パストラバーサル（CVE-2023-25914）、入力検証（CVE-2023-25915）が追加。",
      "points": [
        "設備・OTネットワークの分離状態とファームウェア版を現場台帳で照合します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026-11-25",
      "title": "Three Danfoss AK-SM 800A Series CVEs",
      "lede": "Improper authentication (CVE-2025-41450), path traversal (CVE-2023-25914), and input validation (CVE-2023-25915).",
      "points": [
        "Confirm OT network segmentation and firmware versions against Danfoss advisories."
      ]
    },
    "sources": [
      {
        "name": "Danfoss DSA-2025-03-01",
        "url": "https://www.danfoss.com/en/service-and-support/coordinated-vulnerability-disclosure/danfoss-security-advisories/dsa-2025-03-01"
      }
    ]
  },
  {
    "id": "motion-kev-1126-edge",
    "stamp": "11.26 · 12:35 JST",
    "visual": {
      "type": "trustRenewal",
      "labels": [
        "MONAI LABEL",
        "N-ABLE MAILASSURE",
        "OPTIMIZELY / IDUNNO"
      ],
      "heading": "NOV 23–24 KEV ITEMS",
      "details": [
        "DUE 11/26",
        "DUE 11/27",
        "VERIFY"
      ]
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-26T03:35:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026-11-23 / 24",
      "title": "MONAI・MailAssure・Optimizely・Idunno",
      "lede": "期限が11/26〜11/27に迫る4件（パストラバーサル、SSRF、状態制御、デシリアライズ）を確認します。",
      "points": [
        "利用中のライブラリ・SaaS連携・医療AI環境（MONAI Label）の有無を点検します。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026-11-23 / 24",
      "title": "MONAI, MailAssure, Optimizely & Idunno",
      "lede": "Four items with Nov 26–27 due dates covering path traversal, SSRF, state control, and deserialization.",
      "points": [
        "Audit library dependencies, mail gateways, and MONAI Label deployments."
      ]
    },
    "sources": [
      {
        "name": "MONAI Label GHSA-qc22-rmgc-vg94",
        "url": "https://github.com/Project-MONAI/MONAILabel/security/advisories/GHSA-qc22-rmgc-vg94"
      },
      {
        "name": "Mandiant MNDT-2026-0048",
        "url": "https://github.com/mandiant/Vulnerability-Disclosures/blob/master/2026/MNDT-2026-0048.md"
      }
    ]
  }
]);
window.CONTENT.review = {"cutoff": "2026-11-26T03:35:00Z", "label": "2026-11-26 12:35 JST", "report": "/update-20261126-1235"};
for (const lang of ['ja', 'en']) {
  const en = lang === 'en';
  const content = window.CONTENT;
  const intro = content.scenes.find(scene => scene.id === 'intro')[lang];
  intro.points[1] = '<a href="' + content.review.report + (en ? '.en' : '') + '">11/26 ' + (en ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#177">' + (en ? '6 new motion scenes' : '追加6画面') + ' →</a> · <a href="/months' + (en ? '.en' : '') + '">' + (en ? 'Monthly archive' : '月別の記録') + ' →</a>';
  content.ui[lang].coverSub = en ? '182 scenes. Six new scenes cover the 15 CISA KEV additions (Drupal, Mitel, HPE Juniper, Danfoss). Browse by Year > Month > Day.' : '全182画面。追加6画面はCISA KEV新規15件（Drupal・Mitel・HPE Juniper・Danfoss等）を図解。年＞月＞日の階層ナビで迷わず移動できます。';
}


window.CONTENT.scenes.push(...[
  {
    "id": "motion-kev-1129-overview",
    "stamp": "11.29 · 06:25 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "CISA KEV",
        "VERIFY",
        "UPDATE"
      ],
      "heading": "CISA KEV +3"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-28T21:25:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026.11.27",
      "title": "CISA KEVに3件追加",
      "lede": "1,805件から1,808件へ。",
      "points": [
        "修正の提供と適用済みを分けて確認。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026.11.27",
      "title": "Three entries added to CISA KEV",
      "lede": "The catalog increased from 1,805 to 1,808 entries.",
      "points": [
        "Distinguish fix availability from deployment."
      ]
    },
    "sources": [
      {
        "name": "Primary advisory",
        "url": "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
      }
    ],
    "chapterBreak": true
  },
  {
    "id": "motion-kev-1129-geoserver",
    "stamp": "11.29 · 06:25 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "CISA KEV",
        "VERIFY",
        "UPDATE"
      ],
      "heading": "GEOSERVER"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-28T21:25:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026.11.27",
      "title": "GeoServer：稼働版を照合",
      "lede": "3.0.2、2.28.6、2.27.7を公式勧告で確認。",
      "points": [
        "修正の提供と適用済みを分けて確認。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026.11.27",
      "title": "GeoServer: verify release lines",
      "lede": "Check 3.0.2, 2.28.6, and 2.27.7 against the official advisory.",
      "points": [
        "Distinguish fix availability from deployment."
      ]
    },
    "sources": [
      {
        "name": "Primary advisory",
        "url": "https://geoserver.org/vulnerability/2026/11/23/cve-update.html"
      }
    ]
  },
  {
    "id": "motion-kev-1129-drupal",
    "stamp": "11.29 · 06:25 JST",
    "visual": {
      "type": "reviewScope",
      "labels": [
        "CISA KEV",
        "VERIFY",
        "UPDATE"
      ],
      "heading": "DRUPAL CORE"
    },
    "cue": "blip",
    "metric": null,
    "reviewCutoff": "2026-11-28T21:25:00Z",
    "ja": {
      "kicker": "CISA KEV · 2026.11.27",
      "title": "Drupal：更新と公開範囲を確認",
      "lede": "修正版へ更新し、インストーラーへのアクセス制限とログを点検。",
      "points": [
        "修正の提供と適用済みを分けて確認。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · 2026.11.27",
      "title": "Drupal: update and review exposure",
      "lede": "Apply the update, restrict installer access, and review logs.",
      "points": [
        "Distinguish fix availability from deployment."
      ]
    },
    "sources": [
      {
        "name": "Primary advisory",
        "url": "https://www.drupal.org/sa-core-2026-019"
      }
    ]
  }
]);
window.CONTENT.scenes.push(...[
  {
    "id": "motion-kev-1129-deadline",
    "stamp": "11.29 · 06:25 JST",
    "reviewCutoff": "2026-11-28T21:25:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "NOVEMBER 30",
      "labels": [
        "CHECK",
        "VERIFY",
        "RECORD"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "3件とも期限は11月30日",
      "lede": "CISA指令の適用範囲を確認。",
      "points": [
        "CISA指令の適用範囲を確認。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "November 30 deadline for all three",
      "lede": "Check whether CISA directive requirements apply.",
      "points": [
        "Check whether CISA directive requirements apply."
      ]
    },
    "sources": [
      {
        "name": "CISA KEV",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      }
    ]
  },
  {
    "id": "motion-kev-1129-triage",
    "stamp": "11.29 · 06:25 JST",
    "reviewCutoff": "2026-11-28T21:25:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "EXPOSURE CHECK",
      "labels": [
        "CHECK",
        "VERIFY",
        "RECORD"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "公開資産を優先",
      "lede": "稼働版を照合し、適用とログの確認を別に行う。",
      "points": [
        "稼働版を照合し、適用とログの確認を別に行う。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Prioritize exposed assets",
      "lede": "Verify deployed releases and document both patching and log review.",
      "points": [
        "Verify deployed releases and document both patching and log review."
      ]
    },
    "sources": [
      {
        "name": "CISA KEV",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      }
    ]
  },
  {
    "id": "motion-kev-1129-scope",
    "stamp": "11.29 · 06:25 JST",
    "reviewCutoff": "2026-11-28T21:25:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "EVIDENCE SCOPE",
      "labels": [
        "CHECK",
        "VERIFY",
        "RECORD"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "登録日と被害発生日は別",
      "lede": "本版はKEVの追加分のみ。",
      "points": [
        "本版はKEVの追加分のみ。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Listing date is not incident date",
      "lede": "This edition covers KEV additions only.",
      "points": [
        "This edition covers KEV additions only."
      ]
    },
    "sources": [
      {
        "name": "CISA KEV",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      }
    ]
  }
]);

window.CONTENT.scenes.push(...[
  {
    "id": "motion-kev-1201-overview",
    "chapterBreak": true,
    "stamp": "12.01 · 22:03 JST",
    "reviewCutoff": "2026-12-01T13:03:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "KEV UPDATE",
      "labels": [
        "1,808",
        "+2",
        "1,810"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "KEVに2件追加",
      "lede": "前回保存版の1,808件から1,810件へ。追加対象はRejetto HFSとTYPO3 CMS。",
      "points": [
        "前回保存版の1,808件から1,810件へ。追加対象はRejetto HFSとTYPO3 CMS。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "2 additions to KEV",
      "lede": "The saved catalog grew from 1,808 to 1,810 entries. The additions cover Rejetto HFS and TYPO3 CMS.",
      "points": [
        "The saved catalog grew from 1,808 to 1,810 entries. The additions cover Rejetto HFS and TYPO3 CMS."
      ]
    },
    "sources": [
      {
        "name": "Primary source",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      }
    ]
  },
  {
    "id": "motion-kev-1201-hfs",
    "stamp": "12.01 · 22:03 JST",
    "reviewCutoff": "2026-12-01T13:03:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "REJETTO HFS",
      "labels": [
        "INVENTORY",
        "UPDATE",
        "REVIEW"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "Rejetto HFS — CVE-2026-61500",
      "lede": "3.2.1以降のサポート対象版へ更新し、公開範囲と管理ログを確認する。すぐに更新できない場合は外部公開を停止する。",
      "points": [
        "3.2.1以降のサポート対象版へ更新し、公開範囲と管理ログを確認する。すぐに更新できない場合は外部公開を停止する。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Rejetto HFS — CVE-2026-61500",
      "lede": "Update to a supported version at or above 3.2.1 and review exposure and administrative logs. Remove external access if you cannot update promptly.",
      "points": [
        "Update to a supported version at or above 3.2.1 and review exposure and administrative logs. Remove external access if you cannot update promptly."
      ]
    },
    "sources": [
      {
        "name": "Primary source",
        "url": "https://github.com/rejetto/hfs/releases/tag/v3.2.1"
      }
    ]
  },
  {
    "id": "motion-kev-1201-typo3",
    "stamp": "12.01 · 22:03 JST",
    "reviewCutoff": "2026-12-01T13:03:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "TYPO3 CMS",
      "labels": [
        "FORM",
        "UPDATE",
        "CSP"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "TYPO3 CMS — CVE-2026-125160",
      "lede": "該当系列の修正版（10.4.63、11.5.57、12.4.52 ELTS、13.4.40、14.3.12 LTS）以降へ更新し、アップロード保存先に制限の強いCSPが適用されているか確認する。",
      "points": [
        "該当系列の修正版（10.4.63、11.5.57、12.4.52 ELTS、13.4.40、14.3.12 LTS）以降へ更新し、アップロード保存先に制限の強いCSPが適用されているか確認する。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "TYPO3 CMS — CVE-2026-125160",
      "lede": "Update to the applicable fixed version (10.4.63, 11.5.57 or 12.4.52 ELTS; 13.4.40 or 14.3.12 LTS) or later, and verify that a restrictive CSP is applied to the upload storage location.",
      "points": [
        "Update to the applicable fixed version (10.4.63, 11.5.57 or 12.4.52 ELTS; 13.4.40 or 14.3.12 LTS) or later, and verify that a restrictive CSP is applied to the upload storage location."
      ]
    },
    "sources": [
      {
        "name": "Primary source",
        "url": "https://news.typo3.com/security/advisory/typo3-core-sa-2026-029"
      }
    ]
  },
  {
    "id": "motion-kev-1201-deadlines",
    "stamp": "12.01 · 22:03 JST",
    "reviewCutoff": "2026-12-01T13:03:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "CISA DUE DATES",
      "labels": [
        "DEC 03",
        "DEC 14",
        "FCEB"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "KEVの対処期限",
      "lede": "HFSは12月3日、TYPO3は12月14日。期限は米国連邦文民行政機関向け。",
      "points": [
        "HFSは12月3日、TYPO3は12月14日。期限は米国連邦文民行政機関向け。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "KEV remediation dates",
      "lede": "December 3 for HFS and December 14 for TYPO3. These deadlines apply to U.S. federal civilian executive branch agencies.",
      "points": [
        "December 3 for HFS and December 14 for TYPO3. These deadlines apply to U.S. federal civilian executive branch agencies."
      ]
    },
    "sources": [
      {
        "name": "Primary source",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      }
    ]
  },
  {
    "id": "motion-kev-1201-triage",
    "stamp": "12.01 · 22:03 JST",
    "reviewCutoff": "2026-12-01T13:03:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "RESPONSE",
      "labels": [
        "EXPOSURE",
        "PATCH",
        "LOGS"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "更新と調査は別",
      "lede": "更新の適用と侵害の有無の確認は別です。公開していた対象資産は、更新後も管理操作や構成変更の履歴を確認してください。",
      "points": [
        "更新の適用と侵害の有無の確認は別です。公開していた対象資産は、更新後も管理操作や構成変更の履歴を確認してください。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Patch and investigate separately",
      "lede": "Applying an update does not establish whether compromise occurred. For affected assets that were exposed, check administrative activity and configuration history even after patching.",
      "points": [
        "Applying an update does not establish whether compromise occurred. For affected assets that were exposed, check administrative activity and configuration history even after patching."
      ]
    },
    "sources": [
      {
        "name": "Primary source",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      }
    ]
  },
  {
    "id": "motion-kev-1201-scope",
    "stamp": "12.01 · 22:03 JST",
    "reviewCutoff": "2026-12-01T13:03:00Z",
    "visual": {
      "type": "reviewScope",
      "heading": "EVIDENCE",
      "labels": [
        "CATALOG",
        "COMPARE",
        "VERIFY"
      ]
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "CISA KEV",
      "title": "登録日＝被害発生日ではない",
      "lede": "本版はCISA KEVの追加分のみ。NVD・GHSAの全件比較ではありません。",
      "points": [
        "本版はCISA KEVの追加分のみ。NVD・GHSAの全件比較ではありません。"
      ]
    },
    "en": {
      "kicker": "CISA KEV",
      "title": "Listing date is not an incident date",
      "lede": "This edition covers CISA KEV additions only. It is not a comprehensive comparison of NVD or GHSA.",
      "points": [
        "This edition covers CISA KEV additions only. It is not a comprehensive comparison of NVD or GHSA."
      ]
    },
    "sources": [
      {
        "name": "Primary source",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      }
    ]
  }
]);
window.CONTENT.scenes.push(...[
  {
    "id": "motion-dec04-overview",
    "chapterBreak": true,
    "stamp": "12.04 · 18:30 JST",
    "reviewCutoff": "2026-12-04T09:30:00Z",
    "visual": {
      "type": "dec04KevDelta"
    },
    "cue": "blip",
    "metric": {
      "val": "1,811",
      "label": {
        "ja": "CISA KEV 登録件数（2026.12.03版）",
        "en": "CISA KEV entries (2026.12.03)"
      }
    },
    "ja": {
      "kicker": "12/04 立体図解",
      "title": "KEVにAcronis追加・Movable Typeも実攻撃観測",
      "lede": "CISA KEVは1,810件から1,811件へ（Acronis Backup追加）。国内運用者向けにJPCERT/CC注意喚起のMovable Type（CVE-2026-125615）も一次資料付きで同時収録。",
      "points": [
        "CISA KEV 2026.12.03版でAcronis Backup（CVE-2026-87887）が新規追加され、総数は1,811件。",
        "12月1日公開のJPCERT/CC注意喚起（Movable Type・CVE-2026-125615）も実攻撃が観測済みのため参考枠で併録。"
      ]
    },
    "en": {
      "kicker": "12/04 3D BRIEFING",
      "title": "Acronis added to KEV; active exploitation in Movable Type",
      "lede": "CISA KEV grew from 1,810 to 1,811 entries with Acronis Backup. JPCERT/CC’s December 1 Movable Type alert (CVE-2026-125615) is also included with primary sources.",
      "points": [
        "CISA KEV 2026.12.03 adds Acronis Backup (CVE-2026-87887), bringing the catalog to 1,811 entries.",
        "JPCERT/CC’s Movable Type OS command injection alert (CVE-2026-125615) also has observed exploitation and is tracked alongside."
      ]
    },
    "sources": [
      {
        "name": "CISA KEV Catalog",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      },
      {
        "name": "JPCERT-AT-2026-0036",
        "url": "https://www.jpcert.or.jp/at/2026/at260036.html"
      }
    ]
  },
  {
    "id": "motion-dec04-acronis-auth",
    "stamp": "12.04 · 18:30 JST",
    "reviewCutoff": "2026-12-04T09:30:00Z",
    "visual": {
      "type": "dec04AcronisAuth"
    },
    "cue": "blip",
    "metric": {
      "val": "7.5",
      "label": {
        "ja": "CVSS 3.0 High · CWE-863",
        "en": "CVSS 3.0 High · CWE-863"
      }
    },
    "ja": {
      "kicker": "CISA KEV · ACRONIS",
      "title": "Acronis Backup — 未認証の機密情報漏えい",
      "lede": "cPanel & WHM向けプラグインとPlesk向け拡張機能に認可不備（CWE-863）。cPanel & WHM配備を狙った限定的・標的型攻撃がすでに観測されている。",
      "points": [
        "対象はLinux向けcPanel & WHM（1.9.3.1031未満および1.9.4〜1.9.4.1022）とPlesk（1.8.12.659未満）。",
        "ネットワーク経由・認証不要で機密情報を取得されるおそれ（CVSS 3.0 7.5 High）。"
      ]
    },
    "en": {
      "kicker": "CISA KEV · ACRONIS",
      "title": "Acronis Backup — Unauthenticated data disclosure",
      "lede": "Improper authorization (CWE-863) affects the Linux cPanel & WHM plugin and Plesk extension, with limited targeted exploitation observed against cPanel & WHM.",
      "points": [
        "Affects Linux cPanel & WHM (<1.9.3.1031 and 1.9.4 through 1.9.4.1022) and Plesk (<1.8.12.659).",
        "Remote unauthenticated exposure of sensitive data (CVSS 3.0 7.5 High)."
      ]
    },
    "sources": [
      {
        "name": "Acronis SEC-12645",
        "url": "https://security-advisory.acronis.com/advisories/SEC-12645"
      },
      {
        "name": "NVD CVE-2026-87887",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-87887"
      }
    ]
  },
  {
    "id": "motion-dec04-acronis-downgrade",
    "stamp": "12.04 · 18:30 JST",
    "reviewCutoff": "2026-12-04T09:30:00Z",
    "visual": {
      "type": "dec04AcronisDowngrade"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "REMEDIATION LANES",
      "title": "版ごとに異なる対処：1.9.4系は一時ダウングレード",
      "lede": "cPanel 1.9.3系は1.9.3.1031へ更新、Pleskは1.8.12-659へ更新。1.9.4系は修正版公開まで1.9.3-1031へのダウングレードが公式案内されている。",
      "points": [
        "cPanel 1.9.3系 → 1.9.3.1031へ更新 / Plesk → 1.8.12-659へ更新。",
        "cPanel 1.9.4系 → 修正版リリースまで rpm -Uvh --oldpackage で 1.9.3-1031 へダウングレード。"
      ]
    },
    "en": {
      "kicker": "REMEDIATION LANES",
      "title": "Branch-specific fixes: downgrade cPanel 1.9.4",
      "lede": "Update cPanel 1.9.3 to 1.9.3.1031 and Plesk to 1.8.12-659. For cPanel 1.9.4, Acronis recommends downgrading to 1.9.3-1031 until a fixed 1.9.4 build ships.",
      "points": [
        "cPanel 1.9.3 -> update to 1.9.3.1031; Plesk -> update to 1.8.12-659.",
        "cPanel 1.9.4 -> downgrade to 1.9.3-1031 with rpm -Uvh --oldpackage until patched."
      ]
    },
    "sources": [
      {
        "name": "Acronis SEC-12645",
        "url": "https://security-advisory.acronis.com/advisories/SEC-12645"
      }
    ]
  },
  {
    "id": "motion-dec04-movabletype",
    "stamp": "12.04 · 18:30 JST",
    "reviewCutoff": "2026-12-04T09:30:00Z",
    "visual": {
      "type": "dec04MovableTypeCmd"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "JPCERT/CC · MOVABLE TYPE",
      "title": "Movable Type — mt-wizard.cgi 経由のOSコマンド実行",
      "lede": "CVE-2026-125615は実攻撃を観測済み。EOLを含む3.3以降の全ソフトウェア版が対象で、即時更新できない場合はmt-wizard.cgiの削除が回避策となる。",
      "points": [
        "修正版：Movable Type 9.3.2 / 9.0.12 / 8.8.8、Premium 9.3.2 / 9.0.12 / 2.20（クラウド版は12/1修正済み）。",
        "更新まで時間がある場合は mt-wizard.cgi を削除し、シックス・アパート公開の侵害調査手順を実施。"
      ]
    },
    "en": {
      "kicker": "JPCERT/CC · MOVABLE TYPE",
      "title": "Movable Type — OS command injection via mt-wizard.cgi",
      "lede": "Active exploitation of CVE-2026-125615 is observed across software editions from 3.3 onward (including EOL). Delete mt-wizard.cgi immediately if patching is delayed.",
      "points": [
        "Fixed releases: Movable Type 9.3.2 / 9.0.12 / 8.8.8 and Premium 9.3.2 / 9.0.12 / 2.20 (Cloud patched Dec 1).",
        "Workaround: remove mt-wizard.cgi and run Six Apart’s published compromise investigation checks."
      ]
    },
    "sources": [
      {
        "name": "JPCERT-AT-2026-0036",
        "url": "https://www.jpcert.or.jp/at/2026/at260036.html"
      },
      {
        "name": "Six Apart Release",
        "url": "https://www.sixapart.jp/movabletype/news/2026/12/01-1100.html"
      }
    ]
  },
  {
    "id": "motion-dec04-audit",
    "stamp": "12.04 · 18:30 JST",
    "reviewCutoff": "2026-12-04T09:30:00Z",
    "visual": {
      "type": "dec04BackupAudit"
    },
    "cue": "blip",
    "metric": null,
    "ja": {
      "kicker": "POST-PATCH AUDIT",
      "title": "更新だけで終わらせない：保護計画とpre/postコマンド点検",
      "lede": "すでに悪用が観測された資産は、修正版適用後も設定改ざんや永続化が残っていないか確認が必要。Acronisは保護計画とBackup Optionsの点検を明示。",
      "points": [
        "Acronis Backup：保護計画（protection plans）の不審な変更と、Backup Options内の未知のpre/postコマンドを確認。",
        "Movable Type：mt-wizard.cgi への不審アクセス履歴やWebシェル配置有無を公式の侵害調査手順で点検。"
      ]
    },
    "en": {
      "kicker": "POST-PATCH AUDIT",
      "title": "Beyond patching: inspect protection plans & pre/post commands",
      "lede": "Where active exploitation is observed, patching alone does not rule out prior tampering. Acronis explicitly advises reviewing protection plans and Backup Options hooks.",
      "points": [
        "Acronis Backup: inspect protection plans for unexpected edits and Backup Options for unknown pre/post commands.",
        "Movable Type: audit logs for mt-wizard.cgi requests and follow Six Apart’s compromise investigation guide."
      ]
    },
    "sources": [
      {
        "name": "Acronis SEC-12645",
        "url": "https://security-advisory.acronis.com/advisories/SEC-12645"
      },
      {
        "name": "Six Apart Release",
        "url": "https://www.sixapart.jp/movabletype/news/2026/12/01-1100.html"
      }
    ]
  },
  {
    "id": "motion-dec04-sequence",
    "stamp": "12.04 · 18:30 JST",
    "reviewCutoff": "2026-12-04T09:30:00Z",
    "visual": {
      "type": "dec04ResponseQueue"
    },
    "cue": "blip",
    "metric": {
      "val": "12/17",
      "label": {
        "ja": "CISA KEV 対処期限（BOD 26-04）",
        "en": "CISA KEV due date (BOD 26-04)"
      }
    },
    "ja": {
      "kicker": "ACTION SEQUENCE",
      "title": "棚卸し → 即時遮断/更新 → 12/17期限管理 → 侵害確認",
      "lede": "公開パネルとCMSの稼働版を棚卸しし、Movable Typeはmt-wizard.cgi削除または更新、Acronisは12月17日のKEV期限を待たずに版別対処と設定点検を完了させる。",
      "points": [
        "KEVの対処期限（2026-12-17）は米国連邦文民行政機関向けだが、実攻撃観測事案は公開資産から優先対応する。",
        "本版の差分集計はCISA KEVのみ。過去の論点と影響記録は再調査せず引き継いでいる。"
      ]
    },
    "en": {
      "kicker": "ACTION SEQUENCE",
      "title": "Inventory -> contain/patch -> 12/17 due date -> audit",
      "lede": "Inventory exposed hosting panels and CMS hosts first: remove mt-wizard.cgi or patch Movable Type, apply branch-specific Acronis fixes ahead of 2026-12-17, and audit configurations.",
      "points": [
        "The 2026-12-17 KEV due date applies to U.S. federal civilian agencies; exposed assets with active exploitation merit immediate action.",
        "Catalog delta covers CISA KEV only; prior topics and impact records remain carried forward unchanged."
      ]
    },
    "sources": [
      {
        "name": "CISA KEV Catalog",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
      },
      {
        "name": "BOD 26-04",
        "url": "https://www.cisa.gov/news-events/directives/bod-26-04-prioritizing-security-updates-based-risk"
      }
    ]
  }
]);
window.CONTENT.review = {"cutoff": "2026-12-04T09:30:00Z", "label": "2026-12-04 18:30 JST", "report": "/update-20261204-1830"};
for (const lang of ['ja', 'en']) {
  const c = window.CONTENT, en = lang === 'en';
  c.scenes.find(s => s.id === 'intro')[lang].points[1] = '<a href="' + c.review.report + (en ? '.en' : '') + '">12/4 ' + (en ? 'latest report' : '最新記事') + ' →</a> · <a href="/?lang=' + lang + '#195">' + (en ? '6 new 3D motion scenes' : '新着3D図解6画面') + ' →</a>';
  c.ui[lang].coverSub = en ? '200 scenes. Six new 3D motion scenes cover Acronis Backup (CISA KEV) and active Movable Type exploitation.' : '全200画面。新着3D立体図解6画面でAcronis BackupのCISA KEV追加とMovable Type攻撃観測を図解。';
}

/* Motion translation availability (generated by tools/check-motion-locales.cjs). */
window.MOTION_LOCALE_STATUS = {
  "en": {
    "ready": true,
    "translated": 200,
    "total": 200
  },
  "ja": {
    "ready": true,
    "translated": 200,
    "total": 200
  }
};
