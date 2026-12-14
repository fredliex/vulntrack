# VulnTrack 分工計畫（工作坊 Break-out）

> 依據：已核准的 `requirements.md`、`stories.md`（26 則故事）、`mockups.md`，放在 `aidlc/spaces/default/intents/261214-vulntrack-build/inception/` 下。
> 團隊：D.C（PO 兼 QA）、彥志（Dev 1）、彥煒（Dev 2）、金泓（Dev 3）。成員 email 與角色對照見 `docs/team-roles.md`。
> 這份計畫是 PO 的分工草案。AI-DLC 後面的 Units Generation 與 Delivery Planning 階段會產出正式的 Unit 切分與 Bolt 順序；兩者有出入時，以核准後的 Delivery Planning 為準。

## 1. 一句話目標

一個只在本機執行的漏洞管理網頁。它從 GitHub 同步 Dependabot 與 AWS Security Agent 的漏洞，依「嚴重度 × 是否對外曝露 × 是否已有公開攻擊程式」自動排出 P1～P4 與修補期限，一鍵開修補 Issue，並在 Issue 被 PR 關閉時自動回寫狀態。

**定位**：AWS Security Agent、CodeMender 都是「漏洞來源和修補者」，VulnTrack 做的是更上一層：不管漏洞從哪個工具來，都統一排優先級、追修補期限。VulnTrack 的設計不綁定特定雲廠商，之後也能把 CodeMender 的結果接進來，跟 AWS Security Agent 並列為漏洞來源。

## 2. 角色與分工

| 角色 | 負責範圍 | 對應故事 | 主要檔案（預計） |
|------|----------|----------|------------------|
| **PO** | 驗收故事、回答需求問題、準備 juice-shop 示範 fork、整合報告 | 全部（驗收） | `vision.md`、`docs/` |
| **Dev 1：平台與骨架** | 專案初始化、資料庫、版面與樣式、列表、詳細頁、種子資料（**第一個做，其他人等它合併**） | US6.4、US5.1、US6.3、US1.1（按鈕與訊息區） | `package.json`、`src/server.ts`、`src/db/`、`src/views/layout.tsx`、`public/style.css` |
| **Dev 2：分級與狀態規則** | 優先級、期限、逾期、狀態流程、新增與編輯表單、總覽 | US2.1～US2.4、US4.1、US4.3～US4.6、US6.1、US6.2、US5.2 | `src/domain/`、`src/routes/vulns.ts`、`src/views/` |
| **Dev 3：GitHub 整合** | GitHub client 介面與假 client、同步（Dependabot、AWS Security Agent）、去重、PR 回寫、開 Issue、錯誤處理 | US1.1～US1.5、US3.1、US3.2、US4.2、US7.1～US7.3 | `src/github/`、`src/sync/`、`src/config.ts` |
| **QA** | 測試計畫、必測清單對照、假 GitHub 資料、端到端驗收、無障礙檢查、PR 測試審查 | `vision.md` §5 必測清單、§6 四個情境 | `test/`、`docs/test-plan.md` |

## 3. 進行順序

```mermaid
flowchart LR
  A[Dev 1 骨架 PR] --> B[Dev 2 規則與表單]
  A --> C[Dev 3 GitHub 整合]
  B --> D[整合：開 Issue 前提、回寫已修復]
  C --> D
  D --> E[QA 端到端驗收]
  Q[QA 測試計畫與假資料] --> B
  Q --> C
  P[PO 準備 juice-shop fork] --> E
```

文字版：Dev 1 先做骨架並合併；接著 Dev 2 與 Dev 3 並行，QA 同時準備測試計畫與假資料，PO 準備示範 fork；最後整合「開 Issue 的前提」和「回寫已修復」，由 QA 做端到端驗收。

1. **第 1 步（Dev 1，其他人先讀規格）**：walking skeleton。`npm run dev` → 列表顯示種子資料 → 按「同步 GitHub」，經假 client 匯入一筆待分級漏洞 → 至少一個 `app.request()` 測試。驗證指令：`npm test && npx tsc --noEmit`，再由 PO 開頁面確認。
2. **同時進行**：
   - Dev 2、Dev 3 先一起定好兩個介面，寫在骨架 PR 中，之後不各自改：
     - `Vuln` 型別與資料表欄位
     - `GitHubClient` 介面
   - QA 寫 `docs/test-plan.md`：把必測清單對到故事的 AC 編號。
3. **第 2 步（並行）**：Dev 2 做分級與狀態規則，Dev 3 做 GitHub 整合。
4. **第 3 步（整合）**：
   - 開 Issue 的前提（只有已分級、狀態為新發現或處理中才能開）
   - 同步時的「已修復」回寫要走狀態規則
5. **第 4 步（QA）**：在 juice-shop fork 上走完 `vision.md` §6 的四個情境，並做無障礙人工檢查。

## 4. GitHub 上的工作方式

- 依 `team.md`：每個 Bolt 從最新的 `main` 開短分支，開 PR，在 GitHub 上 squash 合併，不直接 push 到 `main`。
- 開 PR 前，在本機確認 `npm test` 全綠、`npx tsc --noEmit` 無錯誤，並跑過 Prettier 與 ESLint。
- 每個 PR 至少一位組員審查；有測試的 PR 由 QA 審查。
- 每項任務開一個 GitHub Issue，PR 說明寫 `Closes #<編號>`。
- 分支命名：`unit/<slug>`，例如 `unit/skeleton`、`unit/priority-rules`、`unit/github-sync`。
- **AI-DLC 紀錄**：同一份 AI-DLC 紀錄（`aidlc-state.md`）不要多人同時推進，否則會衝突。建議由 Dev 1 在主線上繼續跑 `/aidlc`（Domain Design → Units Generation → Delivery Planning），定好 Unit 後，每人再依 Unit 進 Construction。

## 5. GitHub Issue 清單（可直接複製建立）

| # | 標題 | 負責 | 故事 | 依賴 |
|---|------|------|------|------|
| 1 | 專案初始化：npm、TypeScript strict、ESLint、Prettier、Vitest、`.nvmrc`、`.gitignore`（含 `.env`） | Dev 1 | — | — |
| 2 | Walking skeleton：Hono 伺服器、SQLite 資料表、種子資料、列表頁、假 client 同步一筆 | Dev 1 | US6.4、US5.1、US1.1 | #1 |
| 3 | 共同版面與 `public/style.css`（導覽、訊息區、優先級標籤） | Dev 1 | mockups 共同版面 | #2 |
| 4 | 漏洞詳細頁與 404 | Dev 1 | US6.3 | #2 |
| 5 | 列表篩選、排序、分頁（每頁 50 筆） | Dev 1 | US5.1 | #2 |
| 6 | 優先級與修補期限規則（含表格式測試） | Dev 2 | US2.1、US2.2 | #1 |
| 7 | 逾期判斷（注入「今天」） | Dev 2 | US2.4 | #6 |
| 8 | 狀態流程規則與狀態變更紀錄 | Dev 2 | US4.1、US4.3～US4.6 | #6 |
| 9 | 新增與編輯表單（三態欄位、zod 驗證、錯誤摘要；新增時來源可選「手動」或「AWS Security Agent」） | Dev 2 | US6.1（含 AC6.1.6）、US6.2、US2.3 | #4、#6 |
| 10 | 總覽頁 | Dev 2 | US5.2 | #7、#8 |
| 11 | `GitHubClient` 介面、真實 Octokit 實作、假 client | Dev 3 | NFR1 | #1 |
| 12 | 同步 Dependabot 警示（只匯入開啟的、取回所有分頁、去重） | Dev 3 | US1.2、US1.4 | #2、#11 |
| 13 | 同步 AWS Security Agent 審查意見（帳號名稱先用佔位值） | Dev 3 | US1.3 | #12 |
| 14 | PR 合併關閉 Issue 時回寫已修復 | Dev 3 | US4.2 | #8、#12 |
| 15 | 一鍵開 GitHub Issue（P1～P4 label、不重開） | Dev 3 | US3.1、US3.2 | #8、#11 |
| 16 | 沒有 token、GitHub 錯誤分類、同步全有或全無 | Dev 3 | US7.1～US7.3 | #12、#15 |
| 17 | 來源清單可擴充（加一個假來源的測試） | Dev 3 | US1.5 | #12 |
| 18 | 測試計畫：必測清單對照 AC 編號 | QA | `vision.md` §5 | — |
| 19 | 假 GitHub 資料：警示、留言、Issue 關閉事件、各種錯誤 | QA | — | #11 |
| 20 | 端到端驗收：在 juice-shop fork 上走完四個情境 | QA | `vision.md` §6 | #14、#15、#16 |
| 21 | 無障礙人工檢查（鍵盤、放大 200%、對比、螢幕閱讀器） | QA | accessibility-checklist | #9、#10 |
| 22 | 準備示範 fork：開啟 Issues 與 Dependabot、連接 AWS Security Agent、建立 fine-grained token（fork 已建立：`opendiamonds/juice-shop`，`.env` 設 `GITHUB_REPO=opendiamonds/juice-shop`） | PO | OQ2、OQ3 | — |
| 23 | 確認 AWS Security Agent 的留言格式與帳號名稱，填入 `src/config.ts` | PO + Dev 3 | OQ1、OQ2 | #13、#22 |
| 24 | 用 `aws-agents-for-devsecops` plugin 審查 juice-shop（放在 VulnTrack 資料夾外），挑一筆 finding 以來源「AWS Security Agent」手動登錄 | PO + QA | AC6.1.6、`vision.md` §5 備案 | #9 |
| 25 | 技術驗證（spike）：Claude Code 非互動模式能否跑完 plugin 審查、輸出格式能否解析（先由 PO 在 Claude Code 中手動完成 setup） | Dev 3 + PO | OQ4 | #22 |
| 26 | 實驗功能：依目標 GitHub URL 觸發 AWS Security Agent 掃描（白名單、淺層 clone、runner 介面 + 假 runner 與假 clone、背景執行、掃描紀錄頁、去重匯入、安全限制 A17） | Dev 3 | US1.6 | #12、#25、#27 |
| 27 | 上傳 AWS Security Agent 報告（JSON，至少支援 `aws securityagent list-findings` 格式；建立掃描紀錄並匯入 finding） | Dev 3 | US1.7 | #12 |
| 28 | 掃描功能的測試資料與驗收：範例報告檔、白名單與錯誤情境、在 juice-shop 上實際掃描一次 | QA | US1.6、US1.7 | #26、#27 |

## 6. 報告大綱（上台用）

| 段落 | 報告人 | 內容 |
|------|--------|------|
| 1. 問題與定位 | PO | Excel 追蹤跟不上「漏洞公開到被攻擊只剩幾天」；VulnTrack 是在漏洞來源上面一層的統一管理平台，不綁定特定雲廠商，可並列 AWS Security Agent 與 CodeMender |
| 2. 需求與故事 | PO | 4 級優先級規則表、5 種狀態流程、26 則故事分 7 組；PO 在過程中修正 AI 的地方（AWS Security Agent 是漏洞來源，不是 PR 關卡），並由學習迴圈寫進專案規則 |
| 3. 畫面設計 | PO 或 Dev 1 | 6 個畫面、不寫前端 JS、WCAG 2.1 AA |
| 4. 架構與實作 | Dev 1～3 | 技術棧、GitHub client 注入、同步全有或全無、分工方式 |
| 5. 品質 | QA | 必測清單覆蓋情況、`npm test` 與 `npx tsc --noEmit` 結果、端到端情境示範 |
| 6. AI-DLC 心得 | 全組 | 人類審批關卡、問題檔、審查者、學習迴圈；`/aidlc-session-cost` 的 token 用量 |
| 7. 下一步 | PO | 接入 CodeMender、AI 修補建議（`vision-slice2.md`） |
