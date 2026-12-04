# Infosec Briefing 2.0 — サイト全体 UX/UI 矛盾解消・3D モード下部ドック統合 設計書

- **対象リポジトリ**: `https://github.com/yomiplush/2026-world-is-a-fuck-incident`
- **目的**: サイト全体（`/`・`/#1`〜`#200`・`/search`・`/database`・`/update-*`・`/about`・`/ultra-lite/`）の情報設計・状態・見た目・言語の一貫性矛盾をすべて洗い出し、特に **3D Diagram モード下部の過大な空白（約 220px）** と **日付表示の矛盾** を根本解消するための統合設計を定義する。

---

## 1. 検証済みの全問題点・矛盾リスト（優先度順）

### A. 3D Diagram モード（`/#1`〜`#200`）のレイアウト・状態・言語バグ

| ID | 重大度 | 現象（スクリーンショット＆コード検証済み） | 根本原因（ファイル・箇所） |
|---|---|---|---|
| **U-01** | **P0** | **下部フッターに約 220px の巨大な空白が 4 段バラバラに発生**<br>① 中央に浮く日付ピル → ② 左右両端のヒントとボタン → ③ 中央下の `▾ 続き / more` → ④ 左下に独立した黒い `Privacy policy / Cookie settings` 箱 | `site/style.css` L62–75（`.hud-bottom` が 3 段グリッド構成）、`site/app.js` L635（`drillRoot` を全幅行として挿入）、`site/privacy.css`（`.privacy-dock` が独立固定配置で画面下部を占有） |
| **U-02** | **P0** | **情報状態の矛盾：`OCT 2026`（10月）のシーン `#1` 表示中なのに、下部日付ピルが `2026 › 2026-12 › Day 4 (6)`（12月4日）を指している** | `site/app.js` L646 でシーン `#1` の `stamp`（`2026-10`）から `YYYY-MM-DD` が取れず、フォールバックが `yNode.months[length - 1]`（最新月＝12月）を選んでしまう |
| **U-03** | **P1** | **言語の矛盾：英語 UI（`English` 選択中）なのに `▾ 続き / more` と日本語が混在**。しかも短い文章でもガラスパネル余白で 4px 溢れて誤点灯する | `site/index.html` L127 が `▾ 続き / more` 固定で `app.js` が言語別にテキスト切替していない |
| **U-04** | **P1** | **3D モードの `.hud-top` に「調査デスク（`/search`）」「超軽量版（`/ultra-lite/`）」へ戻るグローバル導線がない** | `site/index.html` L87–104 に言語・音声・出典しかなく、2.0 の新主要ページと分断されている |
| **U-05** | **P2** | **右上 3 アイコン（GitHub / Patch / Sponsor）と `.hud-top` の縦位置・色温度のズレ**（Patch のみ黄橙色、他と高さが数 px ズレる） | `site/style.css` の `.repo-link` / `.patch-link` / `.sponsor-link` が `position: fixed` の旧座標のまま独立配置 |
| **U-06** | **P2** | **左下の `Privacy policy | Cookie settings` ドックが旧黒背景＋白枠のまま浮いている** | `site/privacy.css` が新「蒼（Ao）」デザイントークン未適用 |

### B. サイト全体の情報設計（IA）・デザイン統一性の矛盾

| ID | 重大度 | 現象 | 根本原因 |
|---|---|---|---|
| **I-01** | **P0** | **ナビゲーション構造がページごとにバラバラ**<br>・`/search`: `調査デスク / レポート / 超軽量 / 3D / 方針 / EN`<br>・`/about`・`/database`・`/update-*`: `モーション / 最新レポート / 検索 / 調査データ / 超軽量版 / 現実への影響 / 日付別 / 編集方針`<br>・`/#1`（3D）: サイト内ナビなし | `tools/publish-site.py`、`tools/build-search-index.py`、`site/index.html` がそれぞれ別々の `<nav>` を手書き生成している |
| **I-02** | **P1** | **カラーテーマの分裂**：`/search`・`/#18`・`/ultra-lite/` は「蒼（Ao）」ベースだが、`/about`・`/database`・`/impact`・`/timeline`・`/update-*` は旧 `daily.css` / `update.css`（黒＋アンバー）のまま | `site/daily.css`・`site/update.css`・`site/privacy.css` が `tokens.css` の「蒼」トークンを参照していない |
| **I-03** | **P1** | **`/`（鍵ロック画面）・`/search`（調査デスク）・`/database`（旧 1.7MB 一覧）の役割重複** | 1.0 の入口（鍵画面）と旧全件一覧（`/database`）が残ったまま、2.0 の調査デスク（`/search`）が横並びになっている |
| **I-04** | **P2** | **モバイル（390px）の 3D 画面で上部 HUD が 2 段＋外部アイコン重複で窮屈** | `site/mobile.css` と `rebirth-stage.css` の余白競合 |

---

## 2. 3D Diagram モード下部ドック統合設計（U-01〜U-06 の完全解決）

### 2.1 Before（4 段・約 220px のスカスカ構造）
```text
                    [ 2026 ▾ › 2026-12 ▾ › Day 4 (6) ▾ ]
tap / click / space · DRAG = 3D                      [Hide text] [◀] [NEXT ▸]
                            ▾ 続き / more
[Privacy policy | Cookie settings]
```

### 2.2 After（1 行統合コントロール・ドック：高さ 56px・無駄空白 75% 削減）
```text
+-----------------------------------------------------------------------------+
| [2026 ▾ › 2026-10 ▾ › Overview ▾]  Space · Drag 3D    [Hide text] [◀] [NEXT ▸] |
+-----------------------------------------------------------------------------+
  (極薄フッター行 18px: Privacy · Cookies · Desk (/search) · Ultra-Lite)
```

#### 具体的な設計ルール
1. **`.hud-bottom` を 1 行フレックス／グリッドドックへ統合**（`background: rgba(11,22,41,.82)`, `border: 1px solid var(--line)`, `border-radius: 4px`, `padding: 8px 12px`, `min-height: 56px`）：
   - **左ブロック**: 日付ドリルダウン（`2026 ▾ › 2026-10 ▾ › ...`）を中央孤立ではなく左寄せ配置。
   - **中央ブロック**: 控えめな 1 行操作ヒント（`Space · Drag 3D · 2×Tap Reset`、幅 1100px 未満では自動非表示にして詰まり防止）。
   - **右ブロック**: `[Hide text]` `[◀]` `[NEXT ▸]` を揃いの高さ（40px / モバイル 48px）で配置。
2. **`#more`（続きインジケータ）をパネル内へ収容＋多言語化**:
   - フッターの 3 段目を廃止し、`.panel` 自身のスクロール下端オーバーレイとして表示（`overflow` 余裕を 12px 以上あるときのみ点灯）。
   - 英語時は `▾ Scroll for more`、日本語時は `▾ 下に続きがあります` と完全に言語一致させる。
3. **日付ピルの状態矛盾（U-02）を修正**:
   - `site/app.js` の `renderDrillDown()` で、シーンの `stamp`（例 `2026-10`）から `YYYY-MM` を抽出して該当月をデフォルト選択する。`stamp` が月単位（日なし）のときは `Overview`（日本語：`概要`）を表示し、10 月の画面で 12 月 4 日が表示される矛盾を根絶する。
4. **`.privacy-dock` を「蒼」トークン化＆下部ドックと調和**:
   - `site/privacy.css` を `#0b1629` 背景・`rgba(138,180,240,.18)` 罫線・`#8da8cb` 文字に統一し、3D ページでは右下／左下に小さく静かに溶け込ませる（既存の `tests/privacy.mjs` / `tests/iphone13-space.mjs` の `#privacy-settings` 可視性・タップ領域要件は 100% 維持）。
5. **`.hud-top` に「Desk（`/search`）」と「Ultra-Lite」リンクを追加＋右上 3 アイコンを垂直中央揃え**:
   - 3D モードのどのシーンを見ていても、ワンクリックで調査デスク（`/search`）または超軽量版（`/ultra-lite/`）へ戻れる双方向導線を確立する。

---

## 3. サイト全体の一貫性統一設計（I-01〜I-04 の解決）

### 3.1 統一グローバルナビゲーション（全ページ共通 6 項目）
ページごとの名称揺れを廃止し、日本語／英語それぞれで **同一の順序・名称** に統一します：

| 順番 | 日本語ラベル | English Label | 遷移先（JA / EN） | 役割 |
|---:|---|---|---|---|
| 1 | **調査デスク** | **Desk** | `/search` / `/search.en` | 日常の検索・セクター分割閲覧の主画面 |
| 2 | **最新レポート** | **Report** | `/update-20261204-1830` / `.en` | 最新の差分まとめ記事 |
| 3 | **3D 図解** | **3D** | `/?lang=ja#195` / `/?lang=en#195` | 立体図解ブリーフィング |
| 4 | **超軽量** | **Ultra-Lite** | `/ultra-lite/` / `/ultra-lite/en/` | 28.8 Kbps / テキストブラウザ向け |
| 5 | **アーカイブ** | **Archive** | `/timeline` / `/timeline.en` | 日付別・月別の過去記録 |
| 6 | **方針** | **Policy** | `/about` / `/about.en` | 編集方針・証拠検証・訂正窓口 |

### 3.2 「蒼（Ao）」カラーシステムの全 CSS 横断適用
- `site/daily.css`・`site/update.css`・`site/privacy.css` のルート変数を「蒼」パレット（`--bg: #060d1a`, サーフェス `#0b1629`, アクセント `#5aa2ff`, 罫線 `rgba(138,180,240,.16)`）へ更新するだけ（HTML の大量再生成なし！）で、**`/about`・`/database`・`/impact`・`/timeline`・過去 62 本の `/update-*` すべてが一瞬で「蒼」に統一**される。
  - **重要メリット**: CSS ファイル 3 本の変更のみ（計 ~15 KB）なので、Cloudflare Pages のアップロードも数秒で完了し、過去の HTML 証拠も一切書き換えない！

### 3.3 各画面の明確な役割分担（重複の解消）
- **`/`（エントランス）**: 鍵アイコンの象徴性を保ちつつ、右下リンクの先頭を「**調査デスク（検索・セクター）↗**」に格上げし、初見ユーザーが迷わず 2.0 体験へ入れるようにする。
- **`/search`（調査デスク）**: 2.0 の標準閲覧画面（セクター分割・約 3 KB 初期読込・詳細ドロワー・`⌘K`）。
- **`/database`（全件台帳）**: 検索エンジン・一括参照・オフライン保存用の完全静的 HTML として維持し、先頭に「軽量・検索版は調査デスク（`/search`）へ」の案内を 1 行表示。

---

## 4. 実装ステップ（すべて既存テスト 100% 互換・低リスク）

1. **Step 1（3D モード下部 1 行ドック化＋状態・言語バグ修正）**:
   - `src/styles/rebirth-stage.css` で `.hud-bottom` を 1 行統合ドック化（高さ ~56px、空白 75% 削減）、右上 3 アイコンの縦位置を `.hud-top` とピクセル整列。
   - `site/app.js` で `renderDrillDown()` の月フォールバックバグ（`OCT 2026` で `2026-12` が出る問題）と `#more` の日英ローカライズ＆誤点灯を修正。
   - `site/index.html` の `.hud-top` に `/search`（Desk）リンクを追加。
2. **Step 2（サイト全体の「蒼」色統一 — CSS のみで全 280+ ページ一括統一）**:
   - `site/daily.css`・`site/update.css`・`site/privacy.css` を深蒼パレットへ更新（過去 HTML 書き換えゼロ、Cloudflare Pages アップロード極小）。
3. **Step 3（検証＆スクリーンショット比較）**:
   - `npm run check`（Node 85 + Python 76 + budgets）＋ Chromium で `/#1`・`/#18`・`/search`・`/about` のデスクトップ＆モバイル画面を撮影して空白解消と矛盾ゼロを目視確認。
   - 問題なければ `main` へ Push し本番反映。
