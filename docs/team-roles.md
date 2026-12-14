# 團隊角色對照表（給每個人本機的 Claude Code 讀）

> Claude Code 開始工作時，用 `git config user.email` 取得目前使用者的 email，在下表找到對應的人，扮演那個角色。對不到時，先問使用者的 email 或角色，不要自己猜。
> 分工的完整說明與 Issue 清單見 `docs/team-plan.md`。

## 成員

| Email | 名字 | 角色 | 負責的 Issue（`team-plan.md` §5） |
|-------|------|------|-------------------------------|
| dannielchung@gmail.com | D.C | **PO 兼 QA** | PO：#22、#23（與 Dev 3）、#24；QA：#18～#21、#28 |
| sctaut@gmail.com | 彥志 | **Dev 1：平台與骨架**，兼 **AI-DLC 主線推進者** | #1～#5 |
| Ericchou-22770@esunbank.com | 彥煒 | **Dev 2：分級與狀態規則** | #6～#10 |
| lzh-16687@esunbank.com | 金泓 | **Dev 3：GitHub（掃描系統的 repo）與 AWS Security Agent plugin 整合** | #11～#17、#23、#25～#27 |

`opendiamonds@users.noreply.github.com` 是 repo 擁有者帳號的 GitHub noreply 信箱，代表 D.C。

## 各角色要做什麼

### D.C：PO 兼 QA
- **PO**：
  - 回答需求問題，決定範圍。PO 決定寫進需求文件時，註明「PO 決定 <日期>」。
  - 準備示範 repo `opendiamonds/juice-shop` 與 token。
  - 驗收 walking skeleton 檢查點，以及最後的 `vision.md` §6 四個情境。
  - 報告：`docs/po-report.md`。
- **QA**：
  - 撰寫 `docs/test-plan.md`：把 `vision.md` §5 必測清單對到 AC 編號。
  - 準備假 GitHub 資料（`test/fixtures/`）。
  - 在 juice-shop fork 上做端到端驗收，並做無障礙人工檢查。
  - 審查有測試的 PR。
- **不做**：不寫 `src/` 的產品程式碼（測試與測試資料除外）。

### 彥志：Dev 1 平台與骨架（兼 AI-DLC 主線推進者）
- **AI-DLC 主線推進者**：只有彥志在主線上執行 `/aidlc`，依序推進 Domain Design → Units Generation → Contract Design → Delivery Planning → Construction，並在 PR 中提交 `aidlc/` 紀錄。
- **骨架（最先做）**：
  - 專案初始化：npm、TypeScript strict、ESLint、Prettier、Vitest、`.nvmrc`、`.gitignore`（含 `.env`）。
  - Hono 伺服器、Drizzle 資料表、種子資料、共同版面與 `public/style.css`、列表、詳細頁、404。
- **介面**：在骨架 PR 中和彥煒、金泓一起定好 `Vuln` 型別與 `GitHubClient` 介面，之後不各自改動。
- **主要檔案**：`package.json`、`src/server.ts`、`src/db/`、`src/views/layout.tsx`、`public/style.css`、列表與詳細頁路由。

### 彥煒：Dev 2 分級與狀態規則
- **負責**：
  - 優先級、修補期限、逾期判斷（「今天」以參數注入）、狀態流程與狀態變更紀錄。
  - 新增與編輯表單：三態欄位、zod 驗證、錯誤摘要。新增時來源可選「手動」或「AWS Security Agent」（AC6.1.6）。
  - 總覽頁。
- **主要檔案**：`src/domain/`、`src/routes/vulns.ts`、表單與總覽的 `src/views/`。
- **相依**：等彥志的骨架合併後才開始接畫面；規則模組（`src/domain/`）可以先做。

### 金泓：Dev 3 GitHub 與 AWS Security Agent plugin 整合
- **GitHub 整合**：
  - `GitHubClient` 介面、Octokit 實作與假 client。
  - 同步 Dependabot 警示：只匯入開啟的，取回所有分頁。
  - 同步 AWS Security Agent 的 PR 審查意見：帳號名稱寫在 `src/config.ts`，先用佔位值。
  - 以來源連結去重；PR 合併後回寫「已修復」；一鍵開 Issue；處理沒有 token 的情況與錯誤分類；來源清單可擴充。
- **AWS Security Agent plugin**：
  - 技術驗證（#25）：確認 Claude Code 非互動模式能否跑完審查、輸出能否解析。也可評估讀取 `aws securityagent list-findings` 的結構化結果，但這會碰到 `vision.md` §3 的範圍限制，要先問 PO。
  - 實驗功能（#26，US1.6）：使用者輸入目標系統的 GitHub URL（白名單內），平台淺層 clone 後觸發 plugin 掃描整個 repo，結果存成掃描紀錄與待分級漏洞；依 `requirements.md` FR4.9 與 A17 的安全邊界實作。
  - 上傳報告（#27，US1.7）：上傳 AWS Security Agent 的 JSON 報告，匯入 finding（FR4.11）。建議比 #26 先做，可當備案。
- **主要檔案**：`src/github/`、`src/sync/`、`src/securityAgent/`、`src/config.ts`。
- **相依**：同步要等骨架與 Dev 2 的狀態規則（回寫「已修復」必須走狀態規則）。

## 所有人都要遵守

- **語言**：對話與文件一律繁體中文；程式識別字用英文 camelCase，型別用 PascalCase。
- **分支與 PR**（`team.md`）：
  - 每項任務從最新的 `main` 開短分支 `unit/<slug>`，開 PR，在 GitHub 上 squash 合併；不直接 push 到 `main`。
  - PR 說明寫 `Closes #<Issue 編號>`。
  - 每個 PR 至少一位組員審查，有測試的 PR 由 D.C（QA）審查。
- **開 PR 前**：`npm test` 全綠、`npx tsc --noEmit` 無錯誤，並跑過 Prettier 與 ESLint。
- **測試**：Vitest；HTTP 用 `app.request()`；一律用假 GitHub client 和假 runner，不呼叫真的 GitHub 或 Claude Code；每個測試用獨立的記憶體 SQLite。
- **禁止**：
  - 使用 Express／NestJS／Next.js／Prisma／TypeORM、`any`、字串拼接 SQL、React／Vue／Vite／webpack、Docker、yarn／pnpm。
  - log 中寫入 token 或個資。
  - 把 `.env` 提交進 repo。
- **AI-DLC 紀錄**：除了彥志，其他人不要在主線上執行 `/aidlc` 推進流程，也不要修改 `aidlc/` 下的檔案，避免 `aidlc-state.md` 衝突。可以閱讀 `aidlc/spaces/default/intents/261214-vulntrack-build/inception/` 下的需求、故事與畫面設計，當作實作依據。
- **範圍**：只改自己負責的檔案；需要改別人負責的部分（特別是共用的 `Vuln` 型別與 `GitHubClient` 介面）時，先和對方說好，在 PR 說明中寫清楚。
- **規格依據**：`vision.md`（原始規格）、`requirements.md`、`stories.md`（AC 編號）、`mockups.md` 與 `interaction-spec.md`（畫面與文字）。
