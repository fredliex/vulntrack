# 實務探索問題（Practices Discovery）

> 這是新專案，還沒有團隊既有的做法。建議答案取自 `vision.md` 與框架預設（`memory/org.md`）。vision.md 已經固定的部分（Vitest、假的 GitHub client、strict TypeScript、npm、只在本機執行等）不再重複問，草稿列在 `discovered-rules.md`，請在 Q6 一併確認。

## Q1. [發行工程師] 程式碼怎麼合進 `main`？

vision.md 規定 `main` 只能透過 Pull Request 合併。框架預設是在本機把每個開發批次（Bolt）的分支直接 squash 合進 `main`，這和 vision.md 衝突，所以要定下實際流程。

A. 每個 Bolt 一條短分支 → push 到 GitHub → 開 PR → 在 GitHub 上以 squash 合併 → 本機 `main` 拉回最新（建議）
B. 同 A，但在 GitHub 上用一般 merge commit（保留分支上的每個 commit）
C. 同 A，但用 rebase 合併
X. Other (please specify)

[Answer]: A

## Q2. [發行工程師] PR 要等 AWS Security Agent 審查完才能合併嗎？

vision.md 要求「至少一個 PR 收到 AWS Security Agent 的自動審查」，這些審查意見之後會被同步進 VulnTrack 當驗收資料。

A. 每個 PR 都要等 AWS Security Agent 審查完成才合併（建議：資料更多，也更安全）
B. 照 vision.md 字面：至少一個 PR 有審查即可，其餘 PR 不必等
C. 每個 PR 都要等審查，並在 GitHub 開啟 `main` 分支保護（禁止直接 push）
X. Other (please specify)

[Answer]: X. AWS Security Agent是用來測試各個應用系統的漏洞，並會把相關漏洞在這個系統做管理，不是這個系統本身要經過AWSS Security Agent才能做PR（摘要確認時修改；原答案 A）

## Q3. [發行工程師] 部署方式

vision.md 寫明只在本機執行、不上線、不用 Docker、不做 CI/CD。框架預設是「合併就部署到 staging」，在這裡不適用。

A. 不部署：只在本機用 `npm run dev` 跑在 http://127.0.0.1:3000；回復方式是 revert PR，或刪掉 `data/app.db` 後重啟（建議）
B. 不部署，但另外在本機寫一個驗證腳本（例如 `npm run verify` = 測試 + 型別檢查），合併前手動執行
X. Other (please specify)

[Answer]: A

## Q4. [開發人員] 先做一條最薄的端到端切片嗎？

Build a thin end-to-end slice first? A walking skeleton is a minimal version that runs the whole way through, built first to prove the pieces connect before the real features go in.（先做最薄的端到端切片？「walking skeleton」是一個能從頭跑到尾的最小版本，先做出來證明各部分接得起來，再加入真正的功能。）

建議的切片：`npm run dev` 啟動 → 列表顯示種子資料 → 按「同步 GitHub」經由注入的假 client 匯入一筆「待分級」漏洞，加上一個 `app.request()` 測試；驗證指令 `npm test && npx tsc --noEmit`，再由你開頁面確認。

A. 是，先做這條切片並由我確認後再做其他功能（建議）
B. 否，直接依功能逐一開發
X. Other (please specify)

[Answer]: A

## Q5. [開發人員] 格式化與 lint 工具

vision.md 沒有指定格式化或 lint 工具，只要求 `npx tsc --noEmit` 無錯誤。

A. Prettier + ESLint（typescript-eslint，含禁止 `any` 規則），開 PR 前必跑
B. 只用 Prettier 統一格式，不加 ESLint
C. 都不引入，只靠 `npx tsc --noEmit`（建議：workshop 範圍小、依賴少）
X. Other (please specify)

[Answer]: A

## Q6. [開發人員] 硬性規則清單是否正確？

`discovered-rules.md` 從 vision.md 整理出 11 條必須（ALWAYS）與 9 條禁止（NEVER），核准後會寫進專案規則，之後每個階段都會遵守。其中兩條特別請你看：「固定技術棧」那條 ALWAYS，以及「NEVER 使用 Docker、部署雲端或建立 CI/CD」。

A. 全部正確，照草稿寫入
B. 大致正確，但要修改其中幾條（請說明哪幾條、怎麼改）
X. Other (please specify)

[Answer]: A

## Q7. [品質工程師] 測試要先寫還是後寫？

vision.md 已固定測試工具與必測案例清單（優先級四級、逾期邊界、狀態流程、同步去重、Issue 關閉回寫、token 缺失與錯誤處理、404），但沒說先寫還是後寫。

A. 後寫（test-after）：每完成一層程式就寫並執行該層的測試（框架預設）
B. 先寫（tdd）：所有功能都先寫失敗的測試再實作
C. 混合（custom）：優先級、逾期、狀態流程這類業務規則先寫測試；HTTP 路由、畫面與 GitHub 同步完成後再補測試（建議：規則明確，最適合先寫測試）
X. Other (please specify)

[Answer]: A

## Q8. [品質工程師] 要設定測試覆蓋率門檻嗎？

workshop 範圍預設不設覆蓋率門檻，只要求既有測試保持全綠；vision.md 的必測案例清單本身就是驗收標準。

A. 不設門檻，以 vision.md 的必測案例清單為準（建議）
B. 設 80% 行覆蓋率門檻（需另加 `@vitest/coverage-v8`）
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- 合併流程：每個 Bolt 一條短分支 → push → 開 PR → 在 GitHub 上 squash 合併 → 本機 `main` 拉回最新（Q1）
- AWS Security Agent：它是用來測試各應用系統漏洞的工具，找到的漏洞交給 VulnTrack 管理（是漏洞來源之一）；**不是**本專案 PR 的合併關卡，PR 合併不必等它審查（Q2）
- 部署：不部署，只在本機用 `npm run dev` 跑在 http://127.0.0.1:3000；回復方式是 revert PR，或刪掉 `data/app.db` 後重啟（Q3）
- 先做端到端切片：啟動 → 列表顯示種子資料 → 經假 client 同步匯入一筆「待分級」漏洞 + `app.request()` 測試，以 `npm test && npx tsc --noEmit` 驗證，由你確認後再做其他功能（Q4）
- 格式化與 lint：Prettier + ESLint（typescript-eslint，含禁止 `any` 規則），開 PR 前必跑（Q5）
- 硬性規則：`discovered-rules.md` 照草稿寫入，但第 2 條 ALWAYS「讓本專案 repo 連接 AWS Security Agent，使 PR 接受自動審查」依 Q2 移除，剩 10 條 ALWAYS 與 9 條 NEVER（Q6）
- 測試順序：後寫（test-after），每完成一層程式就寫並執行該層的測試（Q7）
- 覆蓋率：不設門檻，以 vision.md 的必測案例清單為準（Q8）

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

## Requested Changes Feedback

要修改哪些答案？

[Answer]: AWS Security Agent是用來測試各個應用系統的漏洞，並會把相關漏洞在這個系統做管理，不是這個系統本身要經過AWSS Security Agent才能做PR
