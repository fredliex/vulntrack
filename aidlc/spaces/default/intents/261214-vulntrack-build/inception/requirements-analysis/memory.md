<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-14 — Q3 回答「是同結案，但也要可以改回重新開啟」解讀為「視同結案」+ 可重新開啟；另加 Q8 確認重新開啟後的狀態（處理中 + 必填理由）。
- 2026-12-14 — Q6 使用者給了 juice-shop 網址當示範 repo；因官方 repo 無寫入權限，追加 Q9，使用者選公開 fork。vision.md §1「repo 內容全部虛構」解讀為針對 VulnTrack 自己的 repo；juice-shop 是 OWASP 公開練習專案，記為假設 A15。
- 2026-12-14 — 使用者在 Practices Discovery 補充的產品定位（不綁雲廠商、之後接 CodeMender）寫進意圖分析與 NFR7。

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-14 — vision.md §5 寫「本專案自己的 repo 連接 AWS Security Agent」；依 Q6、Q9 改為連接 juice-shop fork，記為 OQ3。

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-14 — 同步採全有或全無（A10），代價是一次失敗要整批重來；選它是為了避免只匯入一半讓人誤判。

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-14 — AWS Security Agent 留言格式與帳號名稱未知（OQ1、OQ2），要等 fork 連接後看實際留言。
