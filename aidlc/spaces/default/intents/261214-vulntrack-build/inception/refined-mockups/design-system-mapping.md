# 設計系統對應（Design System Mapping）

> VulnTrack 沒有現成的元件庫，也不能引入前端框架或 CSS 框架（`vision.md` §7）。設計系統就是一份手寫的 `public/style.css`，加上一組 Hono JSX 元件。本文件定出 CSS 變數（design tokens）、元件與 CSS class 的對應，讓 Code Generation 照著寫。

## 1. 設計變數（寫在 `:root`）

### 顏色

| 變數 | 值 | 用途 | 與背景對比 |
|------|----|------|-----------|
| `--color-text` | `#1f2328` | 內文 | 對白底 15.8:1 |
| `--color-text-muted` | `#57606a` | 次要文字、停用按鈕文字 | 對白底 6.4:1 |
| `--color-bg` | `#ffffff` | 頁面背景 | — |
| `--color-surface` | `#f6f8fa` | 區塊、表頭、hover | 內文對它 14.9:1 |
| `--color-border` | `#8c959f` | 框線、輸入框邊框 | 對白底 3.2:1（UI 元件 ≥ 3:1） |
| `--color-primary` | `#0b4f8a` | 主要按鈕底色、連結 | 白字對它 8.4:1；它對白底 8.4:1 |
| `--color-primary-hover` | `#083a66` | 主要按鈕 hover | 白字 11.5:1 |
| `--color-focus` | `#1a73e8` | 焦點外框 | 對白底 4.6:1 |
| `--color-success` | `#1a7f37` | 成功框線與圖示 | 對白底 5.2:1 |
| `--color-success-bg` | `#e6f4ea` | 成功訊息底色 | 內文 14.2:1 |
| `--color-info` | `#0b4f8a` | 提醒框線與圖示 | 同 primary |
| `--color-info-bg` | `#e8f0fa` | 提醒底色 | 內文 14.0:1 |
| `--color-danger` | `#b3261e` | 錯誤框線、錯誤文字、逾期標籤 | 對白底 6.5:1 |
| `--color-danger-bg` | `#fdecea` | 錯誤底色 | 錯誤文字對它 5.8:1 |

### 優先級色塊（Q5）

| 變數 | 底色 | 文字色 | 文字對比 | 標籤文字 |
|------|------|--------|---------|---------|
| `--prio-p1` | `#b3261e`（紅） | `#ffffff` | 6.5:1 | P1 |
| `--prio-p2` | `#f4a340`（橘） | `#1f2328` | 8.6:1 | P2 |
| `--prio-p3` | `#f5d64e`（黃） | `#1f2328` | 12.0:1 | P3 |
| `--prio-p4` | `#d0d7de`（灰） | `#1f2328` | 11.2:1 | P4 |
| `--prio-untriaged` | `#ffffff` + 2px 虛線框 `#57606a` | `#57606a` | 6.4:1 | 待分級 |

顏色只是輔助：每個標籤都有「P1」「待分級」等文字，色弱使用者也能分辨（WCAG 1.4.1）。對比值是設計目標；Build and Test 時用瀏覽器的對比檢查工具複核，達不到 4.5:1 就調深顏色，不放寬標準。

### 字級與間距

| 變數 | 值 | 用途 |
|------|----|------|
| `--font-family` | `system-ui, -apple-system, "Segoe UI", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif` | 全站（繁體中文優先用系統字型，不載入網路字型） |
| `--font-size-base` | `1rem`（16px） | 內文 |
| `--font-size-sm` | `0.875rem` | 表格、說明文字 |
| `--font-size-lg` | `1.25rem` | 區塊標題 h2 |
| `--font-size-xl` | `1.75rem` | 頁面標題 h1 |
| `--font-size-stat` | `2.5rem` | 總覽大數字 |
| `--line-height` | `1.6` | 內文 |
| `--space-1`～`--space-6` | `4px`、`8px`、`16px`、`24px`、`32px`、`48px` | 間距一律用這組 |
| `--radius` | `4px` | 按鈕、輸入框、色塊 |
| `--content-max` | `1200px` | 內容最大寬度 |
| `--focus-ring` | `2px solid var(--color-focus)`，`outline-offset: 2px` | 所有可聚焦元素；不得 `outline: none` |

單位用 `rem` 與 `%`，瀏覽器放大到 200% 時版面不破。

## 2. 元件與 CSS class 對應

| JSX 元件（`interaction-spec.md`） | CSS class | 說明 |
|-----------------------------------|-----------|------|
| `Layout` | `.site-header`、`.site-main`、`.site-footer`、`.skip-link` | 共同版面；`<html lang="zh-Hant">` |
| `SiteNav` | `.site-nav`、`.site-nav a[aria-current="page"]` | 目前頁面用屬性選擇器，不另加 class |
| `NoticeBanner` | `.notice`、`.notice--success`、`.notice--info`、`.notice--error` | 左側 4px 色條 + 圖示 + 文字 |
| `PriorityBadge` | `.badge`、`.badge--p1`～`.badge--p4`、`.badge--untriaged` | 行內色塊 |
| `OverdueTag` | `.overdue` | 紅色粗體 |
| `FilterForm` | `.filters` | flex，換行排列 |
| `VulnTable` | `.vuln-table`、`.vuln-table td[data-label]` | 窄螢幕改卡片；`.col-assignee` 在 768～1024px 隱藏 |
| `Pagination` | `.pagination`、`.pagination [aria-current="page"]` | — |
| `DetailList`（基本資料） | `.detail-list`（`<dl>`） | 標籤與值兩欄，窄螢幕上下排 |
| `StatusChangeForm` | `.panel`、`.status-form` | 區塊框 |
| `TriStateField` | `.tristate`、`.value-unknown` | 「？ 未判斷」用 `.value-unknown`（灰色斜體） |
| `FormField` | `.field`、`.field__label`、`.field__hint`、`.field__error`、`[aria-invalid="true"]` | 錯誤狀態用屬性選擇器 |
| `ErrorSummary` | `.error-summary` | 紅框區塊 |
| `Button` | `.btn`、`.btn--secondary`、`.btn:disabled` | 連結樣式按鈕也用 `.btn` |
| `StatCard` | `.stats`、`.stat-card`、`.stat-card__value` | grid 三欄 |
| `HistoryList`（狀態變更紀錄） | `.history`（`<ol reversed>`） | 由新到舊 |
| `ExternalLink` | `.external` | 文字後加「↗」，`aria-hidden` |
| `.sr-only` | 只給螢幕閱讀器的文字 | 標準 visually-hidden 寫法 |

命名用小寫加連字號，修飾用 `--`（BEM 風格）。所有樣式集中在 `public/style.css` 一個檔案，不使用行內 style 屬性。

## 3. 畫面文字用詞表

同一件事在每個畫面都用同一個詞（一致性）。

| 用詞 | 不用 |
|------|------|
| 漏洞 | 弱點、問題 |
| 待分級 | 未分類、未評估 |
| 未判斷 | 未知、空白 |
| 對外曝露 | 對外公開、暴露 |
| 已有公開攻擊程式 | exploit、PoC |
| 修補期限 | 到期日、SLA |
| 逾期 | 過期、超時 |
| 接受風險 | 豁免、忽略 |
| 重新開啟 | 還原、復原 |
| 複測方式 | 驗證方法 |
| 同步 GitHub | 匯入、更新 |
| 開 GitHub Issue | 建立工單 |
| 處理人 | 負責人、指派 |

狀態名稱固定為「新發現」「處理中」「已修復」「已關閉」「接受風險」；來源名稱來自來源清單（「手動」「Dependabot」「AWS Security Agent」），之後新增 CodeMender 等來源時只在清單中加一筆（US1.5）。

## 4. 不做的事

- 不使用 CSS 框架（Bootstrap、Tailwind 等）或 CSS 預處理器，也不需要 build。
- 不載入網路字型、圖示字型或圖片；圖示一律用 Unicode 字元（✓ ℹ ✕ ⚠ ↗ ？），並加 `aria-hidden="true"`。
- 不做深色模式（第一版範圍外）。
- 動畫：不使用；若之後加入，需遵守 `prefers-reduced-motion`。
