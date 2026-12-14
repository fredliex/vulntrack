<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-14 — Q1 選 B（開發人員也用 VulnTrack），配合 Q6 A 解讀為：開發人員只看詳細頁、改成處理中，不另加功能；故事 US4.1 只驗證這條路徑。
- 2026-12-14 — Q4 三種狀態只套用在匯入的漏洞；手動新增不提供「未判斷」，維持 A2「手動新增一定已分級」。

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-14 — 需求 A2 原寫「勾選框預設否」，依 Q4 改成三種狀態的選單（手動新增預設「否」）；在 AC2.3.4、AC6.1.2 寫明。

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-14 — R-05：「已關閉」設為不可編輯（S1），代價是誤關時要另新增一筆；換來結案紀錄不被改動。
- 2026-12-14 — R-06：連點以伺服器端「建立中」判斷處理，不依賴前端 JS（專案不用前端框架）。

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-14 — AWS Security Agent 的回覆是否該各自匯入（S4），等看到實際留言（OQ1）再定。
