## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-14T03:26:34Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261214-vulntrack-build/inception/requirements-analysis/requirements.md > FR4.2, FR4.3 vs FR1.1 | 匯入漏洞要填哪些欄位沒寫清楚。FR4.2 沒說 Dependabot 警示的「標題」和「受影響系統」取自哪裡。FR4.3 沒說 AWS Security Agent 留言的「受影響系統」是什麼。FR1.1 又把標題、受影響系統列為必填，FR1.2 編輯時也要驗證。匯入的漏洞受影響系統若是空的，使用者之後編輯存檔會被擋下，或開發人員得自己猜一個預設值。 | 在 FR4.2、FR4.3 補上每個匯入欄位的對應來源，例如標題取警示摘要、受影響系統取套件或檔案路徑。同時說明匯入資料缺值時，FR1.2 的必填驗證怎麼處理，並加一條 Given/When/Then 驗收條件。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261214-vulntrack-build/inception/requirements-analysis/requirements.md > FR2.4, A2 | 「待分級」和「否」分不開。A2 把手動新增的「對外曝露」「已有公開攻擊程式」設成預設「否」的勾選框。FR2.4 卻要求匯入的漏洞在這兩欄「缺少」時算待分級，人補齊後才算優先級。需求沒說「尚未判斷」和「已判斷為否」怎麼區分，也沒說人要怎麼表示「經確認就是否」。實作只能猜，QA 也寫不出這個測試。 | 明確定義這兩欄是三態（未判斷／是／否），或另有「已分級」旗標。說明匯入時的初始值、人補填的畫面操作，並讓 FR2.4 的驗收條件涵蓋「人確認為否」這一種。 | New |
| R-03 | Major | aidlc/spaces/default/intents/261214-vulntrack-build/inception/requirements-analysis/requirements.md > FR4.2, FR4.3, FR4.1 | 同步範圍的邊角沒定。(1) Dependabot 警示有 open／dismissed／fixed 等狀態，只匯入 open 的，還是全部匯入，沒寫。(2) 警示或留言超過一頁時要全部取回還是只取第一頁，沒寫。示範用的 juice-shop fork 警示量大，這個差異會直接影響驗收結果。(3) AWS Security Agent 同一則 review 底下的回覆、被編輯或被刪除的留言怎麼算，沒寫。(4) 要掃哪些 PR（open、closed、merged），沒寫。 | 在 FR4.2、FR4.3 各加一條範圍規則，例如只匯入 open 警示、全部分頁取回、只看 review 與 review comment（不含回覆）、掃全部 PR。並各加一條驗收條件。NFR5 的 10 秒逾時也要說明是單次呼叫還是整次同步。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/requirements-analysis/requirements.md > FR3.1 table, A7 | 表中「由 FR4.4 同步自動變更」指錯了編號。去重是 FR4.4，自動回寫是 FR4.5。 | 把 FR3.1 兩處 FR4.4 改成 FR4.5，並檢查 A7 和其他交叉引用。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/requirements-analysis/requirements.md > FR1.2, FR3.1, FR3.2 | 編輯後狀態與優先級可能互相矛盾，需求沒說。例如一筆「接受風險」的 P3 漏洞，編輯後變成 P1，變成「P1 但已接受風險」，違反 FR3.2。已關閉或接受風險的漏洞能不能編輯，也沒寫。 | 決定並寫出規則。例如接受風險的漏洞編輯後若升為 P1，就退回「處理中」或拒絕編輯。再說明已關閉的漏洞是否可編輯，並加驗收條件。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/requirements-analysis/requirements.md > FR5.1, FR5.2, FR5.4 | 開 Issue 的部分失敗與重複送出沒處理。GitHub 已建立 Issue，但存回本機失敗或連線中斷時，會產生孤兒 Issue，使用者再按一次又開一則。建立 label 成功、建立 Issue 失敗時，也沒說明結果。 | 補一句規則，例如「Issue 連結存回失敗時，頁面顯示該 Issue 網址並提示手動處理」。也要說明按鈕送出後的重複點擊防護。可以列為假設而不必做成完整功能。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/requirements-analysis/requirements.md > FR4.8 | 所有同步錯誤都顯示「請確認 token」。逾時、rate limit、找不到 repo 時這句話會誤導使用者。FR5.4 已區分原因類別，兩處不一致。 | 保留「GitHub 同步失敗：請確認 token」作為 token 錯誤的訊息（符合 vision），其他類別比照 FR5.4 顯示原因類別。 | New |

### Summary

這份需求大致完整，來源標記清楚，驗收條件也都用 Given/When/Then 寫，和 vision.md 的對應也很好。要補的是匯入資料的欄位對應、「未判斷」與「否」的區別、同步範圍這三處。這三處是開發人員實作時一定會碰到的，目前只能猜。其餘是小幅修正。
