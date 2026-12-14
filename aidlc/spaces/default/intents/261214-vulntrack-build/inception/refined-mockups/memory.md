<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-14 — 沒有草圖階段（rough mockups 在 workshop scope 被略過），畫面直接依 stories.md 與 requirements.md 設計，沒有虛構草圖內容。
- 2026-12-14 — Q6 選 B（每頁 50 筆）；解讀為換頁保留篩選、改篩選回第 1 頁，並在摘要確認中由使用者確認。

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-14 — 元件規格範本的 hover/loading 等狀態，在不寫 JS 的伺服器端渲染下改由 CSS 與瀏覽器原生載入處理；loading 狀態不另做。

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-14 — 結果訊息用網址參數代碼 + 固定訊息表（不用 cookie flash），代價是 `issue_unsaved` 這種要帶連結的情況改成直接渲染；換來不需 session、也不把外部文字放進網址。
- 2026-12-14 — 理由與複測方式欄位依目前狀態決定是否顯示（伺服器端），不依「選了哪個目標」動態切換，因為不寫 JS。

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-14 — 色票的對比值是設計目標，Build and Test 時需用工具複核。
