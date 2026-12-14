# 已發現的硬性規則

> 狀態：已由人在實務訪談 Q6 確認（照草稿寫入，但依 Q2 移除「讓本專案 repo 連接 AWS Security Agent、使 PR 接受自動審查」那條 ALWAYS），共 10 條 ALWAYS、9 條 NEVER，等待確認關卡核准後提升。每一條都來自人自己寫下的 `vision.md`（括號內標明章節），只收錄硬性限制；一般做法放在 `team-practices.md`。

## Mandated

- ALWAYS 只透過 GitHub 私有 repo 上的 Pull Request 把變更合併進 `main`，並讓每個 Bolt 以一個 PR 合併（`vision.md` §5、§7）。
- ALWAYS 在合併前確認 `npm test` 全綠且 `npx tsc --noEmit` 沒有型別錯誤（`vision.md` §5）。
- ALWAYS 在測試中使用假的 GitHub client，不呼叫真正的 GitHub；GitHub client 以介面注入（`vision.md` §5、§7）。
- ALWAYS 讓每個測試使用獨立的記憶體 SQLite，並讓測試能指定「今天」的日期（`vision.md` §5、§7）。
- ALWAYS 以 Vitest 撰寫測試，HTTP 以 Hono 的 `app.request()` 測試（`vision.md` §7）。
- ALWAYS 使用 TypeScript `strict: true` 與 Node.js 24 LTS（版本寫在 `.nvmrc`），前後端都用 TypeScript（`vision.md` §7）。
- ALWAYS 只用 npm 管理套件，提交 `package.json` 與 `package-lock.json`（`vision.md` §7）。
- ALWAYS 使用固定技術棧：Hono（`@hono/node-server`）+ Hono JSX 伺服器端渲染 + 手寫 `public/style.css`、`tsx` 直接執行、Drizzle ORM + better-sqlite3（`data/app.db`）、zod、`@octokit/rest`（`vision.md` §7）。
- ALWAYS 從 `.env` 的 `GITHUB_TOKEN`、`GITHUB_REPO` 讀取 token 與 repo，並把 `.env` 列入 `.gitignore`（`vision.md` §7）。
- ALWAYS 讓使用者看得到的文字使用繁體中文；程式識別字用英文 camelCase，型別與類別用 PascalCase（`vision.md` §7）。

## Forbidden

- NEVER 使用 Express、NestJS、Next.js、Prisma 或 TypeORM（`vision.md` §7）。
- NEVER 用字串拼接組出 SQL（`vision.md` §7）。
- NEVER 使用 `any` 型別（`vision.md` §7）。
- NEVER 使用 LangChain 等 agent 框架、任何真實金流或寄信 SDK，或 JWT／OAuth 套件（`vision.md` §7）。
- NEVER 使用 Docker，也不部署到雲端或建立 CI/CD（`vision.md` §3、§7）。
- NEVER 使用 yarn 或 pnpm（`vision.md` §7）。
- NEVER 引入 React、Vue 等前端框架或 Vite、webpack 等前端 build（`vision.md` §7）。
- NEVER 在 log 中寫入個資、token 或完整的程式碼片段（`vision.md` §7）。
- NEVER 在 repo 中放入本專案虛構資料與程式碼以外的內容，也不使用公司的 GitHub organization（`vision.md` §7）。
