# 技術驗證 #25（OQ4）：AWS Security Agent plugin 能否由平台觸發

> 日期：2026-12-14。方法：閱讀 lab 機器上 `aws-agents-for-devsecops` plugin v1.1.0 的技能說明（`skills/scanning-with-aws-security-agent/SKILL.md`、`skills/diff-scanning-with-aws-security-agent/SKILL.md`），並以 lab 的 AWS 權限查詢既有的 Agent Space 與掃描結果。尚未實際以非互動模式跑一次完整掃描。

## 發現

1. **plugin 本身不掃描，它是一份操作 AWS CLI 的指示。** 完整掃描的步驟固定如下：
   1. 讀 `.security-agent/config.json` 取得 `agent_space_id`；沒有就先跑 setup。
   2. 把 repo 壓成 zip，排除 `.git`、`node_modules` 等，上限 2 GB。
   3. `aws s3 cp` 上傳到 `security-agent-scans-<account>-<region>` bucket。
   4. `aws securityagent create-code-review`；每個工作目錄只建一次。
   5. `aws securityagent start-code-review-job`，取得 `codeReviewJobId`。
   6. 每 5 分鐘輪詢一次 `batch-get-code-review-jobs`，直到 `COMPLETED`／`FAILED`／`STOPPED`。
   7. `list-findings`（有分頁），再用 `batch-get-findings` 取得檔案、行號與修補建議。
2. **完整掃描約需 45 分鐘**（plugin 說明的估計值）。Lab 那次的差異掃描約 9 分鐘。需求 FR4.9 原本訂的 15 分鐘逾時太短。
3. **以 Claude Code 非互動模式執行時，需要的工具比 A17 允許的多**：
   - `zip`、`aws s3 cp`、`aws securityagent *`、`sleep`、`md5sum`
   - 寫入 `.security-agent/`（config、scans、findings 檔）
   - 一個 `claude -p` 工作階段要撐 45 分鐘並反覆輪詢，結果不穩定，也會消耗 token。
4. **lab 的 setup 已完成**：Agent Space `security-scans`、`SecurityAgentScanRole`、S3 bucket 都已存在，可以重用。
5. **`batch-get-findings` 有檔案與行號**（`codeLocations[].filePath`、`lineStart`、`lineEnd`）以及修補建議；`list-findings` 只有摘要。

## 選項

| | A. 照原設計：平台呼叫 Claude Code 跑 plugin | B. 平台直接呼叫 AWS CLI，照 plugin 的固定步驟 |
|---|---|---|
| 穩定性 | 低：一個 LLM 工作階段要輪詢 45 分鐘 | 高：步驟固定，每一步都能判斷成敗 |
| 安全 | 要放寬工具權限（shell 指令、寫檔）；被掃描的程式碼可能含提示注入 | 不經過 LLM，沒有提示注入的問題；子程序只跑固定的 `aws` 參數 |
| 測試 | 只能模擬整段輸出 | 每個步驟都可以用假實作測 |
| 成本 | 每次掃描都耗 token | 只有 AWS Security Agent 本身的費用 |
| 範圍 | 符合 PO 2026-12-14 的決定（C） | 等於「App 直接呼叫 AWS Security Agent API」，`vision.md` §3 原本列為不做，需要 PO 改決定 |
| 現有程式 | 保留 `ClaudeCodeRunner`，放寬工具、逾時改 60 分鐘 | 新增 `AwsCliRunner` 實作同一個 `ScanRunner` 介面，其餘模組不必改 |

**建議 B**：plugin 能做的事，平台照同樣的步驟做，比較穩定、安全，也比較好測。`ScanRunner` 介面不變，所以 A 的實作仍可以保留成另一個選項。

## 決定（PO，2026-12-14）

**採用 A：維持由平台呼叫 Claude Code 執行 plugin。** B 保留為之後的選項（`ScanRunner` 介面不變，可以再加 `AwsCliRunner`）。

依驗證結果對 A 做的調整（`src/securityAgent/adapters.ts`、`scanService.ts`）：

1. **逾時改成 60 分鐘**（`SCAN_TIMEOUT_MS`），涵蓋約 45 分鐘的完整掃描。
2. **事先寫好 `.security-agent/config.json`**（`SECURITY_AGENT_SPACE_ID`、`SECURITY_AGENT_REGION`），指示中禁止 plugin 跑 setup；缺設定時輸出 `SETUP_MISSING`，不會自己建立 Agent Space、IAM 角色或 S3 bucket。
3. **工具只放寬到 plugin 必需的指令**：`zip`、`stat`、`md5sum`、`printf`、`sleep`、`git rev-parse`、`aws sts get-caller-identity`、`aws s3api put-object`、`aws securityagent`；寫檔只限 `.security-agent/**`。仍然不允許任意 shell 與任意寫檔。
4. **輪詢改成每 90 秒**（Bash 工具單次指令有時間上限，`sleep 300` 會被中斷）；完成後合併 `list-findings` 的所有分頁，只輸出一個 `{"findingsSummaries": [...]}`。
5. **上傳改用 `aws s3api put-object --expected-bucket-owner`**：Lab 的 AWS CLI 2.43.7 的 `aws s3 cp` 不支援 `--expected-bucket-owner`，plugin 文件裡的上傳指令會失敗。指示中要求一律帶這個參數、不可為了繞過錯誤而拿掉（否則少了防止 bucket 被冒用的檢查），並且不開放 `aws s3 cp`。
6. plugin 以 `--plugin-dir`（`SECURITY_AGENT_PLUGIN_DIR`）載入，不依賴使用者的全域 plugin 設定。

仍待確認：實際以非互動模式跑一次完整掃描（約 45 分鐘，會產生 AWS 費用），需 PO 同意後再執行。需求與畫面的對應修改（FR4.9 逾時 60 分鐘、A17 工具清單、S7「約需 45 分鐘」提示）另開文件分支處理。
