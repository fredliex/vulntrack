# VulnTrack 團隊協作說明

這個 repo 由 5 人小組在工作坊中共同開發（PO 兼 QA 1 位、Dev 3 位）。

## 開始工作前：確認你在幫誰

1. 執行 `git config user.email`，在 `docs/team-roles.md` 的成員表中找到對應的人。
2. 用一句話告訴使用者：「你是〈名字〉，角色是〈角色〉，負責〈Issue 編號〉。」
3. 對不到 email，或使用者說角色不對時，先問使用者是誰，不要自己猜。
4. 之後的工作都依那個角色在 `docs/team-roles.md` 的職責與「所有人都要遵守」的規則進行；分工細節見 `docs/team-plan.md`。

## 一律遵守

- 對話與文件用繁體中文。
- 只有 AI-DLC 主線推進者（見 `docs/team-roles.md`）在主線上執行 `/aidlc`；其他人不修改 `aidlc/` 下的檔案。
- 每項任務一條分支、一個 PR；開 PR 前 `npm test`、`npx tsc --noEmit`、Prettier、ESLint 都要通過。
