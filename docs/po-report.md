# PO 報告稿與組卡（工作坊 Break-out）

> PO 負責報告的段落：1. 問題與定位、2. 需求與故事、7. 下一步（見 `docs/team-plan.md` §6）。架構圖見 `docs/architecture-overview.md`。

## A. Notion 組卡（複製貼上用）

**Team # - 《VulnTrack 漏洞管理平台》**

- **Players**
  - Scrum Master（Optional）：—
  - PM/PO：〈PO D.C〉dannielchung@gmail.com
  - Developers（Roles）：
    1. 〈彥志〉（Dev：平台與骨架）sctaut@gmail.com
    2. 〈彥煒〉（Dev：分級與狀態規則） Ericchou-22770@esunbank.com
    3. 〈金泓〉（Dev：GitHub (掃描系統的REPO) 與 AWS Security Agent Plugin 整合）lzh-16687@esunbank.com
    4. 〈D.C〉（QA）dannielchung@gmail.com
- **Requirements**
  - 只在本機執行的漏洞管理網頁。從 GitHub 同步 Dependabot 與 AWS Security Agent 的漏洞，依「嚴重度 × 對外曝露 × 公開攻擊程式」自動排出 P1～P4 與修補期限（3／14／60／180 天）；一鍵開帶優先級 label 的 GitHub Issue；PR 合併、Issue 關閉後自動回寫「已修復」；填寫複測方式才能結案。
  - 定位：VulnTrack 是在漏洞來源上面一層的管理平台，不綁定特定雲廠商，可以把 CodeMender 和 AWS Security Agent 並列為漏洞來源。
  - 規模：需求 FR1～FR8、NFR1～NFR10；使用者故事 27 則，分 7 組；畫面 6 個。
- **Tasks**
  - PO：需求、故事、畫面設計（已核准）、示範 repo `opendiamonds/juice-shop`、驗收、報告
  - Dev 1：專案骨架、資料庫、列表與詳細頁；之後做 AWS Security Agent 實驗功能
  - Dev 2：優先級、期限、逾期、狀態流程、表單、總覽
  - Dev 3：GitHub 同步、去重、開 Issue、PR 回寫、錯誤處理
  - QA：測試計畫、假 GitHub 資料、端到端驗收、無障礙檢查
- **Presenters**
  1. 〈PO 姓名〉（PO）：問題、定位、需求、下一步
  2. 〈Dev 姓名〉（Dev）：架構與實作
  3. 〈QA 姓名〉（QA）：品質與示範

## B. PO 報告稿（約 4 分鐘）

### 1. 問題與定位（1 分鐘）

- 現在資安和應用系統團隊用 Excel 追漏洞：掃描結果散在 GitHub 的 Dependabot 警示和 PR 審查意見裡，要人工抄進表格，修補要另外開單，修好了沒還要回頭對表。
- 但漏洞從公開到被攻擊，已經從幾個月縮短到幾天甚至幾小時，人工流程跟不上。
- **定位**：AWS Security Agent、CodeMender 這兩個工具都是「漏洞來源和修補者」，而 VulnTrack 做的是更上一層：不管漏洞從哪個工具來，都統一排優先級、追修補期限。我們公司同時在用 AWS 和 GCP，所以 VulnTrack 的設計不綁定特定雲廠商，之後也能把 CodeMender 的結果接進來，跟 AWS Security Agent 並列為漏洞來源。
- （搭配 `architecture-overview.md` 圖 1）

### 2. 需求與故事（2 分鐘）

- **核心規則**：一張優先級表。P1 是「Critical／High + 對外曝露 + 已有公開攻擊程式」，3 天內要修；P2 14 天、P3 60 天、P4 180 天。分級由規則計算，不是 AI 判斷；「對外曝露」「公開攻擊程式」由人填寫。
- **狀態流程**：新發現 → 處理中 → 已修復 → 已關閉；P1 不能接受風險；結案一定要填複測方式。
- **規模**：2 個角色（資安人員、開發人員），27 則故事依使用流程分成 7 組，每則都有 Given/When/Then 驗收條件。（搭配圖 2「一筆漏洞的一生」）
- **AI-DLC 怎麼幫 PO**：
  - AI 先讀我們寫的 `vision.md`，再分批問問題（實務 8 題、需求 9 題、故事 6 題、畫面 6 題），每題都附建議答案；我們回答後，AI 先整理摘要給我們確認，才產出文件。
  - 每個階段都有審查者 agent 挑問題。例如它指出「同步失敗時，標題一律寫『請確認 token』，可是原因明明是逾時」，我們就改了。
  - 每個階段都要人按「核准」才往下走。
- **我修正 AI 的例子（學習迴圈）**：AI 一開始把 AWS Security Agent 當成我們自己 PR 的合併關卡。我更正為「它是 VulnTrack 要管理的漏洞來源之一，不是 PR 關卡」，這條修正被寫進專案的長期規則，後面每個階段都照這條走。
- **過程中的 PO 決定**：AWS Security Agent 的結果如果出現在 Claude Code 裡、沒有留在 GitHub PR 上，我們提供兩條路：
  - 手動新增時可以選來源「AWS Security Agent」
  - 實驗功能：平台在本機呼叫 Claude Code 執行 plugin 審查，結果自動匯入成待分級漏洞。預設關閉，並有安全限制。

### 3. 下一步（1 分鐘）

- 接入 CodeMender，和 AWS Security Agent 並列為漏洞來源：多寫一個連接器就好，分級和期限規則不用改。
- 第二片：AI 修補建議（`vision-slice2.md`）。
- 之後可以評估：登入與權限、到期通知、從漏洞情資（CISA KEV、EPSS）自動判斷「已有公開攻擊程式」。

## C. PO 待辦狀態

| 項目 | 狀態 |
|------|------|
| 需求分析、使用者故事、畫面設計 | ✅ 已核准，已合併 |
| PO 決定：手動新增可選來源（AC6.1.6）、AWS Security Agent 實驗功能（FR4.9、US1.6） | ✅ 已寫入文件 |
| 示範 fork `opendiamonds/juice-shop` | ✅ 已建立，Issues 已開啟 |
| Dependabot 警示 | ⬜ 到 Settings → Advanced Security 開啟 |
| fine-grained token（只授權 juice-shop） | ⬜ 建立後私下交給組員 |
| AWS Security Agent plugin setup（Agent Space、IAM role、S3 bucket） | ⬜ 依 Workshop Lab 在 Claude Code 中執行並逐步核准 |
| 確認 AWS Security Agent 的帳號名稱與輸出格式（OQ1、OQ2、OQ4） | ⬜ 跑完第一次審查後告訴 Dev 1、Dev 3 |
| 在 GitHub 建立 `team-plan.md` 的 26 張 Issue | ⬜ 手動建立（這台機器沒有 `gh`） |
| 骨架檢查點驗收 | ⬜ 等 Dev 1 |
| 最後驗收（`vision.md` §6 四個情境） | ⬜ 和 QA 一起做 |
| Notion 組卡 | ⬜ 複製上面 A 段，填上姓名 |
