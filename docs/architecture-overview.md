# VulnTrack 專案架構說明（給使用者）

> 這份是 PO 對使用者說明用的架構總覽，用來講清楚系統做什麼、資料從哪裡來、到哪裡去。技術細節在 AI-DLC 後續的 Domain Design 階段決定，以那裡的設計為準。

## 一句話

**VulnTrack 是漏洞來源上面的統一管理層**：AWS Security Agent、CodeMender 都是「漏洞來源和修補者」，而 VulnTrack 做的是更上一層。不管漏洞從哪個工具來，都統一排優先級、追修補期限。VulnTrack 的設計不綁定特定雲廠商，之後也能把 CodeMender 的結果接進來，跟 AWS Security Agent 並列為漏洞來源。

## 圖 1：全貌（誰、用什麼、資料怎麼流）

```mermaid
flowchart LR
  subgraph SRC["漏洞來源（找漏洞的工具）"]
    DB["Dependabot<br/>套件漏洞警示"]
    SA["AWS Security Agent<br/>PR 程式碼審查"]
    SAP["AWS Security Agent plugin<br/>經 Claude Code 審查（實驗）"]
    CM["CodeMender<br/>（之後接入）"]
    MAN["人工發現<br/>手動登錄"]
  end

  subgraph VT["VulnTrack（本機網頁 127.0.0.1:3000）"]
    IN["匯入與去重<br/>一律先標「待分級」"]
    RULE["自動分級<br/>嚴重度 × 對外曝露 × 公開攻擊程式<br/>→ P1～P4 與修補期限"]
    FLOW["狀態追蹤<br/>新發現→處理中→已修復→已關閉<br/>（P2～P4 可接受風險）"]
    VIEW["列表與總覽<br/>逾期、待分級、平均修補天數"]
  end

  subgraph GH["GitHub（示範 repo：opendiamonds/juice-shop）"]
    ISS["修補 Issue<br/>帶 P1～P4 label"]
    PR["開發人員的 PR<br/>Fixes #issue"]
  end

  SEC(["資安人員"])
  DEV(["開發人員"])

  DB --> IN
  SA --> IN
  SAP -.-> IN
  CM -.-> IN
  MAN --> IN
  IN --> RULE --> FLOW --> VIEW
  SEC -->|同步、分級、關閉| VT
  FLOW -->|一鍵開 Issue| ISS
  DEV -->|看 Issue、修補| ISS
  DEV --> PR
  PR -->|合併後關閉 Issue| ISS
  ISS -->|同步時回寫「已修復」| FLOW
  DEV -->|從 Issue 連結進來，改成處理中| VT
```

**文字版**：Dependabot、AWS Security Agent、人工發現的漏洞進入 VulnTrack。AWS Security Agent plugin 是實驗功能，CodeMender 之後才接，所以兩者在圖上用虛線表示。進來的漏洞都先標「待分級」，等人補上「是否對外曝露」「是否已有公開攻擊程式」後，系統自動算出 P1～P4 和修補期限。資安人員一鍵在 GitHub 開修補 Issue；開發人員修好後開 PR，PR 寫上 `Fixes #<issue>` 並合併。下次同步時，VulnTrack 會自動把漏洞改成「已修復」。資安人員填寫複測方式後，漏洞才能關閉。

## 圖 2：一筆漏洞的一生

```mermaid
flowchart TD
  A["① 匯入或手動新增<br/>狀態：新發現（待分級）"] --> B["② 資安人員補齊分級<br/>系統算出 P1～P4 與期限"]
  B --> C["③ 一鍵開 GitHub Issue"]
  C --> D["④ 開發人員改成「處理中」並修補"]
  D --> E["⑤ PR 合併、Issue 關閉<br/>同步後自動變成「已修復」"]
  E --> F["⑥ 填寫複測方式<br/>狀態：已關閉"]
  B -.->|P2～P4 填理由| R["接受風險"]
  R -.->|填理由重新開啟| D
```

**文字版**：
1. 漏洞匯入或手動新增，狀態是「新發現（待分級）」。
2. 資安人員補齊分級欄位，系統算出優先級和期限。
3. 資安人員一鍵開 GitHub Issue。
4. 開發人員把狀態改成「處理中」，開始修補。
5. PR 合併、Issue 關閉後，下次同步時漏洞自動變成「已修復」。
6. 資安人員填寫複測方式，漏洞變成「已關閉」。

P2～P4 可以填理由改成「接受風險」，之後也能填理由重新開啟。P1 不允許接受風險。

## 優先級規則（使用者最常問的）

| 優先級 | 修補期限 | 條件 |
|--------|----------|------|
| **P1** | 3 天 | Critical 或 High，**且**對外曝露，**且**已有公開攻擊程式 |
| **P2** | 14 天 | 其他 Critical；或 High 且（對外曝露或已有公開攻擊程式） |
| **P3** | 60 天 | 其他 High；或 Medium 且對外曝露 |
| **P4** | 180 天 | 其餘 |

期限從「發現日」起算。今天晚於期限，而且狀態還沒關閉、也不是接受風險，就算逾期。

## 圖 3：系統內部（給想多了解一點的使用者）

```mermaid
flowchart TB
  BROWSER["瀏覽器<br/>繁體中文網頁，不需安裝任何東西"] --> WEB
  subgraph APP["VulnTrack 程式（Node.js，在自己電腦上執行）"]
    WEB["網頁畫面<br/>列表、詳細頁、表單、總覽"]
    CORE["業務規則<br/>優先級、期限、逾期、狀態流程"]
    CONN["外部連接器<br/>GitHub、AWS Security Agent（可再加來源）"]
    WEB --> CORE
    WEB --> CONN
    CONN --> CORE
  end
  CORE --> DBF[("本機資料庫<br/>data/app.db")]
  CONN -->|只讀寫指定的示範 repo<br/>權限最小的 token| GHAPI["GitHub"]
  CONN -.->|實驗功能，預設關閉| CC["Claude Code<br/>+ AWS Security Agent plugin"]
```

**文字版**：使用者用瀏覽器打開本機網頁。網頁畫面呼叫業務規則，算優先級、期限和狀態，資料存在本機的資料庫檔案。外部連接器負責和 GitHub 溝通，使用權限最小的 token，只碰示範 repo。實驗功能（預設關閉）會在本機呼叫 Claude Code，執行 AWS Security Agent 審查。每個漏洞來源都是一個獨立的連接器，所以之後接 CodeMender，只要多寫一個連接器，業務規則不用改。

## 對使用者的重點說明

| 使用者會問 | 回答 |
|------------|------|
| 要裝什麼？ | 第一版在自己電腦執行：`npm install` 之後 `npm run dev`，開 `http://127.0.0.1:3000` |
| 資料放在哪？ | 只在本機的 `data/app.db`，不上雲端，網頁也不對外開放 |
| 會不會亂改 GitHub？ | 只會在指定的示範 repo 開 Issue；token 只給 Issues 讀寫、PR 唯讀、Dependabot 警示唯讀 |
| 分級是 AI 判斷的嗎？ | 不是。優先級由固定規則計算，「對外曝露」「公開攻擊程式」由人判斷填寫 |
| 自動的部分有哪些？ | 匯入漏洞、算優先級與期限、標示逾期、PR 合併後自動改成「已修復」 |
| 一定要人做的部分？ | 補齊分級、決定接受風險（要寫理由）、填寫複測方式才能結案 |
| 只支援 AWS 嗎？ | 不綁定雲廠商。漏洞來源可以擴充，之後可以把 CodeMender 和 AWS Security Agent 並列 |
| 第一版不做什麼？ | 登入與權限、通知、雲端部署、AI 修補建議（規劃在下一版） |
