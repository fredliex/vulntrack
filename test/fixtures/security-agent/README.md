# AWS Security Agent 報告範例（測試用）

格式是 `aws securityagent list-findings --agent-space-id <id> --code-review-job-id <id> --output json` 的輸出（US1.7、AC1.7.4）。

| 檔案 | 用途 |
|------|------|
| `list-findings-juice-shop.json` | 1 筆，來自 Lab 對 juice-shop 的實際審查（HIGH，basket IDOR）；ID 已換成虛構值 |
| `list-findings-three.json` | 3 筆虛構 finding（CRITICAL／MEDIUM／LOW），對應 AC1.7.1；其中一筆標題含 `<script>`，用來測 HTML 跳脫（NFR4） |

欄位對應建議（實作時以 Construction 的設計為準）：

| 報告欄位 | VulnTrack 欄位 |
|----------|----------------|
| `name` | 標題（超過 200 字截斷） |
| `riskLevel`（CRITICAL／HIGH／MEDIUM／LOW） | 嚴重度（Critical／High／Medium／Low）；其他值留空 |
| `createdAt` | 發現日期（換成本機日曆日） |
| `findingId` | 去重鍵（與目標 repo 組合） |
| `status` | 只匯入 `ACTIVE` |

這個格式只有摘要，沒有檔案與行號；要詳細內容時，另外評估 `aws securityagent batch-get-findings`（OQ4）。
