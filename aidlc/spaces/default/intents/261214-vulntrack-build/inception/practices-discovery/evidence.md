# 實務探索證據

> 階段：practices-discovery，greenfield，scope `workshop`，Depth Standard，Test Strategy Minimal。本輪 Lead（`aidlc-pipeline-deploy-agent`）單獨作業（collaborators off），沒有支援代理的貢獻檔。本檔記錄 Lead 初稿與 Step 5 整合兩輪所檢視的內容、推論、訪談決定與未解事項。

## 檢視過的來源

| 來源 | 看到什麼 | 用在哪裡 |
|---|---|---|
| `aidlc/spaces/default/memory/org.md` | 五個區段的框架預設：trunk-based、base／target `main`、squash；`skeleton: on` 時採 walking skeleton；未確認時 test-after；合併即部署 staging、production 人工核准；格式／lint 交給專案設定 | 作為初稿的建議起點，不當作團隊事實 |
| `aidlc/spaces/default/memory/team.md` | 五個區段都是空的 | 確認本次不是 re-run，沒有既有基準 |
| `/workshop/vulntrack/vision.md` | 人寫下的固定限制（§1 只在本機執行、§3 不包含項目、§5 驗收、§7 技術限制） | 具體化各區段，以及 `discovered-rules.md` 的每一條規則 |
| `/workshop/vulntrack/vision-slice2.md`（開頭） | 第二片沿用同一個技術棧 | 只作背景，未從中推導規則 |
| `.claude/scopes/aidlc-workshop.md` | `skeleton: on`、`testStrategy: Minimal` | Walking Skeleton 的預設立場 |
| `aidlc-state.md` | Greenfield、scope `workshop`、Construction 為 unit-major／serial、Guard Policy off | 確認階段條件 |
| git 狀態 | 分支 `main`，HEAD 為 `37119e7`，已設定 GitHub 遠端 `origin`；repo 內沒有程式碼、`package.json`、`.nvmrc`、lint／format 設定或 `.github/workflows` | 證實 greenfield；沒有任何可沿用的工具設定 |
| `.gitignore` | 只有 AI-DLC 管理的區塊，尚未包含 `.env` | 提醒：`vision.md` §7 要求 `.env` 列入 `.gitignore`，需在 Construction 補上 |
| `practices-discovery-questions.md` | Q1～Q8 的人答案、摘要確認與修改意見 | Step 5 整合的唯一決定來源 |

## 推論

- **分支與合併**：`vision.md` §7 明確規定 `main` 只透過 PR 合併，所以 `- **Changes reach main**: by pull request` 有直接依據；integration branch 依 `org.md` 與 vision 皆為 `main`。Q1 進一步確認 GitHub 上以 squash 合併。
- **部署**：vision §1「只在本機執行，不上線」、§3 不包含「部署到雲端、Docker、CI/CD」，因此以「不部署、本機執行」取代 `org.md` 的 staging／production 預設；Q3 確認。
- **程式風格**：命名、語言、型別、log 規則直接取自 vision §7；格式化與 lint 工具由 Q5 決定。
- **硬性規則的取捨**：`discovered-rules.md` 只收錄 vision 中以「只」「一律」「不得」「不用」等語氣寫下的限制。產品範圍類的限制（不用 webhook、GitHub App、不做 Code scanning、不串 KEV／EPSS、「啟動時建表，不做 migration」）屬需求範圍，留給 Requirements Analysis，未列為實務規則。

## 訪談決定

| 題目 | 人的答案 | 對產出的影響 |
|---|---|---|
| Q1 合併流程 | A：每個 Bolt 一條短分支 → push 到 GitHub → 開 PR → 在 GitHub 上 squash 合併 → 本機 `main` 拉回最新 | `## Way of Working` 的 Bolt 流程與 squash 合併 |
| Q2 AWS Security Agent 是否為合併關卡 | 原答案 A，於摘要確認時由人改為自己的說法：「AWS Security Agent是用來測試各個應用系統的漏洞，並會把相關漏洞在這個系統做管理，不是這個系統本身要經過AWSS Security Agent才能做PR」 | AWS Security Agent 是 VulnTrack 管理的漏洞來源，不是本專案 PR 的合併關卡；`## Way of Working` 移除所有「等 AWS Security Agent 審查」的文字，並明寫 PR 合併不必等它 |
| Q3 部署 | A：不部署，只在本機 `npm run dev` 跑在 http://127.0.0.1:3000；回復方式是 revert PR，或刪掉 `data/app.db` 後重啟 | `## Deployment` |
| Q4 Walking skeleton | A：先做最薄端到端切片（啟動 → 列表顯示種子資料 → 按「同步 GitHub」經注入的假 client 匯入一筆「待分級」漏洞，加一個 `app.request()` 測試），驗證指令 `npm test && npx tsc --noEmit`，再由人開頁面確認 | `## Walking Skeleton`（skeleton on） |
| Q5 格式化與 lint | A：Prettier + ESLint（typescript-eslint，含禁止 `any` 規則），開 PR 前必跑 | `## Code Style`、`## Way of Working` 的開 PR 前檢查 |
| Q6 硬性規則清單 | 照草稿寫入，但依 Q2 的修正移除第 2 條 ALWAYS（讓本專案 repo 連接 AWS Security Agent、使 PR 接受自動審查……） | `discovered-rules.md` 由 11 條 ALWAYS 減為 10 條，NEVER 維持 9 條 |
| Q7 測試方法 | A：test-after，每完成一層程式就寫並執行該層的測試 | `- **Methodology**: test-after` 與 `- **Ordering**` |
| Q8 覆蓋率門檻 | A：不設門檻，以 vision.md 的必測案例清單為準 | `## Testing Posture` 覆蓋率說明；既有測試保持全綠 |

## 未解的不確定性

- **留給 Requirements Analysis**：`vision.md` §5 仍寫著「本專案自己的 GitHub repo 連接 AWS Security Agent，每個 Bolt 以 PR 合併，至少一個 PR 收到 AWS Security Agent 的自動審查；這些審查意見就是驗收時同步進 VulnTrack 的資料」（以及串接失敗時改用 `aws-agents-for-devsecops` plugin 手動登錄一筆 finding）。Q2 已確認這不是開發實務上的合併關卡；但驗收資料要從哪裡來（本專案 repo 的 PR 審查意見、另一個被測應用系統的 repo，或手動登錄）是測試資料／需求問題，不是開發實務，請在 Requirements Analysis 與人確認。
- AWS Security Agent 留言帳號名稱尚未知（vision §7 規定寫在 `src/config.ts` 常數），不影響實務，但會影響同步功能的驗收。
- GitHub repo 的 `main` 分支保護目前狀態未檢查（本輪未呼叫 GitHub API）；Q2 原本的選項 C 已不採用，是否開啟分支保護未被要求。
