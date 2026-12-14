## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-14
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261214-vulntrack-build/inception/user-stories/stories.md > US4.1、US4.3（第 4 組）；traceability.json > FR3.1 | 需求 FR3.1 允許「處理中 → 已修復」（人工改）。US4.1 只涵蓋「新發現 → 處理中」，US4.2 只涵蓋同步自動改成已修復，US4.3 從「已修復」開始。沒有任何故事或驗收條件說明人如何手動把「處理中」改成「已修復」。FR3.1 在追溯表卻標為已涵蓋。 | 在 US4.1 或新故事加一條 Given/When/Then：「處理中」漏洞由人改成「已修復」成功並寫入狀態變更紀錄。同時補一條：「新發現」不能由人直接改成「已修復」（只有同步可以）。 | New |
| R-02 | Major | aidlc/spaces/default/intents/261214-vulntrack-build/inception/user-stories/stories.md > 故事總表、US1.1 AC1.1.2、US3.1 AC3.1.3／AC3.1.4、US7.2 AC7.2.2、US7.3 AC7.3.2／AC7.3.3 | Q3 選 A，並在題目中點名「同步結果統計、開 Issue 前提」這類我方補上的內容要標 Should。但這些內容（FR4.6、FR5.3，以及 R-06／R-07 的邊角）都放在標 Must 的故事裡，故事層級的 MoSCoW 沒有反映。排開發順序時，這些內容會被一起當成 Must。 | 把這些 AC 逐條標上 Should（例如 `[Should]`），或拆成獨立的 Should 故事。並在總表註明「Must 故事內含 Should 驗收條件」，讓 Q3 的區分落實。 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/user-stories/stories.md > Q4 與 US2.3、US6.2 | Q4 把曝露與攻擊程式改成「未判斷／是／否」三態，但 `requirements.md` 的 A2、FR1.1 仍寫成勾選框。故事蓋過了需求，需求文件沒更新或標註。另外，「已分級的漏洞（含手動新增）在編輯時被改回『未判斷』」沒有規則：優先級與期限是否消失、處理中或已有 Issue 的漏洞怎麼辦、接受風險的漏洞是否變回待分級。 | 在故事文件註明「Q4 取代 requirements A2／FR1.1」。補一條 AC：編輯表單是否允許改回「未判斷」。若允許，寫出優先級、期限、逾期的結果；若不允許，寫明不提供該選項。 | New |
| R-04 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/user-stories/stories.md > 開頭計畫（「25 則故事」）與故事總表 | 開頭寫 25 則故事，總表實際有 26 則（5＋4＋2＋6＋2＋4＋3）。 | 把數字改成 26。 | New |
| R-05 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/user-stories/stories.md > US6.1 AC6.1.3、US2.1 AC2.1.1～2.1.5、US5.2 AC5.2.2 | 有三處驗收條件不夠完整，QA 寫測試時要猜：(1) US6.1 只測標題空白與未來日期，沒測「受影響系統」「嚴重度」為空，也沒提 FR1.1 的來源連結與處理人欄位；(2) 優先級 AC 沒有 High＋曝露＋攻擊程式（→ P1）、High＋不曝露＋有攻擊程式（→ P2）、Medium＋不曝露＋有攻擊程式（→ P4）這幾種組合；(3) 平均修補天數的「四捨五入到小數一位」只有整除的例子，沒有一個會進位的例子。 | 補上缺的必填欄位 AC、這幾種優先級組合（或寫明用完整真值表測），以及一個需要四捨五入的平均值範例。 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/user-stories/stories.md > US3.2 AC3.2.2、US7.3 | 「建立中」的防重複機制沒說明何時解除。開 Issue 失敗後重試、或程式在建立途中中斷後，漏洞可能一直卡在「建立中」。 | 寫明 AC：失敗後允許重試；進程中斷後的「建立中」標記如何失效（或說明此情境不處理及原因）。 | New |
| R-07 | Minor | aidlc/spaces/default/intents/261214-vulntrack-build/inception/user-stories/traceability.json > NFR4、NFR9、NFR3 | NFR4 只對應 US1.2（HTML 顯示），表單 zod 驗證與參數化 SQL 沒有故事承接，AWS Security Agent 匯入的文字也沒有同樣的 HTML 顯示 AC。NFR9 只對應 US1.3。NFR1、NFR2、NFR8、NFR10 標為 Deferred 到 nfr-requirements，合理，但需確認該階段會納入。 | 補充 NFR4、NFR9 在其他故事（US1.3、US6.1、US6.2 的表單驗證）的對應，或在追溯表註明由 nfr-requirements 承接。 | New |

### Summary

這份故事整體紮實：Given/When/Then 具體可測，vision §5 的必測清單全數對得上，R-01～R-07 都寫出合理的預設做法，MoSCoW 的 Should 項目（US1.5、US4.5）也符合 Q3。要先處理的是兩個 Major：FR3.1「處理中 → 已修復」的人工路徑沒有故事，以及 Must 故事內含的 Should 驗收條件沒有標出來。這兩項補上後，工程可以開始；其餘 Minor 可在後續階段順手處理。
