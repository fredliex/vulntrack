# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->
<!-- A project that merges into another branch than team.md names says so on its own line, read before team.md's: -->
<!-- - **Integration branch**: develop -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - NEVER [behavior] (affirmed [date]) -->
<!-- Example: - NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

- NEVER 使用 Express、NestJS、Next.js、Prisma 或 TypeORM（`vision.md` §7）。 (affirmed 2026-12-14)

- NEVER 用字串拼接組出 SQL（`vision.md` §7）。 (affirmed 2026-12-14)

- NEVER 使用 `any` 型別（`vision.md` §7）。 (affirmed 2026-12-14)

- NEVER 使用 LangChain 等 agent 框架、任何真實金流或寄信 SDK，或 JWT／OAuth 套件（`vision.md` §7）。 (affirmed 2026-12-14)

- NEVER 使用 Docker，也不部署到雲端或建立 CI/CD（`vision.md` §3、§7）。 (affirmed 2026-12-14)

- NEVER 使用 yarn 或 pnpm（`vision.md` §7）。 (affirmed 2026-12-14)

- NEVER 引入 React、Vue 等前端框架或 Vite、webpack 等前端 build（`vision.md` §7）。 (affirmed 2026-12-14)

- NEVER 在 log 中寫入個資、token 或完整的程式碼片段（`vision.md` §7）。 (affirmed 2026-12-14)

- NEVER 在 repo 中放入本專案虛構資料與程式碼以外的內容，也不使用公司的 GitHub organization（`vision.md` §7）。 (affirmed 2026-12-14)

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: - ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

- ALWAYS 只透過 GitHub 私有 repo 上的 Pull Request 把變更合併進 `main`，並讓每個 Bolt 以一個 PR 合併（`vision.md` §5、§7）。 (affirmed 2026-12-14)

- ALWAYS 在合併前確認 `npm test` 全綠且 `npx tsc --noEmit` 沒有型別錯誤（`vision.md` §5）。 (affirmed 2026-12-14)

- ALWAYS 在測試中使用假的 GitHub client，不呼叫真正的 GitHub；GitHub client 以介面注入（`vision.md` §5、§7）。 (affirmed 2026-12-14)

- ALWAYS 讓每個測試使用獨立的記憶體 SQLite，並讓測試能指定「今天」的日期（`vision.md` §5、§7）。 (affirmed 2026-12-14)

- ALWAYS 以 Vitest 撰寫測試，HTTP 以 Hono 的 `app.request()` 測試（`vision.md` §7）。 (affirmed 2026-12-14)

- ALWAYS 使用 TypeScript `strict: true` 與 Node.js 24 LTS（版本寫在 `.nvmrc`），前後端都用 TypeScript（`vision.md` §7）。 (affirmed 2026-12-14)

- ALWAYS 只用 npm 管理套件，提交 `package.json` 與 `package-lock.json`（`vision.md` §7）。 (affirmed 2026-12-14)

- ALWAYS 使用固定技術棧：Hono（`@hono/node-server`）+ Hono JSX 伺服器端渲染 + 手寫 `public/style.css`、`tsx` 直接執行、Drizzle ORM + better-sqlite3（`data/app.db`）、zod、`@octokit/rest`（`vision.md` §7）。 (affirmed 2026-12-14)

- ALWAYS 從 `.env` 的 `GITHUB_TOKEN`、`GITHUB_REPO` 讀取 token 與 repo，並把 `.env` 列入 `.gitignore`（`vision.md` §7）。 (affirmed 2026-12-14)

- ALWAYS 讓使用者看得到的文字使用繁體中文；程式識別字用英文 camelCase，型別與類別用 PascalCase（`vision.md` §7）。 (affirmed 2026-12-14)

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
- AWS Security Agent 是用來測試各應用系統漏洞的工具，它找到的漏洞是 VulnTrack 要管理的來源之一；它不是本專案 PR 的合併關卡，本專案的 PR 合併不必等它審查。 (learned 2026-12-14) <!-- cid:261214-vulntrack-build:practices-discovery:d8e80db95564b0d10479786988317afccb911bffbb8007933dd3d8ac55164080 -->
