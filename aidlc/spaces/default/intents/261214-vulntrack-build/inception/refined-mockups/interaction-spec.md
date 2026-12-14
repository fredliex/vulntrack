# VulnTrack 互動規格（Interaction Spec）

> 元件格式依 `component-spec-template.md`。這裡的元件是 Hono JSX 的伺服器端元件，不是瀏覽器端元件，所以沒有 JavaScript 事件；「狀態」由伺服器在渲染時決定，hover／focus 只由 CSS 處理（Q3）。
> 「Props」指 JSX 元件接收的參數，型別以 TypeScript 表示（不使用 `any`）。

## 0. 共同互動規則

| 規則 | 內容 | 來源 |
|------|------|------|
| 送出方式 | 所有寫入動作都是 `<form method="post">`。成功 → `303 See Other` 重導到 GET 頁面，重新整理不會重複送出 | Q3 |
| 驗證失敗 | 不重導，直接回 HTTP 400 並重新渲染同一個表單：保留全部輸入、上方錯誤摘要、欄位旁錯誤文字 | AC6.1.3、AC6.2.2 |
| 結果訊息 | 重導網址帶 `notice=<代碼>` 與數字參數；頁面依代碼查一張固定的中文訊息表。未知代碼不顯示任何訊息 | NFR4 |
| GitHub 錯誤 | 不回 500。同步與開 Issue 失敗都重導回原頁，`notice=sync_error&reason=<401|403|404|timeout|other>` 等代碼 | AC7.2.1、AC7.3.1 |
| 停用的按鈕 | 用原生 `disabled`，並以 `aria-describedby` 連到旁邊的原因文字；伺服器同時拒絕直接送出的請求 | AC3.1.3、AC7.1.1 |
| 等待 | 同步或開 Issue 期間瀏覽器顯示原生載入狀態；不另做轉圈。單次 GitHub 呼叫上限 10 秒（NFR5） | Q3 |
| 連點 | 不靠前端擋。同步：伺服器同一時間只跑一次同步，第二次送出直接回「同步進行中，請稍候重新整理」；開 Issue 依 AC3.2.2 | AC3.2.2 |
| 外部連結 | GitHub 連結加 `target="_blank" rel="noopener noreferrer"`，文字後加「↗」與螢幕閱讀器文字「（開新分頁）」 | — |
| 文字安全 | 所有從 GitHub 匯入的文字只用 JSX 一般插值輸出（自動跳脫），不使用 `dangerouslySetInnerHTML` 或 `raw()` | NFR4 |

### 結果訊息代碼表

| 代碼 | 類型 | 訊息 |
|------|------|------|
| `sync` | 成功 | ✓ 同步完成：本次新增 {added} 筆、自動改成已修復 {fixed} 筆 |
| `sync` + `sa_unset=1` | 提醒（多一行） | ℹ 尚未設定 AWS Security Agent 帳號名稱，這次沒有匯入 AWS Security Agent 的審查意見 |
| `sync_error` | 錯誤 | ✕ GitHub 同步失敗 ／ 原因：{reason 對應文字} ／ 這次同步沒有寫入任何資料，原有的漏洞都沒有變動。 |
| `sync_busy` | 提醒 | ℹ 同步進行中，請稍候重新整理（`POST /sync` 回 303 重導到列表；畫面設計補上的行為，建議列為 Should） |
| `no_token` | 提醒 | ℹ 尚未設定 GitHub token 或 repo，同步與開 Issue 暫時無法使用，其他功能照常。 |
| `created` | 成功 | ✓ 已新增漏洞 |
| `updated` | 成功 | ✓ 已儲存；優先級：{P1～P4 或 待分級} |
| `status` | 成功 | ✓ 狀態已改成「{狀態}」 |
| `issue` | 成功 | ✓ 已開 GitHub Issue #{number} |
| `issue_exists` | 提醒 | ℹ 已有 Issue，不會再開新的 |
| `issue_busy` | 提醒 | ℹ Issue 建立中，請稍候重新整理 |
| `issue_error` | 錯誤 | ✕ 開 GitHub Issue 失敗 ／ 原因：{reason 對應文字} |
| `issue_unsaved` | 錯誤 | ✕ Issue 已開在 GitHub，但沒能存回 VulnTrack：{Issue 連結}。請不要重開。 |
| `closed_locked` | 錯誤 | ✕ 已關閉的漏洞不能再變更狀態或編輯（對已關閉漏洞送出編輯或改狀態時，303 重導回詳細頁；對應 AC6.2.5） |

原因代碼對應文字（AC7.2.2）：`401` token 無效或已過期，請確認 token；`403` token 權限不足（需要 Issues、Pull requests、Dependabot alerts 權限），請確認 token；`404` 找不到 repo，請確認 GITHUB_REPO；`timeout` 連線 GitHub 逾時；`other` GitHub 回應錯誤。

`issue_unsaved` 的連結無法放在固定訊息表裡，所以這個情況不重導，直接回 200 渲染詳細頁並帶出連結。

狀態變更被規則拒絕時（例如 P1 接受風險、缺理由），也不重導：回 HTTP 400 重新渲染詳細頁，錯誤顯示在「變更狀態」區塊頂端與相關欄位旁，並保留已填的理由或複測方式。這時網址列是 `POST /vulns/:id/status`；使用者重新整理會看到瀏覽器的「重新送出表單」確認，重送只會再次被同樣的規則拒絕，不會改到資料。不另做重導，因為重導會丟掉已填的文字。

---

## 1. 頂端導覽列 `SiteNav`

| Field | Value |
|---|---|
| Component | SiteNav |
| Description | 全站導覽：漏洞列表、總覽、掃描、新增漏洞 |
| Category | navigation |

### States

| State | Description | Trigger |
|---|---|---|
| default | 三個連結 | 每頁載入 |
| current | 目前頁面的連結加底線、粗體，`aria-current="page"` | `current` 參數 |
| hover | 連結底色變淺 | 滑鼠移入 |
| focus | 2px 外框 | Tab |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| current | `'list' \| 'overview' \| 'scans' \| 'new' \| null` | yes | — | 目前頁面；詳細頁與編輯頁為 `'list'`，掃描紀錄頁為 `'scans'` |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 標題在上，三個連結在下一行橫排；不收成漢堡選單（只有 3 項） |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 標題左、連結右 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `<nav aria-label="主要導覽">` |
| Keyboard interaction | Tab 依序經過；Enter 前往 |
| Label / aria-label | 連結文字即名稱 |
| Contrast ratio | WCAG AA（4.5:1 文字） |
| Screen reader | 讀出「主要導覽」與「目前頁面」 |
| Focus management | 頁面第一個可聚焦元素是「跳到主要內容」連結，指向 `#main` |

### Usage Example

```
<SiteNav current="list" />
```

---

## 2. 訊息區 `NoticeBanner`

| Field | Value |
|---|---|
| Component | NoticeBanner |
| Description | 顯示操作結果（成功、提醒、錯誤） |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| empty | 不渲染 | 沒有 `notice` 或代碼未知 |
| success | 綠框 + ✓ | 成功代碼 |
| info | 藍框 + ℹ | 提醒代碼 |
| error | 紅框 + ✕ | 錯誤代碼 |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| kind | `'success' \| 'info' \| 'error'` | yes | — | 訊息類型 |
| title | `string` | yes | — | 第一行（粗體） |
| lines | `string[]` | no | `[]` | 補充說明 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 滿版寬度 |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 在內容寬度內，位於 `<main>` 最上方 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | success／info 為 `role="status"`；error 為 `role="alert"` |
| Keyboard interaction | 不可聚焦（除非裡面有連結） |
| Label / aria-label | 圖示 `aria-hidden="true"`，文字前加螢幕閱讀器文字「成功：」「提醒：」「錯誤：」 |
| Contrast ratio | 文字 4.5:1；框線 3:1 |
| Screen reader | 頁面載入時讀出訊息 |
| Focus management | 不移動焦點 |

### Usage Example

```
<NoticeBanner kind="error" title="GitHub 同步失敗" lines={['原因：token 無效或已過期，請確認 token', '這次同步沒有寫入任何資料，原有的漏洞都沒有變動。']} />
```

---

## 3. 優先級標籤 `PriorityBadge`

| Field | Value |
|---|---|
| Component | PriorityBadge |
| Description | 顯示 P1～P4 或待分級（Q5） |
| Category | display |

### States

| State | Description | Trigger |
|---|---|---|
| P1 | 紅底白字「P1」 | priority = P1 |
| P2 | 橘底深色字「P2」 | priority = P2 |
| P3 | 黃底深色字「P3」 | priority = P3 |
| P4 | 灰底深色字「P4」 | priority = P4 |
| empty | 白底、虛線框、深灰字「待分級」 | priority = null |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| priority | `'P1' \| 'P2' \| 'P3' \| 'P4' \| null` | yes | — | null 表示待分級 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 卡片第一行左側 |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 表格第一欄 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | 一般 `<span>`，文字本身就是意義 |
| Keyboard interaction | 不可聚焦 |
| Label / aria-label | 螢幕閱讀器文字「優先級 P1」或「待分級」 |
| Contrast ratio | 每種色塊的文字對比都 ≥ 4.5:1（見 `design-system-mapping.md`） |
| Screen reader | 讀出「優先級 P1」 |
| Focus management | — |

### Usage Example

```
<PriorityBadge priority="P1" />
```

---

## 4. 逾期標籤 `OverdueTag`

| Field | Value |
|---|---|
| Component | OverdueTag |
| Description | 「⚠ 逾期 N 天」（Q5、US2.4） |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| default | 紅色粗體文字 + ⚠ 圖示 | 依 FR2.3 判斷為逾期 |
| empty | 不渲染 | 不逾期、待分級、已關閉、接受風險 |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| daysOverdue | `number` | yes | — | 今天 − 期限的天數，≥ 1 才渲染 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 卡片第一行，緊接優先級 |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 期限欄的第二行 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `<span>`；⚠ 為 `aria-hidden="true"` |
| Keyboard interaction | 不可聚焦 |
| Label / aria-label | 文字「逾期 4 天」 |
| Contrast ratio | 4.5:1 |
| Screen reader | 讀出「逾期 4 天」 |
| Focus management | — |

### Usage Example

```
<OverdueTag daysOverdue={4} />
```

---

## 5. 篩選表單 `FilterForm`

| Field | Value |
|---|---|
| Component | FilterForm |
| Description | 依優先級、狀態、來源篩選，可只看逾期或待分級（US5.1） |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | 全部為「全部」、勾選框未勾 | 沒有網址參數 |
| active | 套用中的條件保持選取；顯示「清除篩選」連結 | 有任何篩選參數 |
| focus | 每個欄位 2px 外框 | Tab |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| filters | `ListFilters`（priority?、status?、source?、overdue、untriaged） | yes | — | 從網址解析、zod 驗證後的條件；不合法的值已被丟掉 |
| sources | `SourceOption[]` | yes | — | 來自來源清單（AC1.5.1），新增來源時自動出現在選單 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 欄位上下排列，按鈕滿版 |
| tablet (768–1024px) | 兩欄 |
| desktop (>1024px) | 一行排完 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `<form method="get" role="search" aria-label="篩選漏洞">` |
| Keyboard interaction | Tab 依序；下拉用原生 `<select>`；勾選框 Space 切換；Enter 送出 |
| Label / aria-label | 每個欄位都有可見 `<label>` |
| Contrast ratio | WCAG AA |
| Screen reader | 送出後列表上方的「第 1～50 筆，共 N 筆」以 `role="status"` 讀出 |
| Focus management | 送出後為新頁面，焦點回到頁首（瀏覽器預設） |

### Usage Example

```
<FilterForm filters={filters} sources={sourceOptions} />
```

送出時不帶 `page`，所以一律回到第 1 頁（Q6）。

---

## 6. 漏洞表格 `VulnTable`

| Field | Value |
|---|---|
| Component | VulnTable |
| Description | 列表頁的漏洞表格，窄螢幕改為卡片（Q4） |
| Category | display |

### States

| State | Description | Trigger |
|---|---|---|
| default | 最多 50 列 | 有資料 |
| empty | 「沒有符合條件的漏洞」+ 清除篩選；或資料庫全空時的引導文字 | 0 筆 |
| partial | 欄位為空時顯示「—」；標題超過 80 字截斷 | 資料不完整 |
| hover | 列底色變淺 | 滑鼠移入 |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| rows | `VulnListRow[]` | yes | — | 已排序、已分頁 |
| hasAnyVuln | `boolean` | yes | — | 決定空狀態要顯示哪一種 |
| hasFilters | `boolean` | yes | — | 有篩選時才顯示「清除篩選」 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 每列變成卡片；每格前以 `data-label` + CSS `::before` 顯示欄名 |
| tablet (768–1024px) | 隱藏「處理人」欄（詳細頁仍可看） |
| desktop (>1024px) | 全部 8 欄 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | 原生 `<table>`，`<caption>` 為「漏洞列表」，欄標題 `<th scope="col">` |
| Keyboard interaction | 只有標題連結可聚焦 |
| Label / aria-label | 標題連結文字即漏洞標題 |
| Contrast ratio | WCAG AA |
| Screen reader | 讀出欄名與內容；窄螢幕卡片模式仍保留表格語意 |
| Focus management | — |

### Usage Example

```
<VulnTable rows={rows} hasAnyVuln={true} hasFilters={false} />
```

---

## 7. 分頁 `Pagination`

| Field | Value |
|---|---|
| Component | Pagination |
| Description | 每頁 50 筆，保留篩選參數（Q6） |
| Category | navigation |

### States

| State | Description | Trigger |
|---|---|---|
| default | 上一頁、頁碼（目前頁前後各 2 頁與首末頁）、下一頁 | 總頁數 ≥ 2 |
| empty | 不渲染 | 總頁數 ≤ 1 |
| disabled | 第 1 頁時「上一頁」為純文字；最後一頁時「下一頁」為純文字 | 邊界 |
| current | 目前頁碼為粗體，`aria-current="page"`，不是連結 | — |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| page | `number` | yes | — | 目前頁（超出範圍時已被修正為最後一頁） |
| totalPages | `number` | yes | — | 總頁數 |
| baseQuery | `URLSearchParams` | yes | — | 目前的篩選參數，產生連結時保留 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 只顯示「上一頁」「第 2／3 頁」「下一頁」 |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 完整頁碼 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `<nav aria-label="分頁">` |
| Keyboard interaction | Tab 經過各連結 |
| Label / aria-label | 頁碼連結 `aria-label="第 3 頁"` |
| Contrast ratio | WCAG AA；觸控目標至少 44×44px |
| Screen reader | 讀出「目前頁面，第 2 頁」 |
| Focus management | 換頁為新頁面 |

### Usage Example

```
<Pagination page={2} totalPages={3} baseQuery={query} />
```

---

## 8. 狀態變更表單 `StatusChangeForm`

| Field | Value |
|---|---|
| Component | StatusChangeForm |
| Description | 詳細頁的「變更狀態」區塊（Q2、US4.1～US4.5） |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | 列出允許的目標狀態（radio），以及需要的理由／複測方式欄位 | 載入詳細頁 |
| disabled | 個別選項停用並在旁邊寫原因（P1 不可接受風險、待分級不可接受風險） | 規則判斷 |
| error | 區塊頂端錯誤摘要 + 欄位旁錯誤（缺理由、缺複測方式、未選目標、P1 接受風險） | 伺服器拒絕，HTTP 400 |
| empty | 已關閉：整塊改成「已關閉，不能再變更狀態或編輯」 | status = 已關閉 |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| vulnId | `number` | yes | — | 送出到 `POST /vulns/:id/status` |
| options | `StatusOption[]`（target、enabled、disabledReason?） | yes | — | 由狀態規則模組依目前狀態與優先級產生，與伺服器驗證用同一份規則 |
| needsReason | `boolean` | yes | — | 有「接受風險」或「重新開啟」選項時為 true |
| needsRetest | `boolean` | yes | — | 有「已關閉」選項時為 true |
| errors | `FieldErrors` | no | `{}` | 被拒絕時的錯誤 |
| values | `{ target?: string; reason?: string; retestMethod?: string }` | no | `{}` | 被拒絕時保留的輸入 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 欄位滿版，按鈕滿版 |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 文字欄位最寬 640px，按鈕靠右 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `<fieldset><legend>改成</legend>` 包住 radio |
| Keyboard interaction | 方向鍵在 radio 間移動；Tab 到文字欄位與按鈕；Enter 送出 |
| Label / aria-label | 理由與複測方式有可見 `<label>`，必填條件寫在標籤中（例如「理由（接受風險或重新開啟時必填）」） |
| Contrast ratio | WCAG AA；停用選項文字仍 ≥ 4.5:1（以文字說明停用，不只靠變淡） |
| Screen reader | 停用原因以 `aria-describedby` 連到選項；錯誤欄位 `aria-invalid="true"` |
| Focus management | 被拒絕時，區塊頂端的錯誤摘要標題（`tabindex="-1"`、`autofocus`）取得焦點，瀏覽器會捲到該處；不依賴網址錨點 |

### Usage Example

```
<StatusChangeForm vulnId={7} options={opts} needsReason={true} needsRetest={false} />
```

---

## 9. 三態選擇 `TriStateField`

| Field | Value |
|---|---|
| Component | TriStateField |
| Description | 「對外曝露」「已有公開攻擊程式」：未判斷／是／否（Q4 of user stories） |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | 三個 radio，依目前值選取 | 編輯頁 |
| twoState | 只有「是／否」，預設「否」 | 新增頁（AC6.1.2） |
| error | 例如已修復狀態改回「未判斷」被拒（AC2.3.5） | HTTP 400 |
| focus | 2px 外框 | Tab |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| name | `'exposed' \| 'exploitAvailable'` | yes | — | 欄位名稱 |
| legend | `string` | yes | — | 「對外曝露」或「已有公開攻擊程式」 |
| value | `'unknown' \| 'yes' \| 'no'` | yes | — | 目前值 |
| allowUnknown | `boolean` | yes | — | 新增頁為 false |
| error | `string` | no | — | 錯誤訊息 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 兩個欄組上下排列 |
| tablet (768–1024px) | 並排 |
| desktop (>1024px) | 並排 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `<fieldset>` + `<legend>` + 原生 radio |
| Keyboard interaction | 方向鍵切換 |
| Label / aria-label | 每個 radio 有 `<label>` |
| Contrast ratio | WCAG AA |
| Screen reader | 讀出「對外曝露，未判斷，已選取」 |
| Focus management | — |

詳細頁唯讀顯示時，「未判斷」顯示為「？ 未判斷」（灰色斜體 + 圖示），「否」為一般文字「否」，兩者視覺與文字都不同（AC2.3.4）。

### Usage Example

```
<TriStateField name="exposed" legend="對外曝露" value="unknown" allowUnknown={true} />
```

---

## 10. 表單欄位與錯誤 `FormField` ／ `ErrorSummary`

| Field | Value |
|---|---|
| Component | FormField、ErrorSummary |
| Description | 新增與編輯表單的文字欄位、日期欄位，以及表單頂端的錯誤摘要 |
| Category | input / feedback |

### States

| State | Description | Trigger |
|---|---|---|
| default | 標籤在上、輸入框在下 | 載入 |
| focus | 2px 外框 | Tab |
| error | 紅框 + 標籤下方「✕ 錯誤文字」；`aria-invalid="true"` | 驗證失敗 |
| disabled | 唯讀欄位（來源、編輯頁的來源連結）改成純文字顯示，不用 disabled 輸入框 | 編輯頁 |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| name | `string` | yes | — | 欄位名稱 |
| label | `string` | yes | — | 可見標籤 |
| type | `'text' \| 'date' \| 'url'` | yes | — | 日期用原生 `type="date"`，並附「格式 YYYY-MM-DD」說明 |
| value | `string` | no | `''` | 保留的輸入 |
| optional | `boolean` | no | `false` | true 時標籤加「（選填）」 |
| hint | `string` | no | — | 欄位說明 |
| error | `string` | no | — | 錯誤訊息 |
| maxLength | `number` | no | — | 標題 200 |

ErrorSummary 參數：`errors: { field: string; label: string; message: string }[]`，每一項是連到 `#field-<name>` 的頁內連結。

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 欄位滿版 |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 欄位最寬 640px |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | 原生 `<label for>` + `<input>`；ErrorSummary 為 `role="alert"` |
| Keyboard interaction | Tab 依視覺順序 |
| Label / aria-label | 可見標籤；說明與錯誤以 `aria-describedby` 連到輸入框；必填欄位加 `required` |
| Contrast ratio | 4.5:1；錯誤不只靠紅色，另有 ✕ 與文字 |
| Screen reader | 讀出標籤、說明、錯誤 |
| Focus management | 驗證失敗時，ErrorSummary 標題（`tabindex="-1"`、`autofocus`）取得焦點 |

### Usage Example

```
<FormField name="discoveredOn" label="發現日期" type="date" hint="格式 YYYY-MM-DD，不能晚於今天" error={errors.discoveredOn} />
```

瀏覽器原生 `required` 驗證可能先擋下空白欄位；伺服器端 zod 驗證仍是唯一依據（NFR4），測試以 `app.request()` 直接送出驗證。

---

## 11. 按鈕 `Button`

| Field | Value |
|---|---|
| Component | Button |
| Description | 主要（同步 GitHub、儲存、變更狀態、開 GitHub Issue）與次要（取消、清除篩選） |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | 主要：深藍底白字；次要：白底深藍框 | — |
| hover | 底色加深 | 滑鼠移入 |
| focus | 2px 外框 + 2px 間距 | Tab |
| disabled | 灰底深灰字，游標 not-allowed；旁邊有原因文字 | 沒有 token、待分級等 |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| variant | `'primary' \| 'secondary'` | no | `'primary'` | 樣式 |
| disabled | `boolean` | no | `false` | 原生 disabled |
| describedBy | `string` | no | — | 停用原因元素的 id |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 滿版，高度至少 44px |
| tablet (768–1024px) | 同桌機 |
| desktop (>1024px) | 依文字寬度，高度至少 40px |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | 原生 `<button type="submit">`；取消與清除篩選是 `<a>` 連結，樣式像按鈕 |
| Keyboard interaction | Enter／Space |
| Label / aria-label | 按鈕文字即名稱 |
| Contrast ratio | 文字 4.5:1；停用狀態文字仍 ≥ 4.5:1 |
| Screen reader | 停用時讀出「已停用」與原因 |
| Focus management | — |

### Usage Example

```
<Button disabled={!githubConfigured} describedBy="sync-help">同步 GitHub</Button>
```

---

## 12. 總覽數字卡片 `StatCard`

| Field | Value |
|---|---|
| Component | StatCard |
| Description | 總覽頁的待分級數、逾期合計、平均修補天數（US5.2） |
| Category | display |

### States

| State | Description | Trigger |
|---|---|---|
| default | 大數字 + 單位 + 選填連結 | — |
| empty | 平均修補天數沒有資料時顯示「—」與「還沒有已關閉的漏洞」 | 0 筆已關閉 |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| label | `string` | yes | — | 卡片標題 |
| value | `string` | yes | — | 已格式化的數字（例如「3.5」） |
| unit | `string` | yes | — | 「筆」「天」 |
| href | `string` | no | — | 連到套好篩選的列表 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 三張卡片上下排列 |
| tablet (768–1024px) | 三張並排 |
| desktop (>1024px) | 三張並排 |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `<section aria-labelledby>`，標題為 `<h2>` |
| Keyboard interaction | 只有連結可聚焦 |
| Label / aria-label | 連結文字「看待分級的漏洞」等，不用「點這裡」 |
| Contrast ratio | WCAG AA |
| Screen reader | 讀出「待分級，4 筆」 |
| Focus management | — |

### Usage Example

```
<StatCard label="平均修補天數" value="3.5" unit="天" />
```

---

## 13. 響應式規則總表

| 寬度 | 版面 |
|------|------|
| < 768px | 單欄；列表改卡片；篩選上下排；按鈕滿版、高度 44px；分頁精簡 |
| 768～1024px | 列表隱藏「處理人」欄；篩選兩欄 |
| > 1024px | 完整版面，內容最寬 1200px 置中 |

斷點只用 CSS `@media (max-width: 767px)` 與 `@media (max-width: 1024px)`，HTML 結構在所有寬度都一樣。
