# VulnTrack 第一版需求（漏洞管理 × GitHub 整合）

> 來源標記：`[vision §n]` = `vision.md` 第 n 節；`[Q<n>]` = `requirements-analysis-questions.md` 的回答；`[practices]` = 已核准的團隊實務（`team-practices.md`）；`[使用者補充]` = 使用者在對話中補充的產品定位；`[assumption]` = 我做的假設，列在「假設」一節，請檢查。

## 1. 意圖分析

- **要解決的問題**：資安與應用系統團隊用 Excel 追蹤漏洞。掃描結果散在 GitHub 的 Dependabot 警示和 PR 審查意見裡，要人工抄進表格；修補要另外開單，修好了沒還得回頭對表。漏洞從公開到被攻擊的時間已經縮短到幾天甚至幾小時，人工流程跟不上。[vision §1]
- **目標**：一個只在本機執行的網頁。它從 GitHub 同步漏洞，依「嚴重度 × 是否對外曝露 × 是否已有公開攻擊程式」自動排出優先級與修補期限，一鍵開修補 Issue，並在 Issue 被 PR 關閉時自動回寫狀態。[vision §1]
- **定位**：AWS Security Agent、CodeMender 這類工具是「漏洞來源和修補者」。VulnTrack 在它們上面一層：不管漏洞從哪個工具來，都用同一套規則排優先級、追修補期限。設計不綁定特定雲廠商，之後可以把 CodeMender 等其他來源接進來。[使用者補充][Q5]
- **使用者**：資安人員（同步、分級、開 Issue、關閉）；開發人員（在 GitHub 上用 PR 修補）。單人、本機使用，沒有登入。[vision §3、§6]
- **類型與規模**：全新專案（greenfield），單一服務，複雜度中等，深度 Standard。

## 2. 功能需求

### FR1 漏洞資料維護

- **FR1.1 新增漏洞**：系統提供表單，讓使用者手動新增一筆漏洞。欄位：標題、受影響系統、嚴重度（Critical／High／Medium／Low）、是否對外曝露、是否已有公開攻擊程式、發現日期、處理人、來源、來源連結。手動新增時來源可選「手動」或「AWS Security Agent」，預設「手動」；選「AWS Security Agent」用於登錄在 GitHub 以外取得的 AWS Security Agent 審查結果（例如 Claude Code 的 `aws-agents-for-devsecops` plugin）。[vision §2、§5][PO 決定 2026-12-14]
  - Given 使用者填好必填欄位（標題、受影響系統、嚴重度、發現日期）
    When 送出表單
    Then 建立一筆狀態為「新發現」的漏洞，並依 FR2 算出優先級與修補期限
  - Given 標題空白，或發現日期晚於今天
    When 送出表單
    Then 不建立漏洞；頁面標出有錯的欄位與原因，使用者已填的內容全部保留 [assumption A3]
  - Given 來源選「AWS Security Agent」
    When 送出表單
    Then 建立的漏洞來源為「AWS Security Agent」，在列表依來源篩選時與同步匯入的 AWS Security Agent 漏洞列在一起；手動新增仍一定已分級（A2）[PO 決定 2026-12-14]
- **FR1.2 編輯漏洞**：使用者可以編輯 FR1.1 的欄位（來源與來源連結除外），存檔後優先級與期限依 FR2 重算。[vision §2]
  - Given 一筆 P3 漏洞
    When 把「已有公開攻擊程式」和「對外曝露」都改成「是」，且嚴重度為 High
    Then 存檔後變成 P1，期限 = 發現日 + 3 天（不從變更日重算）[Q2]
  - Given 編輯時把嚴重度清空
    When 存檔
    Then 不儲存，標出錯誤欄位，保留輸入
- **FR1.3 漏洞詳細頁**：每筆漏洞有自己的頁面，顯示全部欄位、優先級、期限、是否逾期、狀態、狀態變更紀錄（含理由與複測方式），以及關聯的 GitHub Issue 連結。[vision §2、§6]
  - Given 不存在的漏洞編號
    When 開啟它的詳細頁或對它送出任何操作
    Then 回應 HTTP 404，頁面顯示「找不到這筆漏洞」[vision §5]
- **FR1.4 來源欄位**：來源的值為「手動」「Dependabot」「AWS Security Agent」三種之一，畫面上的名稱都來自同一份來源清單。[vision §2][Q5]
  - Given 三種來源各有一筆漏洞
    When 在列表依來源篩選
    Then 只顯示該來源的漏洞

### FR2 優先級、期限與逾期

- **FR2.1 優先級規則**：嚴重度、曝露、攻擊程式三項都有值時，系統依下表算出優先級。由上往下比對，第一個符合的就是結果。[vision §2]

  | 優先級 | 期限 | 條件 |
  |--------|------|------|
  | P1 | 3 天 | 嚴重度 Critical 或 High，**且**對外曝露，**且**已有公開攻擊程式 |
  | P2 | 14 天 | 其他 Critical；或 High 且（對外曝露或已有公開攻擊程式） |
  | P3 | 60 天 | 其他 High；或 Medium 且對外曝露 |
  | P4 | 180 天 | 其餘 |

  - Given Critical、對外曝露、已有攻擊程式 → Then P1
  - Given High、對外曝露、沒有公開攻擊程式 → Then P2 [vision §5]
  - Given Critical、不曝露、沒有攻擊程式 → Then P2
  - Given High、不曝露、沒有攻擊程式 → Then P3
  - Given Medium、對外曝露 → Then P3
  - Given Medium、不曝露 → Then P4；Given Low（任何組合）→ Then P4
- **FR2.2 修補期限**：期限 = 發現日期 + 該優先級的天數。優先級之後改變時，期限照新優先級重算，仍然從發現日起算。[vision §2][Q2]
  - Given 發現日 2026-12-01、P1
    Then 期限為 2026-12-04
  - Given 發現日 2026-12-01 時為 P3；2026-12-11 改成 P1
    Then 期限變成 2026-12-04，且立刻顯示逾期
- **FR2.3 逾期判斷**：「今天」晚於期限，而且狀態不是「已關閉」或「接受風險」時，漏洞為逾期。沒有優先級（待分級）的漏洞不算逾期。[vision §2][Q3][assumption A5]
  - Given P1、發現日 D
    When 今天是 D+3
    Then 不算逾期 [vision §5]
  - When 今天是 D+4
    Then 算逾期 [vision §5]
  - Given 一筆已過期限的「已關閉」漏洞
    Then 不算逾期 [vision §5]
  - Given 一筆已過期限的「接受風險」漏洞
    Then 不算逾期 [Q3]
- **FR2.4 待分級**：從 GitHub 匯入的漏洞在缺少分級欄位時標為「待分級」，沒有優先級和期限。Dependabot 匯入的漏洞缺「是否對外曝露」「是否已有公開攻擊程式」；AWS Security Agent 匯入的漏洞另外還缺嚴重度。人補齊後，系統才算出優先級和期限。[vision §2][Q1]
  - Given 一筆 AWS Security Agent 匯入、待分級的漏洞
    When 人只補了曝露和攻擊程式，嚴重度還空著
    Then 仍是待分級，沒有優先級
  - When 嚴重度也補上
    Then 不再是待分級，依 FR2.1、FR2.2 算出優先級和期限

### FR3 狀態流程

- **FR3.1 允許的狀態變更**：狀態有「新發現」「處理中」「已修復」「已關閉」「接受風險」五種。只允許下表的變更，其他一律拒絕。[vision §2][Q3][Q8]

  | 從 | 到 | 條件 |
  |----|----|------|
  | 新發現 | 處理中 | 無 |
  | 處理中 | 已修復 | 無（或由 FR4.4 同步自動變更） |
  | 新發現 | 已修復 | 只限 FR4.4 同步自動變更 [assumption A7] |
  | 已修復 | 已關閉 | 必須填寫複測方式 |
  | 新發現／處理中／已修復 | 接受風險 | 優先級為 P2～P4，且必須填寫理由 |
  | 接受風險 | 處理中 | 必須填寫重新開啟的理由 [Q8] |

  - Given 一筆「新發現」漏洞
    When 直接改成「已關閉」
    Then 拒絕，狀態不變，頁面說明需先經過「處理中」「已修復」[vision §5]
  - Given 一筆「已修復」漏洞
    When 複測方式空白就改成「已關閉」
    Then 拒絕，並標出複測方式欄位
- **FR3.2 接受風險的限制**：P1 漏洞與待分級漏洞不能改成「接受風險」。[vision §2、§5][assumption A6]
  - Given 一筆 P1 漏洞
    When 改成「接受風險」並填理由
    Then 拒絕，狀態不變，頁面顯示「P1 漏洞不允許接受風險」[vision §5]
  - Given 一筆 P3 漏洞
    When 改成「接受風險」並填理由
    Then 狀態變成「接受風險」，理由記錄在狀態變更紀錄中
- **FR3.3 重新開啟**：「接受風險」的漏洞可以重新開啟，回到「處理中」，必須填寫理由。期限仍照 FR2.2 從發現日起算。[Q3][Q8]
  - Given 一筆「接受風險」的 P3 漏洞，期限已過
    When 填寫理由後重新開啟
    Then 狀態變成「處理中」並顯示逾期
  - When 沒填理由就重新開啟
    Then 拒絕，狀態不變
- **FR3.4 狀態變更紀錄**：每次狀態變更都記錄變更前狀態、變更後狀態、日期，以及理由或複測方式（若有）；改成「已關閉」的日期用來計算 FR6.2 的平均修補天數。[vision §2][Q4]

### FR4 從 GitHub 同步

- **FR4.1 手動觸發**：使用者按「同步 GitHub」才同步，不用 webhook。同步對象是 `.env` 的 `GITHUB_REPO` 指定的 repo。[vision §2、§3]
- **FR4.2 匯入 Dependabot 警示**：每則 Dependabot 警示建立一筆漏洞：來源「Dependabot」、狀態「新發現」、待分級。嚴重度沿用警示的嚴重度（critical／high／medium／low 對應 Critical／High／Medium／Low），發現日期取警示建立日，來源連結取警示的網址。[vision §2][Q1]
  - Given repo 有 3 則 Dependabot 警示
    When 同步
    Then 建立 3 筆待分級漏洞，嚴重度各自帶入 [vision §6 情境 1]
- **FR4.3 匯入 AWS Security Agent 審查意見**：PR 上由 `src/config.ts` 設定的帳號名稱留下的每則審查意見，建立一筆漏洞：來源「AWS Security Agent」、狀態「新發現」、待分級、嚴重度空白，發現日期取留言日，來源連結取該則留言的網址，標題取留言的第一行文字（過長時截斷）。[vision §2、§7][Q1][Q7][assumption A8]
  - Given PR 上有 1 則來自設定帳號的審查意見，以及 1 則其他人的留言
    When 同步
    Then 只建立 1 筆 AWS Security Agent 漏洞 [vision §6 情境 1]
- **FR4.4 以來源連結去重**：來源連結已存在的漏洞不會重複建立，既有資料（含人補的欄位和狀態）也不會被覆蓋。[vision §2]
  - Given 已同步過一次
    When 再同步一次
    Then 同一個來源連結只有一筆漏洞，人補過的欄位不變 [vision §5、§6 情境 1]
- **FR4.5 Issue 被已合併的 PR 關閉時回寫**：同步時檢查每筆已關聯 Issue 的漏洞。若 Issue 已關閉，且是被已合併的 PR 關閉，狀態為「新發現」或「處理中」的漏洞自動改成「已修復」，並記錄狀態變更（理由：「關聯 Issue 已由合併的 PR 關閉」）。仍需人填複測方式才能關閉。[vision §2、§5]
  - Given 關聯 Issue 被一個已合併、內容寫有 `Fixes #<issue>` 的 PR 關閉
    When 同步
    Then 漏洞變成「已修復」[vision §5]
  - Given 關聯 Issue 只是被人手動關閉
    When 同步
    Then 漏洞狀態不變 [vision §5]
  - Given 漏洞已是「已關閉」或「接受風險」
    When 同步時發現它的 Issue 被 PR 關閉
    Then 狀態不變 [assumption A7]
- **FR4.6 同步結果**：同步完成後，頁面顯示這次新增幾筆、自動改成「已修復」幾筆。[assumption A9]
- **FR4.7 沒有 token**：`.env` 沒有設定 `GITHUB_TOKEN` 或 `GITHUB_REPO` 時，「同步 GitHub」和「開 GitHub Issue」按鈕停用並說明原因，其他功能照常使用。[vision §5]
- **FR4.8 GitHub 錯誤**：GitHub API 回傳錯誤（例如 token 過期、權限不足、逾時）時，頁面顯示「GitHub 同步失敗：請確認 token」，不回 HTTP 500。這次同步不寫入任何資料，既有資料都保留。[vision §5、§6 情境 4][assumption A10]
  - Given token 已過期
    When 同步
    Then 顯示「GitHub 同步失敗：請確認 token」，漏洞數量和內容不變
- **FR4.9 依目標系統的 GitHub URL 觸發 AWS Security Agent 掃描（實驗功能，快速 MVP）**：使用者在「掃描」頁輸入目標系統的 GitHub repo URL，按「開始掃描」。平台先檢查 URL 在白名單內，把該 repo 的預設分支最新版本淺層 clone（`--depth 1`）到本機的掃描工作目錄，再以子程序呼叫已安裝的 Claude Code CLI（非互動模式），由它執行 `aws-agents-for-devsecops` plugin 對整個 repo 做程式碼審查。完成後：(1) 建立一筆「掃描紀錄」：目標 URL、commit、開始與結束時間、狀態、finding 數、報告摘要；(2) 每筆 finding 匯入為漏洞：來源「AWS Security Agent」、狀態「新發現」、待分級（finding 有嚴重度就帶入，否則空白）、受影響系統為 repo 名稱、連回該次掃描紀錄；以「目標 repo + finding 識別碼」（沒有識別碼時用「repo + 檔案 + 行號 + 標題」）去重。[PO 決定 2026-12-14][assumption A17]
  - Given URL 不是 `https://github.com/<owner>/<repo>` 格式，或 owner 不在 `.env` 的 `SECURITY_AGENT_ALLOWED_OWNERS` 白名單
    When 開始掃描
    Then 拒絕並說明原因，不 clone、不啟動掃描
  - Given `.env` 沒有設定 `SECURITY_AGENT_ENABLED=true`
    Then 「開始掃描」按鈕停用並說明原因，「上傳報告」與其他功能照常
  - Given 掃描回傳 2 筆 finding
    When 掃描完成
    Then 掃描紀錄顯示「完成，2 筆」，並建立 2 筆待分級的 AWS Security Agent 漏洞；再掃描同一個 repo 同樣的 finding 不重複建立
  - Given 已有一個掃描進行中
    When 又開始一個掃描
    Then 不啟動第二個，顯示「AWS Security Agent 掃描進行中」
  - Given clone 失敗、掃描失敗、逾時（上限 15 分鐘）或輸出格式不符
    Then 掃描紀錄狀態為「失敗」並顯示原因類別，不建立任何漏洞，不回 HTTP 500
- **FR4.11 手動上傳 AWS Security Agent 報告**：使用者在「掃描」頁上傳一份 AWS Security Agent 的報告檔（JSON，至少支援 `aws securityagent list-findings` 的輸出格式；plugin 報告的格式在 OQ4 確認後加入），並填寫目標系統的 GitHub URL（同樣檢查白名單）。平台建立一筆來源為「上傳」的掃描紀錄，並依 FR4.9 的規則把每筆 finding 匯入為待分級漏洞並去重。[PO 決定 2026-12-14]
  - Given 上傳一份含 3 筆 finding 的有效報告
    Then 建立 1 筆掃描紀錄（來源「上傳」）與 3 筆待分級漏洞
  - Given 檔案不是 JSON、格式不符或超過 1 MB
    Then 拒絕並標出原因，不建立任何資料
- **FR4.10 手動登錄 AWS Security Agent 結果**：同 FR1.1，手動新增時來源可選「AWS Security Agent」，作為 FR4.9、FR4.11 都無法使用時的備案。[PO 決定 2026-12-14]

### FR5 一鍵開 GitHub Issue

- **FR5.1 開 Issue**：漏洞詳細頁有「開 GitHub Issue」按鈕，在 `GITHUB_REPO` 開一則 Issue。標題為漏洞標題；內容包含說明、修補期限、VulnTrack 漏洞頁連結；加上優先級 label（P1～P4），repo 沒有該 label 時先建立。Issue 編號與連結存回漏洞。[vision §2][assumption A11]
  - Given 一筆 P1 漏洞
    When 按「開 GitHub Issue」
    Then GitHub 出現帶 P1 label 的 Issue，漏洞頁顯示 Issue 連結 [vision §6 情境 2]
- **FR5.2 不重開**：已有關聯 Issue 的漏洞，不再開新 Issue。[vision §2、§5]
  - Given 已有關聯 Issue
    When 再按「開 GitHub Issue」
    Then 不開新 Issue，頁面說明已有 Issue 並顯示連結
- **FR5.3 前提**：只有已分級（有優先級）、狀態為「新發現」「處理中」的漏洞可以開 Issue；待分級的漏洞按鈕停用並說明要先補齊分級欄位。[assumption A11]
- **FR5.4 錯誤處理**：開 Issue 時 GitHub 回錯誤，頁面顯示「開 GitHub Issue 失敗」與原因類別（token、權限、找不到 repo、逾時），不回 500，也不記錄 Issue 連結。[vision §5][assumption A10]

### FR6 列表與總覽

- **FR6.1 漏洞列表**：可依優先級、狀態、來源篩選，也可只看逾期或只看待分級。預設依優先級（P1→P4，待分級排最後）排序，同優先級再依期限由近到遠，期限相同依建立順序。[vision §2][assumption A12]
  - Given 有 P1、P3、待分級各一筆
    When 開啟列表
    Then 順序為 P1、P3、待分級
  - Given 篩選後沒有結果
    Then 顯示「沒有符合條件的漏洞」與清除篩選的連結
- **FR6.2 總覽頁**：顯示各優先級的未關閉數、逾期數、待分級數，以及已關閉漏洞的平均修補天數。「未關閉」指狀態不是「已關閉」也不是「接受風險」。平均修補天數 = 每筆「已關閉」漏洞從發現日到改成「已關閉」那天的天數之平均，四捨五入到小數一位；還沒有已關閉漏洞時顯示「—」。[vision §2][Q3][Q4]
  - Given 兩筆已關閉漏洞，修補天數分別為 2 天和 5 天
    Then 平均修補天數顯示 3.5
  - Given 一筆「接受風險」漏洞
    Then 不計入未關閉數、逾期數與平均修補天數 [Q3]
  - When 一筆漏洞改成「已關閉」
    Then 總覽的平均修補天數隨之更新 [vision §6 情境 3]

### FR7 種子資料

- **FR7.1**：啟動時，若資料庫中沒有任何漏洞，自動載入 10 筆虛構的手動漏洞：P1～P4 每種至少一筆，至少 2 筆逾期。發現日期相對於啟動當天計算，確保逾期筆數在任何日期啟動都成立。已有資料就不載入。[vision §2][assumption A13]
  - Given 空資料庫
    When 啟動
    Then 有 10 筆漏洞，P1～P4 都有，逾期至少 2 筆
  - Given 已有資料
    When 重新啟動
    Then 漏洞數量不變

### FR8 啟動與執行

- **FR8.1**：`npm install` 後執行 `npm run dev` 一個指令就能啟動，服務在 `http://127.0.0.1:3000`；啟動時自動建立資料表（`data/app.db`），不做 migration。[vision §5、§7]
  - Given 一個全新 clone 且沒有 `data/app.db`
    When 執行 `npm run dev`
    Then 服務啟動、建立資料表並載入種子資料

## 3. 非功能需求

- **NFR1 可測試性**：`npm test` 全綠。測試一律使用注入的假 GitHub client，不呼叫 GitHub；每個測試使用獨立的記憶體 SQLite；測試可以指定「今天」的日期。至少涵蓋 vision.md §5 的必測清單：四種優先級（含 High 對外曝露但沒有攻擊程式 → P2）、P1 第 3 天不逾期／第 4 天逾期、已關閉不逾期、P1 不可接受風險、新發現不能直接關閉、同步兩次不重複、已有 Issue 不重開、Issue 被合併 PR 關閉 → 已修復、Issue 手動關閉 → 狀態不變、沒有 token 時按鈕停用、GitHub 錯誤不回 500、不存在的漏洞回 404。[vision §5][practices]
- **NFR2 型別安全**：`npx tsc --noEmit` 零錯誤；TypeScript `strict: true`；程式中不使用 `any`（ESLint `@typescript-eslint/no-explicit-any` 檢查）。[vision §5、§7][practices]
- **NFR3 機密與權限**：`GITHUB_TOKEN`、`GITHUB_REPO` 只從 `.env` 讀取，`.env` 列入 `.gitignore`；token 不出現在任何頁面、錯誤訊息或 log。token 使用 fine-grained personal access token，只給示範 repo 的 Issues 讀寫、Pull requests 唯讀、Dependabot alerts 唯讀。[vision §7]
- **NFR4 不受信任的輸入**：從 GitHub 匯入的文字（警示標題、留言內容）一律當成資料。顯示時經 HTML 跳脫（Hono JSX 預設跳脫，不使用原始 HTML 輸出）；寫入資料庫一律透過 Drizzle 參數化查詢，不用字串拼接 SQL。所有表單輸入以 zod 驗證。[vision §7][corner-checklist]
- **NFR5 對外連線**：每次呼叫 GitHub API 的逾時上限為 10 秒；逾時依 FR4.8／FR5.4 處理，其他功能不受影響。[assumption A10]
- **NFR6 只在本機**：伺服器只監聽 `127.0.0.1`，不對外網路開放。[vision §1、§5]
- **NFR7 來源可擴充、不綁雲廠商**：漏洞來源集中定義在一個來源清單與一個 GitHub 同步模組中；優先級、期限、逾期、狀態流程和總覽的程式不依來源分支。驗證方式：在測試中加入一個額外的假來源，上述規則的測試不需修改即通過。[Q5][使用者補充]
- **NFR8 語言與命名**：使用者看得到的文字全部繁體中文；程式識別字英文 camelCase，型別與類別 PascalCase。[vision §7]
- **NFR9 log**：log 不寫個資、token，也不寫完整的程式碼片段（匯入的留言內容不寫進 log）。[vision §7]
- **NFR10 回應速度**：在開發機上，資料庫有 1,000 筆漏洞時，列表與總覽頁的伺服器回應時間在 1 秒內（不含 GitHub 呼叫）。[assumption A14]

## 4. 限制

- 技術棧固定：TypeScript `strict`、Node.js 24 LTS（`.nvmrc`）、npm、Hono（`@hono/node-server`）+ Hono JSX 伺服器端渲染 + 手寫 `public/style.css`、`tsx`、Drizzle ORM + better-sqlite3、zod、`@octokit/rest`、Vitest。[vision §7]
- 不得使用：Express、NestJS、Next.js、Prisma、TypeORM、字串拼接 SQL、LangChain 等 agent 框架、任何真實金流或寄信 SDK、JWT／OAuth 套件、Docker、`any` 型別、React／Vue 等前端框架、Vite／webpack。[vision §7]
- GitHub 只用 personal access token 與 REST API，不用 webhook、GitHub App。[vision §3]
- VulnTrack 自己的程式碼放在 GitHub 私有 repo（個人帳號或測試用 organization，不用公司 org），`main` 只透過 PR 合併；repo 內只有本專案的虛構資料與程式碼。[vision §7][practices]
- **示範 repo**：把 `https://github.com/juice-shop/juice-shop` fork 成使用者帳號下的公開 repo，`GITHUB_REPO` 指向這個 fork。在 fork 上開啟 Issues 與 Dependabot 警示、連接 AWS Security Agent，驗收用的 PR（`Fixes #<issue>`）也開在這個 fork。[Q6][Q9]
- AWS Security Agent 不是 VulnTrack 自己 PR 的合併關卡；它是 VulnTrack 管理的漏洞來源之一。[practices]
- 只在本機執行，不部署、不上線。[vision §1、§3][practices]

## 5. 假設

- **A1** Dependabot 警示的嚴重度直接沿用（critical／high／medium／low 一對一對應）。理由：警示本身就有標準化的嚴重度。[Q1]
- **A2** 「是否對外曝露」「是否已有公開攻擊程式」在手動新增時是勾選框，預設「否」，所以手動新增的漏洞一定已分級，不會是待分級。理由：vision.md 只把匯入的漏洞標為待分級。
- **A3** 發現日期不能晚於今天。理由：未來日期會讓期限與逾期失真。
- **A4** 日期一律以本機時區的日曆日計算，存成 `YYYY-MM-DD`；天數相減以日曆日為單位。理由：期限與逾期以「天」為單位，單人本機使用。
- **A5** 「晚於期限」指今天的日期大於期限日期；期限當天不算逾期。理由：符合 vision.md「P1 第 3 天不算逾期、第 4 天算逾期」。
- **A6** 待分級漏洞沒有優先級，不能改成「接受風險」。理由：無法判斷它是不是 P1。
- **A7** 只有同步可以把「新發現」直接改成「已修復」（Issue 被合併 PR 關閉時）；已關閉或接受風險的漏洞不會被同步改回來。理由：人已經做過決定的狀態不應被自動覆蓋。
- **A8** AWS Security Agent 的審查意見包含 PR review 本文與 PR 程式碼行上的 review comment；只匯入作者帳號等於 `src/config.ts` 設定值的留言。帳號名稱目前未知，先放佔位值；佔位值時同步不會匯入任何 AWS Security Agent 漏洞，同步結果會提示「尚未設定 AWS Security Agent 帳號名稱」。[Q7]
- **A9** 同步結果只顯示這次的統計，不保留同步歷史。
- **A10** 同步是「全有或全無」：任何一步失敗就不寫入這次同步的任何資料。GitHub 呼叫逾時 10 秒。理由：避免只匯入一半，讓人誤以為已經同步完整。
- **A11** 開 Issue 時，repo 沒有 P1～P4 label 就先建立；Issue 內容的 VulnTrack 連結是 `http://127.0.0.1:3000/vulns/<id>`，只在本機有效。已關閉、接受風險、已修復的漏洞不能開 Issue。
- **A12** 待分級的漏洞在預設排序中排在最後；期限相同時依建立順序。
- **A13** 種子資料的發現日期是相對於啟動當天往前推的天數，不是固定日期。
- **A14** 回應速度目標以 1,000 筆為上限估計；本機單人使用不會超過這個量級。
- **A15** 示範 fork 是公開的，所以 VulnTrack 開的 Issue（標題、說明、期限）也公開。juice-shop 是 OWASP 故意寫滿漏洞的公開練習專案，它的漏洞本來就公開，不含公司資料，所以可以接受。[Q9]
- **A17** FR4.9／FR4.11 的安全邊界：自動掃描預設關閉（`SECURITY_AGENT_ENABLED=true` 才啟用）；目標 URL 只接受 `https://github.com/<owner>/<repo>` 格式，owner 必須在 `SECURITY_AGENT_ALLOWED_OWNERS` 白名單內，owner 與 repo 名稱只允許英數、`-`、`_`、`.`；clone 只到平台專用的掃描工作目錄（`data/scans/<掃描編號>/`），掃描結束後刪除；子程序以參數陣列呼叫（不經過 shell），參數由程式組成，使用者輸入只有已驗證的 owner／repo；Claude Code 的可用工具受限（只允許讀檔與該 plugin 的審查工具，不允許任意 shell 與寫檔）；被掃描的程式碼與 finding 一律當成不受信任的資料（可能含提示注入），輸出以 zod 驗證後才寫入；同一時間只跑一個掃描；上傳檔案上限 1 MB、只接受 JSON；log 不寫 finding 內容與程式碼片段（NFR9）。測試以注入的假 runner 與假 clone 取代真的 Claude Code 與 git（同 NFR1 的假 GitHub client 原則）。
- **A16** GitHub 上的 fork 預設關閉 Issues，Dependabot 警示也要另外開啟；這兩項由使用者在 fork 的設定中手動開啟，VulnTrack 不負責。

## 6. 不包含

- AI 修補建議（第二片，見 `vision-slice2.md`）。[vision §1、§3]
- GitHub webhook、GitHub App、GitHub Code scanning 警示。[vision §3]
- 自動建立分支、開 PR、合併 PR。[vision §3]
- 串接 CISA KEV、EPSS 等漏洞情資來源，自動判斷「已有公開攻擊程式」。[vision §3]
- App 程式直接呼叫 AWS Security Agent API；任何滲透測試。[vision §3]（例外：FR4.9 的實驗功能經由 Claude Code CLI 間接執行審查，由 PO 於 2026-12-14 決定納入；平台本身不呼叫 AWS API、不引入 agent 框架套件。）
- 帳號登入、角色權限、寄信或通知、部署到雲端、Docker、CI/CD。[vision §3]
- CodeMender 等其他來源的匯入（之後的版本；第一版只預留擴充能力，見 NFR7）。[Q5]
- 「已修復」退回「處理中」（例如複測失敗）。第一版不提供；需要時再評估。
- 多人同時編輯的衝突處理（單人本機使用）。

## 7. 待決問題

- **OQ1** AWS Security Agent 在 PR 上的留言格式還沒看過：標題取「第一行文字」是否合適，要等看到實際留言再確認（A8）。[vision §4]
- **OQ2** AWS Security Agent 的留言帳號名稱，看到實際留言後填入 `src/config.ts`。[Q7]
- **OQ4** FR4.9 的 plugin 在非互動模式下能否完成整個 repo 的審查、輸出格式為何；FR4.11 要支援的 plugin 報告格式（需要可解析的 JSON 或固定格式），要先做技術驗證（spike）；setup（Agent Space、IAM role、S3 bucket）必須事先由人在 Claude Code 中手動完成並核准，平台不執行 setup。
- **OQ3** vision.md §5 原本寫「本專案自己的 repo 連接 AWS Security Agent」。依 Q6、Q9，改成連接到 juice-shop 的公開 fork；VulnTrack 自己的 repo 不必連接。若 AWS Security Agent 串接無法完成，仍可用 vision.md 的備案：用 Claude Code 的 `aws-agents-for-devsecops` plugin 審查，並手動登錄一筆 finding。
