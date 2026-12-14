<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

- 2026-12-14 — 摘要確認時使用者更正：AWS Security Agent 是用來測試各應用系統漏洞、把漏洞交給 VulnTrack 管理的來源，不是本專案 PR 的合併關卡。Q2 改為不等待審查，discovered-rules 第 2 條 ALWAYS 移除。vision.md §5「本 repo 連接 AWS Security Agent 產生驗收資料」屬於驗收資料來源，留給 Requirements Analysis 處理，不當作開發實務。

- 2026-12-14 — 整合時把 Q5 的「禁止 `any` 規則」具體寫成 `@typescript-eslint/no-explicit-any`；Q2 改答後沒有另設替代的合併關卡，開 PR 前的本機檢查（test、tsc、Prettier、ESLint）就是合併前提。

## Deviations
- 2026-12-14 — questions 檔 Q6 的 `[Answer]:` 仍是 A；實際採用的是確認過的摘要（照草稿但移除 AWS Security Agent 那條），所以是 10 條 ALWAYS。
- 2026-12-14 — 給 Construction 的提醒：`.gitignore` 目前沒有 `.env`，vision.md §7 要求加入；AWS Security Agent 留言帳號名稱（`src/config.ts`）未知。
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
- 2026-12-14 — 使用者補充產品定位（交給 Requirements Analysis）：「這兩個工具都是「漏洞來源和修補者」，而 VulnTrack 做的是更上一層：不管漏洞從哪個工具來，都統一排優先級、追修補期限。玉山同時在用 AWS 和 GCP，報告時可以補一句：VulnTrack 的設計不綁定特定雲廠商，之後也能把 CodeMender 的結果接進來，跟 AWS Security Agent 並列為漏洞來源。」→ 需求面：漏洞來源要做成可擴充、不綁雲廠商；CodeMender 是之後可能加入的來源（第一版是否納入要在 Requirements Analysis 確認）。
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
