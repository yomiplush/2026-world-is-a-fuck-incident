# 12月4日版 — 収集と照合

- 調査基準：2026-12-04 18:30 JST。実取得は各原本の取得時刻（証拠マニフェスト `update-infosec-evidence.json` を参照）。
- CISA KEV 2026.12.03版（1,811件）を前回保存版（2026.11.30版・1,810件）の原本とCVE ID単位で比較し、追加1件（CVE-2026-87887）と削除なしを確認。差分集計はCISA KEVのみ。
- Acronis Backup（CVE-2026-87887）の対象版・対策・保護計画点検手順は、Acronis公式勧告API（SEC-12645）・CNA記録・NVDで照合。
- 国内運用者向けに12月1日公開のJPCERT/CC注意喚起（JPCERT-AT-2026-0036）・Six Apart公式リリース・NVDでMovable Type（CVE-2026-125615）を照合し、参考枠として収録。
- `collection-summary.json` のKEVハッシュは展開後本文、`update-infosec-evidence.json` の各ハッシュは保存バイト列を対象とします。
- 過去の論点と影響は再調査せず引き継ぎました。影響レコード個別の確認時点は変更していません。
