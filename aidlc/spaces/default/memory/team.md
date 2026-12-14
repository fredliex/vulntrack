# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- 我們以 `main` 為唯一主幹，採短生命週期分支開發（trunk-based，形狀接近 GitHub Flow）：不設 `develop`、`release/*` 等長期分支（Q1）。
- 每個 Bolt 從最新的 `main` 開一條短分支；完成後 push 到 GitHub，開一個 Pull Request，在 GitHub 上以 squash 合併，`main` 上每個 Bolt 對應一個提交（以 Bolt 的 slug 命名），合併後把本機 `main` 拉回最新（Q1）。
- `main` 只透過 GitHub 私有 repo 上的 Pull Request 合併，不直接 push（`vision.md` §7）。
- 開 PR 前，我們在本機確認 `npm test` 全綠、`npx tsc --noEmit` 無型別錯誤，並已跑過 Prettier 與 ESLint（Q5、`vision.md` §5）。這些都通過後即可合併，PR 不需要等待任何外部自動審查。
- AWS Security Agent 是用來測試各個應用系統漏洞的工具，它找到的漏洞是 VulnTrack 要管理的來源之一；它不是本專案 PR 的合併關卡，本專案的 PR 合併不必等它審查（Q2）。
- 使用者要求的提交，一律落在當下所在的分支；只有使用者要求，或依上述 Bolt 流程時，才另開分支。
- **Integration branch**: main
- **Changes reach main**: by pull request

## Walking Skeleton

- 本專案一律先做一條從頭走到尾的最薄端到端切片（skeleton on），人確認後才做其他功能（Q4）。
- 切片內容：`npm run dev` 啟動 Hono 伺服器 → 開 `http://127.0.0.1:3000` 看到一頁繁體中文的漏洞列表，顯示 SQLite 的種子資料 → 按「同步 GitHub」，經由注入的假 GitHub client 匯入一筆「待分級」漏洞並出現在列表中；同時至少有一個走過 `app.request()` 的測試（Q4）。
- 驗證指令：`npm test && npx tsc --noEmit`，再由人開啟頁面確認畫面與同步結果（Q4）。
- 驗證通過並經人核准骨架檢查點後，才進行後續 Unit。

## Testing Posture

- **Methodology**: test-after
- **Methodology evidence**: 實務訪談 Q7 人選擇 A（後寫，test-after：每完成一層程式就寫並執行該層的測試）；`vision.md` 只規定測試工具與必測案例，未指定先寫或後寫，與此選擇不衝突。
- **Ordering**: 每完成一個可測試的程式層（例如優先級與逾期規則、狀態流程、同步服務、HTTP 路由），就立即為該層撰寫並執行測試，全部通過後才進到下一層。
- 覆蓋率：不設行覆蓋率門檻；以 `vision.md` §5 的必測案例清單為最低要求（四個優先級各至少一例、逾期邊界、P1 不可接受風險、同步去重、Issue 不重開、PR 關閉回寫、無 token 與 API 錯誤處理、404），既有測試一律保持全綠（Q8）。
- 測試框架：Vitest，以 `npm test` 執行；HTTP 以 Hono 的 `app.request()` 測試（`vision.md` §7）。
- 測試隔離：測試一律使用假的 GitHub client（以介面注入），不呼叫真正的 GitHub；每個測試使用獨立的記憶體 SQLite；測試可以注入「今天」的日期，讓逾期與期限計算可重現（`vision.md` §5、§7）。
- 品質關卡：開 PR 前在本機執行 `npm test`（全綠）與 `npx tsc --noEmit`（無錯誤）；本專案不建 CI，關卡在本機把守（Q3、Q5、`vision.md` §5）。
- 範圍與策略：scope 為 `workshop`、Test Strategy 為 Minimal；兩者都不降低上述必測案例清單的要求。

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- 我們不部署：本專案只在本機執行，不上線、不部署到雲端、不使用 Docker、不建立 CI/CD（Q3、`vision.md` §1、§3、§7）。這取代 `org.md`「合併即部署到 staging、production 需人工核准」的預設。
- 執行方式：`npm install` 之後 `npm run dev`，服務位於 `http://127.0.0.1:3000`（Q3、`vision.md` §5、§7）。
- 「發佈」等同於 PR 合併進 `main`；驗收是在本機走完 `vision.md` §5 的端到端情境。
- 回復方式：在 GitHub 上 revert 該 PR 後把本機 `main` 拉回最新；或刪除 `data/app.db` 後重新啟動，讓程式重建表格與種子資料（Q3）。

## Code Style

- 格式化與 lint：Prettier 負責格式；ESLint 搭配 typescript-eslint 負責 lint，並開啟禁止 `any` 的規則（`@typescript-eslint/no-explicit-any`）；兩者在開 PR 前必跑，有錯誤就不開 PR（Q5）。
- 語言與編譯：TypeScript `strict: true`，Node.js 24 LTS 寫在 `.nvmrc`，只用 npm（`vision.md` §7）。
- 命名：程式識別字用英文 camelCase，型別與類別用 PascalCase（`vision.md` §7）。
- 使用者看得到的文字一律繁體中文（`vision.md` §7）。
- 型別與資料存取紀律：不使用 `any`；SQL 一律經 Drizzle ORM 或參數化查詢，不用字串拼接（`vision.md` §7）。
- 記錄（log）：不寫個資、token，也不寫完整的程式碼片段（`vision.md` §7）。
- 框架在提出程式風格建議前，先讀專案的 Prettier／ESLint 設定；設定已涵蓋的規則不再另提建議。
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
