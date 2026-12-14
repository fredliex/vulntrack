/**
 * 掃描用的外部依賴介面（A17）。測試一律注入假實作，不執行真的 git 或 Claude Code。
 */
import type { TargetRepo } from "./targetUrl.js";

export interface CloneResult {
  /** 掃描到的 commit SHA */
  commit: string;
}

export interface RepoCloner {
  /** 把預設分支最新版本淺層 clone 到 destDir（destDir 已存在且為空）。 */
  clone(target: TargetRepo, destDir: string, signal: AbortSignal): Promise<CloneResult>;
}

export interface ScanRunner {
  /**
   * 對 repoDir 執行 AWS Security Agent 審查，回傳報告 JSON 文字
   * （與 `aws securityagent list-findings` 相同格式）。
   */
  run(repoDir: string, signal: AbortSignal): Promise<string>;
}

/** 掃描工作目錄：建立與刪除（真實作用 fs，測試用假的）。 */
export interface ScanWorkspace {
  create(scanId: string): Promise<string>;
  remove(dir: string): Promise<void>;
}

/** 依賴失敗時丟出，kind 決定畫面上的原因類別。 */
export class ScanStepError extends Error {
  constructor(
    readonly kind: "clone_failed" | "runner_missing" | "runner_failed",
    message: string,
  ) {
    super(message);
    this.name = "ScanStepError";
  }
}
