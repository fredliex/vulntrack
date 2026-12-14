# 使用者故事規劃問題（User Stories）

> **故事計畫草案**：角色依 vision.md §6 定為「資安人員」與「開發人員」（Q1 確認誰會操作 VulnTrack）。故事格式為「身為〔角色〕，我想要〔目標〕，以便〔效益〕」，符合 INVEST，每則故事附 Given/When/Then 驗收條件，並標 MoSCoW 優先順序。拆分方式由 Q2 決定。需求審查留下的邊角中，有一個會直接影響驗收條件的寫法，放在 Q4、Q5 請你決定；其他的我會在故事裡寫成假設，給你檢查。

## Q1. [產品負責人] 誰會實際操作 VulnTrack？

vision.md §6 的情境裡，資安人員負責同步、分級、開 Issue、關閉；開發人員「用 PR 修好並關閉 Issue」。這決定故事要寫給幾種角色。

A. 只有資安人員。開發人員只在 GitHub 上看 Issue、開 PR，不進 VulnTrack；「新發現 → 處理中」也由資安人員改（建議：最符合 vision.md 的情境）
B. 資安人員和開發人員都會用 VulnTrack，開發人員會自己把漏洞改成「處理中」
C. 除了上面兩種，還有主管會看總覽頁
X. Other (please specify)

[Answer]: B

## Q2. [產品負責人] 故事要怎麼分組？

A. 依使用流程：同步匯入 → 分級 → 開 Issue → 修補回寫與關閉 → 列表與總覽，再加上手動維護與錯誤處理（建議：和 vision.md §6 的情境一一對得上）
B. 依功能區：漏洞資料、優先級規則、狀態流程、GitHub 整合、列表總覽
C. 依角色：每個角色一組
X. Other (please specify)

[Answer]: A

## Q3. [產品負責人] 故事的優先順序怎麼標？

`requirements.md` 裡的需求大多直接來自 vision.md §2，也有一些是我依你的回答或邊角檢查補上的（例如同步結果統計、開 Issue 前提、回應速度）。

A. vision.md §2、§5 寫到的都標 Must；我補上的標 Should（建議：讓之後排開發順序時看得出哪些可以晚做）
B. 第一版範圍內全部標 Must
C. 只有 vision.md §5 驗收流程走得到的標 Must，其他都標 Should
X. Other (please specify)

[Answer]: A

## Q4. [產品負責人] 「還沒判斷」和「判斷為否」要怎麼分？

需求審查指出：匯入的漏洞要等人補完「是否對外曝露」「是否已有公開攻擊程式」才算分級完成，但如果這兩欄是預設「否」的勾選框，就分不出「還沒看」和「看過、確認是否」。

A. 這兩欄做成三種狀態：未判斷／是／否。匯入時是「未判斷」；手動新增時預設「否」。兩欄都選了「是」或「否」才算判斷完成（建議）
B. 維持勾選框，另外加一個「已確認分級」的勾選，勾了才算判斷完成
C. 維持勾選框，人打開編輯頁存檔一次，就算判斷完成
X. Other (please specify)

[Answer]: A

## Q5. [開發人員] 同步時要匯入哪些 Dependabot 警示？

juice-shop 的 fork 會有很多 Dependabot 警示，警示也有「開啟」「已忽略（dismissed）」「已修好（fixed）」等狀態。這會直接影響你驗收時看到幾筆。

A. 只匯入「開啟」的警示，並取回所有分頁（建議：已忽略或已修好的沒必要再追）
B. 所有狀態都匯入，並取回所有分頁
C. 只匯入「開啟」且嚴重度為 Critical 或 High 的警示
X. Other (please specify)

[Answer]: A

## Q6. [產品負責人] 開發人員在 VulnTrack 裡會做哪些事？

Q1 你選了開發人員也會使用 VulnTrack。第一版沒有登入，所以畫面上不分角色，大家能做的事一樣；這裡要確認的是故事要為開發人員多寫哪些功能。

A. 從 GitHub Issue 的連結進到漏洞頁，看詳細資料，並把狀態改成「處理中」；不需要新功能（建議：符合現有需求）
B. 同 A，另外列表可以依「處理人」篩選，讓開發人員只看自己負責的漏洞
C. 同 B，開發人員也可以自己手動把漏洞改成「已修復」（不必等 PR 關閉 Issue）
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- 角色有兩種：資安人員（同步、分級、開 Issue、關閉、看總覽），以及開發人員（從 GitHub Issue 的連結進漏洞頁看詳細資料，並把狀態改成「處理中」）。沒有登入，畫面不分角色，不為開發人員加新功能（Q1、Q6）
- 故事依使用流程分組：同步匯入 → 分級 → 開 Issue → 修補回寫與關閉 → 列表與總覽，再加上手動維護與錯誤處理（Q2）
- 優先順序：vision.md §2、§5 寫到的標 Must，我補上的標 Should（Q3）
- 「是否對外曝露」「是否已有公開攻擊程式」做成三種狀態：未判斷／是／否。匯入時是「未判斷」，手動新增預設「否」；兩欄都選了「是」或「否」才算判斷完成（Q4）
- Dependabot 只匯入「開啟」的警示，並取回所有分頁（Q5）
- 需求審查留下的其他邊角（匯入欄位對應、要掃哪些 PR、編輯後狀態矛盾、開 Issue 部分失敗、錯誤訊息分類），我會在故事的驗收條件或假設中寫出預設做法，給你在核准時檢查

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
