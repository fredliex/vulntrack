# 需求分析問題（Requirements Analysis）

> vision.md 已經把大部分功能、規則和驗收條件寫清楚了，這裡只問它沒定下來、我也沒辦法自己判斷的事。其他小細節（例如匯入的漏洞在補完欄位前不算逾期）我會寫成假設，列在 `requirements.md` 裡讓你檢查。

## Q1. [產品負責人] 從 AWS Security Agent 匯入的漏洞，嚴重度怎麼決定？

vision.md §4 特別交代要在這裡問：我們還沒看過 AWS Security Agent 在 PR 留言的實際格式，不確定能不能從留言判斷 Critical／High／Medium／Low。（Dependabot 警示本身就有嚴重度欄位，我假設直接沿用。）

A. 一律先匯入為「待分級」，嚴重度也由人和「對外曝露」「公開攻擊程式」一起補填（建議：格式未知時最不容易出錯）
B. 試著從留言文字找 Critical／High／Medium／Low 關鍵字；找到就帶入，找不到才由人補填
C. 一律先帶入預設的 Medium，人可以再改
X. Other (please specify)

[Answer]: A

## Q2. [產品負責人] 優先級事後升級時，修補期限從哪天起算？

例如一筆漏洞發現 10 天後才確認「已有公開攻擊程式」，從 P3 升成 P1（期限 3 天）。

A. 維持從發現日起算；這筆會立刻變成逾期，提醒大家它其實已經暴露很久（建議：攻擊者不會因為我們晚發現就重新計時）
B. 從變更日重新起算新的期限
C. 從變更日起算，但不晚於「發現日 + 原優先級期限」
X. Other (please specify)

[Answer]: A

## Q3. [產品負責人] 「接受風險」的漏洞在統計中算什麼？

vision.md 只說 P2～P4 可以接受風險並填理由，沒說它在總覽和逾期判斷中怎麼算。

A. 視同結案：不算「未關閉」、不算逾期，也不計入平均修補天數（建議）
B. 仍算「未關閉」，但不算逾期
C. 仍算「未關閉」，超過期限也照樣算逾期
X. Other (please specify)

[Answer]: X. 是同結案，但也要可以改回重新開啟

## Q4. [產品負責人] 總覽的「平均修補天數」怎麼算？

A. 從發現日到改成「已關閉」的那天（建議：關閉代表已經複測過）
B. 從發現日到改成「已修復」的那天
C. 從開 GitHub Issue 那天到「已關閉」
X. Other (please specify)

[Answer]: A

## Q5. [產品負責人] 第一版要不要為 CodeMender 這類其他來源預留位置？

你提到 VulnTrack 不綁定特定雲廠商，之後也能把 CodeMender 的結果接進來，和 AWS Security Agent 並列為漏洞來源。

A. 第一版只做三種來源（手動／Dependabot／AWS Security Agent），但把「來源」設計成可以擴充：之後新增來源時，優先級規則、期限、狀態流程和總覽都不用改；CodeMender 列入之後的版本（建議）
B. 同 A，另外在手動新增時就多一個「CodeMender」來源選項，可以手動登錄它的結果
C. 第一版就做 CodeMender 結果的自動匯入
X. Other (please specify)

[Answer]: A

## Q6. [開發人員] 「同步 GitHub」要從哪個 repo 抓資料？AWS Security Agent 的驗收資料從哪來？

vision.md §5 寫的是「本專案自己的 repo 連接 AWS Security Agent，它在 PR 上的審查意見就是驗收時同步進 VulnTrack 的資料」。你已經說明它不是合併關卡，所以這裡只確認資料來源。

A. 就用 VulnTrack 自己的 repo：連接 AWS Security Agent 只是為了讓它在 PR 上留下審查意見當資料，不等它審查也能合併（建議：最貼近 vision.md）
B. 另開一個放虛構、故意有漏洞程式的示範 repo，連接 AWS Security Agent 與 Dependabot，`GITHUB_REPO` 指向它
C. 不串 AWS Security Agent，改用 Claude Code 的 `aws-agents-for-devsecops` plugin 審查後，手動登錄一筆 finding（vision.md 的備案）
X. Other (please specify)

[Answer]: X. https://github.com/juice-shop/juice-shop 用這個當示範repo

## Q7. [開發人員] AWS Security Agent 在 GitHub 留言用的帳號名稱是什麼？

同步時靠留言作者的帳號名稱辨識哪些是 AWS Security Agent 的審查意見，這個名稱要寫在 `src/config.ts`。

A. 還不知道：先放一個佔位值，等實際看到它的留言再填
B. 我知道（請在 Other 寫出帳號名稱）
X. Other (please specify)

[Answer]: A

## Q8. [產品負責人] 「接受風險」重新開啟後，漏洞回到哪個狀態？

Q3 你說接受風險視同結案，但要能改回重新開啟。期限照 Q2 仍從發現日起算，所以重新開啟的漏洞多半會立刻顯示逾期。

A. 回到「處理中」，並要求填寫重新開啟的理由（建議：留下為什麼改變決定的紀錄）
B. 回到「新發現」，並要求填寫理由
C. 回到「處理中」，不必填理由
X. Other (please specify)

[Answer]: A

## Q9. [開發人員] juice-shop 示範 repo 要怎麼接上？

VulnTrack 要在示範 repo 開 Issue、讀 Dependabot 警示，並看 AWS Security Agent 在 PR 上的審查意見。這些都需要 repo 是你自己帳號下的（官方 `juice-shop/juice-shop` 你沒有寫入權限）。另外 GitHub 不允許把公開 repo 的 fork 設成私有。

A. 用 GitHub 的「Import repository」把 juice-shop 複製成你個人帳號下的私有 repo，開啟 Dependabot、連接 AWS Security Agent，`GITHUB_REPO` 指向這個副本；驗收的 PR（`Fixes #<issue>`）也開在這裡（建議：符合 vision.md 的私有 repo 與 token 權限設定）
B. fork 成你帳號下的公開 repo，其餘同 A
C. 直接指向官方 `juice-shop/juice-shop`：只能同步讀取，無法開 Issue，也走不完 vision.md §5 的驗收流程
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- AWS Security Agent 匯入的漏洞：一律先標「待分級」，嚴重度和「對外曝露」「已有公開攻擊程式」一起由人補填；Dependabot 警示沿用它自己的嚴重度（Q1）
- 優先級事後升級時，修補期限仍從發現日起算，可能立刻變逾期（Q2）
- 「接受風險」視同結案：不算未關閉、不算逾期、不計入平均修補天數；可以重新開啟（Q3）
- 重新開啟的漏洞回到「處理中」，必須填寫重新開啟的理由（Q8）
- 平均修補天數 = 已關閉漏洞從發現日到改成「已關閉」那天的天數平均（Q4）
- 第一版只做手動／Dependabot／AWS Security Agent 三種來源，但「來源」設計成可擴充、不綁定雲廠商：新增來源時優先級、期限、狀態流程與總覽都不用改；CodeMender 列入之後的版本（Q5）
- 同步的示範 repo：把 https://github.com/juice-shop/juice-shop fork 成你帳號下的公開 repo，`GITHUB_REPO` 指向這個 fork；在 fork 上開啟 Issues 與 Dependabot 警示、連接 AWS Security Agent，驗收用的 PR（`Fixes #<issue>`）也開在這裡；VulnTrack 自己的程式碼仍放在另一個私有 repo（Q6、Q9）
- 因為 fork 是公開的，VulnTrack 開的 Issue（含標題、說明、期限）也會公開；juice-shop 的漏洞本來就是公開的練習內容，所以我假設可以接受
- AWS Security Agent 的留言帳號名稱還不知道：`src/config.ts` 先放佔位值，看到實際留言再填（Q7）

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
