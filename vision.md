# Vision — VulnTrack：AI 時代的應用系統漏洞管理工具（第一片：漏洞管理 × GitHub 整合）

## 1. 我們要做什麼、給誰用

駭客開始用 AI 工具分析公開漏洞、自動產生攻擊程式並大量掃描，漏洞從公開到被實際攻擊的時間已經從幾個月縮短到幾天甚至幾小時。我們的資安與應用系統團隊目前用 Excel 追蹤漏洞：掃描結果散在 GitHub 的 Dependabot 警示和 Pull Request 審查意見裡，要人工抄進表格；修補工作又要另外開單，漏洞修好了沒，得再回頭對表。第一版要做一個本機網頁：從 GitHub 同步漏洞來源，依「嚴重度 × 是否對外曝露 × 是否已有公開攻擊程式」自動排出優先級與修補期限，一鍵在 GitHub 開修補 Issue，並在 Issue 被 PR 關閉時自動回寫狀態。只在本機執行，不上線，資料與 repo 內容全部虛構。AI 修補建議是第二片（見 `vision-slice2.md`）。

## 2. 第一版包含（IN scope）

- 漏洞的新增與編輯：標題、受影響系統、嚴重度（Critical／High／Medium／Low）、是否對外曝露、是否已有公開攻擊程式、發現日期、處理人、來源（手動／Dependabot／AWS Security Agent）與來源連結
- 依規則自動算出優先級與修補期限（從發現日期起算），超過期限且未關閉的標為「逾期」：
  - P1（3 天）：嚴重度 Critical 或 High，**且**對外曝露，**且**已有公開攻擊程式
  - P2（14 天）：其他 Critical；或 High 且（對外曝露或已有公開攻擊程式）
  - P3（60 天）：其他 High；或 Medium 且對外曝露
  - P4（180 天）：其餘
- 狀態流程：新發現 → 處理中 → 已修復 → 已關閉；「已修復」改為「已關閉」必須填寫複測方式。P2～P4 可改為「接受風險」並填寫理由；**P1 不允許接受風險**
- 從 GitHub 同步（按「同步 GitHub」執行，不用 webhook）：
  - 匯入設定的 repo 的 Dependabot 警示，以及 AWS Security Agent 在 Pull Request 留下的審查意見，建立為「新發現」漏洞；以來源連結去重，重複同步不會重複建立
  - 匯入的漏洞標為「待分級」，人補完「是否對外曝露」「是否已有公開攻擊程式」後才算出優先級
  - 已關聯 Issue 的漏洞，若該 Issue 已被合併的 PR 關閉，漏洞自動改為「已修復」（仍需人填複測方式才能關閉）
- 一鍵開 GitHub Issue：標題、說明、修補期限、VulnTrack 連結，加上優先級 label（P1～P4）；Issue 連結存回漏洞；已有關聯 Issue 就不重開
- 漏洞列表與總覽：列表可依優先級、狀態、來源篩選，可只看逾期或待分級，預設依優先級、再依修補期限排序；總覽頁顯示各優先級未關閉數、逾期數、待分級數、已關閉漏洞的平均修補天數。啟動時自動載入 10 筆虛構手動漏洞作為種子資料（P1～P4 都有，含至少 2 筆逾期），已有資料就不重複載入

## 3. 第一版不包含（OUT of scope）

- AI 修補建議（第二片）
- GitHub webhook、GitHub App；只用 personal access token 與 REST API
- GitHub Code scanning 警示（私有 repo 需另購授權）
- 自動建立分支、開 Pull Request、合併 PR
- 串接漏洞情資來源（如 CISA KEV、EPSS）自動判斷「已有公開攻擊程式」
- App 程式直接呼叫 AWS Security Agent API；任何渗透測試
- 帳號登入、角色權限、寄信或通知、部署到雲端、Docker、CI/CD

## 4. 已知未決的問題（Open questions）

- AWS Security Agent 在 PR 的審查意見格式還沒實際看過：要怎麼從留言判斷**嚴重度**？還是一律先匯入為「待分級」、由人填嚴重度？請在 Requirements Analysis 問我
- 「對外曝露」或「已有公開攻擊程式」事後被改成「是」、優先級升級時，修補期限要從變更日重新起算，還是維持從發現日起算？

## 5. 第一版驗收條件（Definition of Done）

- `npm run dev` 一個指令啟動；開 http://127.0.0.1:3000 → 按「同步 GitHub」→ 看到從 Dependabot 與 AWS Security Agent 匯入的「待分級」漏洞 → 補上曝露與攻擊程式欄位，看到優先級與期限 → 一鍵開 GitHub Issue，在 GitHub 看到帶 P1 label 的 Issue → 用 PR 修補並在 PR 寫 `Fixes #<issue>` 合併 → 再按「同步 GitHub」→ 漏洞變成「已修復」
- `npm test` 全綠、`npx tsc --noEmit` 無型別錯誤；**測試一律用假的 GitHub client，不呼叫 GitHub**，至少包含：
  - 優先級規則：四個優先級各至少一個案例，含「High 對外曝露但沒有公開攻擊程式 → P2」
  - 逾期判斷邊界：P1 在發現後第 3 天不算逾期、第 4 天算逾期；已關閉的不算逾期（測試能指定「今天」的日期）
  - P1 改為「接受風險」會被拒絕；「新發現」不能直接改成「已關閉」
  - 同步兩次，同一個來源連結只會有一筆漏洞；已有關聯 Issue 的漏洞再按開 Issue 不會重開
  - 關聯 Issue 被已合併的 PR 關閉 → 同步後漏洞變「已修復」；Issue 只是被手動關閉 → 漏洞狀態不變
  - 沒設定 GitHub token 時，GitHub 按鈕停用、其他功能正常；GitHub API 回錯誤時頁面顯示「GitHub 同步失敗」，不回 500
  - 不存在的漏洞回 404
- 本專案自己的 GitHub repo 連接 AWS Security Agent，每個 Bolt 以 PR 合併，至少一個 PR 收到 AWS Security Agent 的自動審查；這些審查意見就是驗收時同步進 VulnTrack 的資料。若 GitHub 串接無法完成，改用 Claude Code 的 `aws-agents-for-devsecops` plugin 審查，並手動登錄一筆 finding

## 6. 使用者情境（給 Requirements Analysis 用）

1. 資安人員按「同步 GitHub」→ 匯入 3 筆 Dependabot 警示與 1 筆 AWS Security Agent 審查意見，都標為「待分級」；再按一次同步 → 沒有新增重複的漏洞
2. 資安人員把其中一筆 High 漏洞標為「對外曝露」「已有公開攻擊程式」→ 系統判為 P1、期限為發現日加 3 天 → 按「開 GitHub Issue」→ GitHub 出現帶 P1 label 的 Issue，漏洞頁顯示 Issue 連結
3. 開發人員用 PR 修好並關閉 Issue → 資安人員按「同步 GitHub」→ 漏洞變「已修復」→ 填寫複測方式後改為「已關閉」→ 總覽的平均修補天數更新
4. GitHub token 過期，資安人員按「同步 GitHub」→ 看到「GitHub 同步失敗：請確認 token」，既有資料都還在

## 7. 技術限制（這次 workshop 固定）

- 語言 / 版本：TypeScript（`strict: true`）、Node.js 24 LTS（寫在 `.nvmrc`）；前後端都用 TypeScript
- 套件管理：npm（`package.json` + `package-lock.json`）；不用 yarn、pnpm
- 框架：Hono（`@hono/node-server`）+ Hono JSX 伺服器端渲染 + 一份手寫 `public/style.css`；不引入 React、Vue 等前端框架，也不需要前端 build（Vite、webpack）
- 執行 TypeScript：開發時用 `tsx` 直接執行，不先編譯
- 資料儲存：Drizzle ORM + better-sqlite3，SQLite 檔案 `data/app.db`；啟動時建表，不做 migration
- 輸入驗證：zod
- GitHub 整合：`@octokit/rest`；token 與 repo 從 `.env` 的 `GITHUB_TOKEN`、`GITHUB_REPO`（格式 `owner/repo`）讀取，`.env` 列入 `.gitignore`；token 用 fine-grained personal access token，只給這個 repo 的 Issues 讀寫、Pull requests 唯讀、Dependabot alerts 唯讀；AWS Security Agent 的審查意見以留言作者的帳號名稱辨識，帳號名稱寫在 `src/config.ts` 的常數；GitHub client 以介面注入，測試時換成假的實作
- 版本控制：GitHub 私有 repo（個人帳號或測試用 organization，不用公司 org）；`main` 只透過 Pull Request 合併；repo 內只有本專案的虛構資料與程式碼
- 測試框架：Vitest，用 Hono 的 `app.request()` 測 HTTP；每個測試用獨立的記憶體 SQLite
- 執行方式：`npm install` 之後 `npm run dev`；測試 `npm test`
- 不得使用：Express、NestJS、Next.js、Prisma、TypeORM、字串拼接 SQL、LangChain 等 agent 框架、任何真實金流或寄信 SDK、JWT／OAuth 套件、Docker、`any` 型別
- 使用者看得到的文字繁體中文；程式識別字英文 camelCase、型別與類別 PascalCase；log 不寫個資、token，也不寫完整的程式碼片段
