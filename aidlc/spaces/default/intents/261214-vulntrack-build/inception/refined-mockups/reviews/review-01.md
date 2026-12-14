## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-14
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261214-vulntrack-build/inception/refined-mockups/interaction-spec.md > 結果訊息代碼表 `sync_error`；mockups.md > S1-c | 同步失敗的標題固定為「GitHub 同步失敗：請確認 token」。原因是 404（repo 錯）、逾時或「GitHub 回應錯誤」時，標題仍叫人檢查 token，和下方原因互相矛盾，會把使用者引到錯的方向。故事 AC7.2.1 只規定了 token 過期的情境。 | 標題改成依原因決定的文字；或標題用中性的「GitHub 同步失敗」，「請確認 token」只在 401 的原因行出現。AC7.2.1 的測試文字同步調整。`issue_error` 的標題要一併檢查。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261214-vulntrack-build/inception/refined-mockups/interaction-spec.md > 狀態變更被規則拒絕時；StatusChangeForm > Focus management | 狀態被拒時回 HTTP 400 並在 `POST /vulns/:id/status` 這個網址上直接渲染詳細頁。這種回應沒有辦法用 `#status-form` 錨點捲動，使用者重新整理還會重送表單。規格卻寫成靠錨點捲到區塊。AC4.1.3、AC4.4.1、AC4.3.2 的拒絕畫面都靠這個機制，開發時會被迫自己猜。 | 選定一種做法並寫進規格：讓區塊錯誤摘要靠 `autofocus` 取得焦點，刪掉錨點說法；並說明重新整理的行為，或改成帶錯誤代碼的重導。同一規則適用於新增、編輯表單的 400 回應。 | New |
| R-03 | Minor | mockups.md > S2-a 與 S1-a 範例 | 同一筆 P1（發現日 2026-12-03）在 S2-a 顯示期限 2026-12-06、逾期 4 天，在 S1-a 顯示期限 2026-12-10、逾期 4 天。今天 12-14 時 12-06 應是逾期 8 天。S2-a 的「變更狀態」範例（處理中）同時列出「改成已關閉」所需的複測方式，與 S2-b 表格（處理中只需理由）不符。理由欄標籤也有兩種寫法：「接受風險時必填」與 spec 的「接受風險或重新開啟時必填」。 | 修正範例日期與逾期天數，讓列表與詳細頁一致；S2-a 只顯示該狀態需要的欄位；統一理由欄標籤。 | New |
| R-04 | Minor | mockups.md > S2-c 開 Issue 區塊；AC3.1.3、AC3.1.4、AC7.1.1 | 多個停用條件同時成立時（沒有 token + 待分級，或已有 Issue + 已關閉）沒有定義顯示哪一個原因，也沒有規定已有 Issue 與停用條件的先後。 | 在表中加一欄優先順序，或規定同時列出所有原因，讓 QA 能寫出確定的預期結果。 | New |
| R-05 | Minor | interaction-spec.md > 連點、`sync_busy`、`closed_locked` | 「同步進行中」提示與「已關閉不能編輯」的拒絕方式（重導或 400 或 409）在故事裡沒有驗收條件，AC6.2.5 只寫「被拒絕」。這是畫面階段新增的行為，沒有回溯到故事。 | 把這兩項補成故事驗收條件（或標明為新增假設並請人確認），並寫明 HTTP 狀態碼。 | New |
| R-06 | Minor | mockups.md > S6；AC6.3.2 | 非數字的 `:id`（例如 `/vulns/abc`）與超大數字沒有說明。 | 寫明一律回 404，並加進測試案例。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/refined-mockups/accessibility-checklist.md > 1.3.5、4.1.3、NoticeBanner 的 Screen reader 欄 | 1.3.5 的做法（`type` 與 `autocomplete="off"`）並不能證明輸入目的，`autocomplete="off"` 反而不是該條款的實作方式；「頁面載入時讀出訊息」與「列表筆數用 `role="status"` 讀出」靠 `app.request()` 只能驗證屬性，無法驗證是否真的被讀出，卻標成「測試」。 | 1.3.5 改成「不適用（欄位不是個人資料）」並說明原因；4.1.3 拆成「測試：屬性存在」與「人工：VoiceOver 或 NVDA 實際讀出」。 | New |
| R-08 | Minor | mockups.md > S1 篩選；US5.1 AC5.1.3 | 同時勾「只看逾期」與「只看待分級」必然是空結果（待分級不算逾期），畫面沒有說明。 | 在說明文字中提示，或把空結果訊息補一句原因。 | New |

### Summary

故事與驗收條件在畫面上幾乎都有對應，狀態流程表、P1 與待分級不可接受風險、開 Issue 前提、同步錯誤分類、空狀態、停用狀態與四個 vision §6 情境都能在畫面上走完；WCAG 清單大多可驗證。兩個 Major（同步錯誤標題與原因矛盾、狀態被拒時的 400 與錨點機制）都有明確的解法且不阻擋開工，其餘為範例不一致與可驗證性的細節，建議在人核准時一併修正。
